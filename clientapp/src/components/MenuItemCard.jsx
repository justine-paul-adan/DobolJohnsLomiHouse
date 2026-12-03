function MenuItemCard({ item }) {
  return (
    <article>
      {item.imageUrl && (
        <img
          src={item.imageUrl}
          alt={item.itemName}
        />
      )}

      <h3>{item.itemName}</h3>

      {item.description && (
        <p>{item.description}</p>
      )}

      <p>{item.categoryName}</p>

      <strong>₱{item.price}</strong>
    </article>
  );
}

export default MenuItemCard;