import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  function addToCart(menuItem) {
    if (!menuItem.isAvailable) {
      return;
    }

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.menuItemId === menuItem.menuItemId,
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.menuItemId === menuItem.menuItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...currentItems,
        {
          menuItemId: menuItem.menuItemId,
          itemName: menuItem.itemName,
          description:
          menuItem.description || "Prepared fresh and served with care.",
          imageUrl: menuItem.imageUrl || "",
          price: menuItem.price,
          quantity: 1,
        },
      ];
    });
  }

  function increaseQuantity(menuItemId) {
    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.menuItemId === menuItemId
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    );
  }

  function decreaseQuantity(menuItemId) {
  setCartItems((currentItems) =>
    currentItems.map((item) =>
      item.menuItemId === menuItemId
        ? {
            ...item,
            quantity: Math.max(1, item.quantity - 1),
          }
        : item,
    ),
  );
}

  function clearCart() {
    setCartItems([]);
  }

  function removeFromCart(menuItemId) {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.menuItemId !== menuItemId),
    );
  }

  const totalItems = useMemo(
    () => cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems],
  );

  const subtotal = useMemo(
    () =>
      cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems],
  );

  const value = {
    cartItems,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    subtotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }

  return context;
}
