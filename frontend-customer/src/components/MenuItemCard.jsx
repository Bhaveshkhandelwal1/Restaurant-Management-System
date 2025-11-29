const formatPrice = (cents) => `₹${(cents / 100).toFixed(2)}`;

const MenuItemCard = ({ item, onAdd, onRemove, quantity }) => (
  <article className={`menu-card ${!item.IsAvailable ? 'disabled' : ''}`}>
    <div>
      <h3>{item.Name}</h3>
      <p className="muted">{item.Description}</p>
      <p className="price">{formatPrice(item.PriceCents)}</p>
      {item.Allergens && <p className="chip">Allergens: {item.Allergens}</p>}
    </div>
    <div className="menu-card-actions">
      {quantity > 0 ? (
        <div className="quantity-control">
          <button type="button" onClick={onRemove}>
            −
          </button>
          <span>{quantity}</span>
          <button type="button" onClick={onAdd} disabled={!item.IsAvailable}>
            +
          </button>
        </div>
      ) : (
        <button type="button" onClick={onAdd} disabled={!item.IsAvailable}>
          Add
        </button>
      )}
    </div>
  </article>
);

export default MenuItemCard;

