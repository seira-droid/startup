import { useState } from 'react';
import { supabase } from './supabase';

function MyOrders() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orders, setOrders] = useState(null);
  const [message, setMessage] = useState('');

  async function loadOrders(e) {
    e.preventDefault();
    setMessage('Loading...');
    setOrders(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      const res = await fetch('http://127.0.0.1:8000/orders/my', {
        headers: { Authorization: `Bearer ${data.session.access_token}` },
      });
      if (!res.ok) throw new Error(`Could not load orders (${res.status})`);

      const result = await res.json();
      setOrders(result.orders);
      setMessage('');
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <section>
      <h2>My Orders</h2>
      <form onSubmit={loadOrders}>
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Sign in and load</button>
      </form>
      <p>{message}</p>
      {orders?.length === 0 && <p>No orders yet.</p>}
      {orders?.map((o) => (
        <div key={o.reservation_id}>
          <h3>{o.food_name} × {o.quantity}</h3>
          <p>₹{o.total_price} · {o.status}</p>
          <p>Pickup: {o.pickup_time ? new Date(o.pickup_time).toLocaleString() : 'Not set'}</p>
          <p>{o.pickup_address}</p>
          {['pending', 'confirmed'].includes(o.status) && <p>Pickup code: <b>{o.pickup_otp}</b></p>}
        </div>
      ))}
    </section>
  );
}

export default MyOrders;