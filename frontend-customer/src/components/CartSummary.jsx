const formatPrice = (cents) => `₹${(cents / 100).toFixed(2)}`;

const CartSummary = ({ cart, paymentPreference, onPaymentChange, onSubmit }) => (
  <footer className="cart-summary">
    <div>
      <p className="eyebrow">Your order</p>
      <h3>{cart.count} items</h3>
      <p className="price">{formatPrice(cart.total)}</p>
    </div>
    <div className="payment-options">
      <label>
        <input
          type="radio"
          name="payment"
          value="PAY_AT_COUNTER"
          checked={paymentPreference === 'PAY_AT_COUNTER'}
          onChange={(event) => onPaymentChange(event.target.value)}
        />
        Pay at counter
      </label>
      <label>
        <input
          type="radio"
          name="payment"
          value="PAY_ONLINE"
          checked={paymentPreference === 'PAY_ONLINE'}
          onChange={(event) => onPaymentChange(event.target.value)}
        />
        Pay online*
      </label>
      <small className="muted">*Payments are captured at collection for now.</small>
    </div>
    <button type="button" onClick={onSubmit} disabled={cart.count === 0}>
      Place order
    </button>
  </footer>
);

export default CartSummary;

