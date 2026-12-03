function MenuItemCard({ item }) {
  return (
    <article className="menu-card">
      {item.imageUrl && (
        <img
          className="menu-card-image"
          src={item.imageUrl}
          alt={item.itemName}
        />
      )}

      <div className="menu-card-content">
        <p className="menu-card-category">
          {item.categoryName}
        </p>

        <h3>{item.itemName}</h3>

        {item.description && (
          <p className="menu-card-description">
            {item.description}
          </p>
        )}

        <strong className="menu-card-price">
          ₱{item.price.toFixed(2)}
        </strong>
      </div>
    </article>
  );
}

export default MenuItemCard;