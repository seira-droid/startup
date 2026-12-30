
import { useState } from 'react';
import { supabase } from '../supabase';

const API_URL = 'http://127.0.0.1:8000';

function CreateFoodListing() {
  const [formData, setFormData] = useState({
    food_name: '',
    description: '',
    quantity: 1,
    price: 0,
    is_free: false,
    prepared_at: '',
    best_before: '',
    pickup_address: '',
    latitude: '',
    longitude: '',
  });

  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'is_free' && checked ? { price: 0 } : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage('');
    setErrorMessage('');

    if (
      new Date(formData.best_before) <=
      new Date(formData.prepared_at)
    ) {
      setErrorMessage(
        'Best-before time must be after preparation time.'
      );
      return;
    }

    setLoading(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session) {
        throw new Error('Please log in again.');
      }

      const payload = {
        food_name: formData.food_name.trim(),
        description: formData.description.trim() || null,
        quantity: Number(formData.quantity),
        price: formData.is_free ? 0 : Number(formData.price),
        is_free: formData.is_free,
        prepared_at: new Date(formData.prepared_at).toISOString(),
        best_before: new Date(formData.best_before).toISOString(),
        pickup_address: formData.pickup_address.trim(),
        latitude:
          formData.latitude === '' ? null : Number(formData.latitude),
        longitude:
          formData.longitude === '' ? null : Number(formData.longitude),
      };

      const response = await fetch(`${API_URL}/food/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || 'Could not create food listing.'
        );
      }

      setMessage('Food listing created successfully!');

      setFormData({
        food_name: '',
        description: '',
        quantity: 1,
        price: 0,
        is_free: false,
        prepared_at: '',
        best_before: '',
        pickup_address: '',
        latitude: '',
        longitude: '',
      });
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Create Food Listing</h1>
      <p>Share your surplus homemade food with your community.</p>

      <form onSubmit={handleSubmit}>
        <label>Food Name</label>
        <input
          type="text"
          name="food_name"
          value={formData.food_name}
          onChange={handleChange}
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
        />

        <label>Quantity</label>
        <input
          type="number"
          name="quantity"
          min="1"
          step="1"
          value={formData.quantity}
          onChange={handleChange}
          required
        />

        <label>
          <input
            type="checkbox"
            name="is_free"
            checked={formData.is_free}
            onChange={handleChange}
          />
          Offer this food for free
        </label>

        {!formData.is_free && (
          <>
            <label>Price (₹)</label>
            <input
              type="number"
              name="price"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </>
        )}

        <label>Prepared At</label>
        <input
          type="datetime-local"
          name="prepared_at"
          value={formData.prepared_at}
          onChange={handleChange}
          required
        />

        <label>Best Before</label>
        <input
          type="datetime-local"
          name="best_before"
          value={formData.best_before}
          onChange={handleChange}
          required
        />

        <label>Pickup Address</label>
        <textarea
          name="pickup_address"
          value={formData.pickup_address}
          onChange={handleChange}
          required
        />

        <label>Latitude (optional)</label>
        <input
          type="number"
          name="latitude"
          value={formData.latitude}
          onChange={handleChange}
          step="any"
        />

        <label>Longitude (optional)</label>
        <input
          type="number"
          name="longitude"
          value={formData.longitude}
          onChange={handleChange}
          step="any"
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Creating Listing...' : 'Create Listing'}
        </button>
      </form>

      {message && <p style={{ color: 'green' }}>{message}</p>}
      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
    </div>
  );
}

export default CreateFoodListing;
