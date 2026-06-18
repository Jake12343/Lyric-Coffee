import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import './CartDrawer.css';

export default function CartDrawer() {
  const { items, updateQuantity, removeItem, subtotal, count, isOpen, setIsOpen } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setIsOpen(false);
    if (!user) {
      navigate('/login?redirect=/cart');
    } else {
      navigate('/cart');
    }
  };

  return (
    <>
      {isOpen && <div className="cart-overlay" onClick={() => setIsOpen(false)} />}
      <div className={`cart-drawer ${isOpen ? 'open' : ''}`}>
        <div className="cart-drawer-header">
          <h2><ShoppingBag size={20} /> Cart ({count})</h2>
          <button onClick={() => setIsOpen(false)} className="cart-close"><X size={20} /></button>
        </div>

        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={48} strokeWidth={1} />
              <p>Your cart is empty</p>
              <button onClick={() => setIsOpen(false)} className="btn-secondary">Continue Shopping</button>
            </div>
          ) : (
            items.map(item => (
              <div className="cart-item" key={item.product_id}>
                {item.image_url && <img src={item.image_url} alt={item.name} />}
                <div className="cart-item-info">
                  <p className="cart-item-name">{item.name}</p>
                  <p className="cart-item-price">${(item.price * item.quantity).toFixed(2)}</p>
                  <div className="cart-item-controls">
                    <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)}><Minus size={14} /></button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product_id, Math.min(item.quantity + 1, item.inventory_count))}><Plus size={14} /></button>
                    <button className="remove-btn" onClick={() => removeItem(item.product_id)}><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-subtotal">
              <span>Subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <p className="cart-shipping-note">{subtotal >= 50 ? 'Free shipping!' : `$${(50 - subtotal).toFixed(2)} away from free shipping`}</p>
            <button className="btn-primary cart-checkout-btn" onClick={handleCheckout}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
