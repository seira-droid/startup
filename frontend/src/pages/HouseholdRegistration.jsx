
import { useState } from 'react';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function HouseholdRegistration() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [householdName, setHouseholdName] = useState('');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');

    if (!user) {
      setMessage('Please log in first.');
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from('households')
      .insert({
        user_id: user.id,
        household_name: householdName.trim(),
        address: address.trim(),
        phone_number: phoneNumber.trim()
      });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    navigate('/dashboard');
  }

  return (
    <div>
      <h2>Register Your Household</h2>
      <p>Register your home if you want to share surplus food.</p>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Household name"
          value={householdName}
          onChange={(e) => setHouseholdName(e.target.value)}
          required
        />

        <textarea
          placeholder="Complete household address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />

        <input
          type="tel"
          placeholder="Phone number"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register Household'}
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default HouseholdRegistration;
