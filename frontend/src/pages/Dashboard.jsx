
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [household, setHousehold] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function fetchHousehold() {
      if (!user) return;

      const { data, error } = await supabase
        .from('households')
        .select('id, household_name, address, phone_number')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        setErrorMessage(error.message);
      } else {
        setHousehold(data);
      }

      setLoading(false);
    }

    fetchHousehold();
  }, [user]);

  async function handleLogout() {
    const { error } = await logout();

    if (!error) {
      navigate('/login');
    }
  }

  return (
    <div>
      <h1>Welcome to Share-Plate!</h1>

      <p>You are successfully logged in.</p>
      <p>Email: {user?.email}</p>

      <hr />

      <h2>My Household</h2>

      {loading ? (
        <p>Checking household details...</p>
      ) : errorMessage ? (
        <p>Error: {errorMessage}</p>
      ) : household ? (
        <div>
          <h3>{household.household_name}</h3>
          <p>Address: {household.address}</p>
          <p>Phone: {household.phone_number}</p>
          <p>Your household is registered.</p>

          <Link to="/household/manage">
            <button>Manage Household</button>
          </Link>
          <Link to="/food/create">
  <button>Add Surplus Food</button>
</Link>
<Link to="/food/my-listings">
  <button>My Food Listings</button>
</Link>
        </div>
      ) : (
        <div>
          <p>You haven't registered a household yet.</p>

          <Link to="/household/register">
            <button>Register Your Household</button>
          </Link>
        </div>
      )}

      <br />

      <button onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
}

export default Dashboard;
