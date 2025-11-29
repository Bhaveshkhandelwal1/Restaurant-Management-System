import { createContext, useContext, useMemo, useReducer } from 'react';

const CartContext = createContext();

const reducer = (state, action) => {
  switch (action.type) {
    case 'ADD': {
      const existing = state.items[action.payload.id];
      const quantity = (existing?.quantity ?? 0) + 1;
      return {
        ...state,
        items: {
          ...state.items,
          [action.payload.id]: {
            ...action.payload,
            quantity,
          },
        },
      };
    }
    case 'DECREMENT': {
      const existing = state.items[action.payload];
      if (!existing) return state;
      const newQuantity = existing.quantity - 1;
      const newItems = { ...state.items };
      if (newQuantity <= 0) {
        delete newItems[action.payload];
      } else {
        newItems[action.payload] = { ...existing, quantity: newQuantity };
      }
      return { ...state, items: newItems };
    }
    case 'CLEAR':
      return { items: {} };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, { items: {} });

  const cart = useMemo(() => {
    const entries = Object.values(state.items);
    const total = entries.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
    return {
      items: entries,
      total,
      count: entries.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [state.items]);

  const addItem = (item) => dispatch({ type: 'ADD', payload: item });
  const decrementItem = (id) => dispatch({ type: 'DECREMENT', payload: id });
  const clearCart = () => dispatch({ type: 'CLEAR' });

  const value = useMemo(
    () => ({
      cart,
      addItem,
      decrementItem,
      clearCart,
    }),
    [cart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
};

