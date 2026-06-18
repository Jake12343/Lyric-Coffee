import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { Minus, Plus, Trash2, Tag, ChevronRight } from 'lucide-react';
import './CartPage.css';

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const shipping = subtotal >= 50 ? 0 : 5.99;
  const discount = coupon?.discount || 0;
  const tax = ((subtotal - discount) * 0.08);
  const total = subtotal - discount + shipping + tax;

  const applyCoupon = async () => {
    setCouponError('');
    setCouponLoading(true);
    try {
      const { data } = await api.post('/checkout/validate-coupon', { code: couponCode, subtotal });
      setCoupon({ ...data.coupon, discount: data.discount });
    } catch (err) {
      setCouponError(err.response?.data?.error || 'Invalid coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (!user) return navigate('/login?redirect=/cart');
    setCheckoutLoading(true);
    try {
      const { data } = await api.post('/checkout/session', {
        items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
        coupon_code: coupon?.code,
      });
      clear();
      window.location.href = data.url;
    } catch (err) {
      alert(err.response?.data?.error || 'Checkout failed');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (items.length === 0) return (
    <div className="cart-page empty">
      <h1>Your cart is empty</h1>
      <p>Add some coffee to get started.</p>
      <button className="btn-primary" onClick={() => navigate('/#products')}>Shop Coffee</button>
    </div>
  );

  return (
    <div className="cart-page">
      <h1>Your Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map(item => (
            <div className="cart-row" key={item.product_id}>
              {item.image_url && <img src={item.image_url} alt={item.name} />}
              <div className="cart-row-info">
                <h3>{item.name}</h3>
                <p className="cart-row-price">${item.price.toFixed(2)} each</p>
              </div>
              <div className="cart-row-controls">
                <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)}><Minus size={16} /></button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.product_id, Math.min(item.quantity + 1, item.inventory_count))}><Plus size={16} /></button>
              </div>
              <div className="cart-row-total">${(item.price * item.quantity).toFixed(2)}</div>
              <button className="cart-row-remove" onClick={() => removeItem(item.product_id)}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>
          <div className="coupon-row">
            <input placeholder="Coupon code" value={couponCode} onChange={e => setCouponCode(e.target.value)} onKeyDown={e => e.key === 'Enter' && applyCoupon()} />
            <button onClick={applyCoupon} disabled={couponLoading}><Tag size={16} /></button>
          </div>
          {couponError && <p className="coupon-error">{couponError}</p>}
          {coupon && <p className="coupon-success">"{coupon.code}" applied — save ${discount.toFixed(2)}!</p>}

          <div className="summary-lines">
            <div><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            {discount > 0 && <div className="discount-line"><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
            <div><span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
            <div><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
            <div className="total-line"><span>Total</span><strong>${total.toFixed(2)}</strong></div>
          </div>

          <button className="btn-primary checkout-btn" onClick={handleCheckout} disabled={checkoutLoading}>
            {checkoutLoading ? 'Redirecting…' : <><span>Checkout with Stripe</span><ChevronRight size={18} /></>}
          </button>
          <p className="secure-note">🔒 Secure payment powered by Stripe</p>
        </div>
      </div>
    </div>
  );
}
