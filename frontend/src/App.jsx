
import { useEffect } from 'react';
import MyOrders from './MyOrders';
import { supabase } from './supabase';

function App() {
  useEffect(() => {
    async function testConnection() {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .limit(1);

      if (error) {
        console.error('Supabase connection test:', error.message);
      } else {
        console.log('Supabase connection successful!', data);
      }
    }

    testConnection();
  }, []);

  return (
    <div>
      <h1>Surplus Food Sharing Platform</h1>
      <p>Connecting to Supabase...</p>
      <MyOrders />
    </div>
  );
}

export default App;
