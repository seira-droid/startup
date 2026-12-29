
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

function ManageHousehold() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [household, setHousehold] = useState(null);
  const [householdName, setHouseholdName] = useState('');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function fetchHousehold() {
      if (!user) return;

      const { data, error } = await supabase
        .from('households')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        setMessage(error.message);
      } else if (data) {
        setHousehold(data);
        setHouseholdName(data.household_name);
        setAddress(data.address);
        setPhoneNumber(data.phone_number);
      } else {
        navigate('/household/register', { replace: true });
      }

      setLoading(false);
    }

    fetchHousehold();
  }, [user, navigate]);

  async function handleUpdate(e) {
    e.preventDefault();
    setMessage('');
    setSaving(true);

    const { data, error } = await supabase
      .from('households')
      .update({
        household_name: householdName.trim(),
        address: address.trim(),
        phone_number: phoneNumber.trim()
      })
      .eq('id', household.id)
      .eq('user_id', user.id)
      .select()
      .single();

    setSaving(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setHousehold(data);
    setMessage('Household details updated successfully!');
  }

  if (loading) {
    return <p>Loading household details...</p>;
  }

  if (!household) {
    return <p>{message || 'Household not found.'}</p>;
  }

  return (
    <div>
      <h2>Manage Your Household</h2>

      <form onSubmit={handleUpdate}>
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

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Update Household'}
        </button>
      </form>

      {message && <p>{message}</p>}

      <p>
        <Link to="/dashboard">Back to Dashboard</Link>
      </p>
    </div>
  );
}

export default ManageHousehold;
