
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import './MyFoodListings.css';

const API_URL = 'http://127.0.0.1:8000';

function MyFoodListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [editData, setEditData] = useState({});

  async function getAccessToken() {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error || !session) {
      throw new Error('Please log in again.');
    }

    return session.access_token;
  }

  async function fetchListings() {
    try {
      setErrorMessage('');

      const token = await getAccessToken();

      const response = await fetch(
        `${API_URL}/food/my-listings`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || 'Could not fetch food listings.'
        );
      }

      setListings(result.food_listings || []);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchListings();
  }, []);

  function formatLocalDateTime(dateString) {
    if (!dateString) return '';

    const date = new Date(dateString);

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
  }

  function startEditing(food) {
    setEditingId(food.id);

    setEditData({
      food_name: food.food_name || '',
      description: food.description || '',
      quantity: food.quantity,
      price: food.price,
      is_free: food.is_free,
      prepared_at: formatLocalDateTime(food.prepared_at),
      best_before: formatLocalDateTime(food.best_before),
      pickup_address: food.pickup_address || '',
    });

    setErrorMessage('');
    setSuccessMessage('');
  }

  function handleEditChange(event) {
    const { name, value, type, checked } = event.target;

    setEditData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'is_free' && checked ? { price: 0 } : {}),
    }));
  }

  async function handleUpdate(event) {
    event.preventDefault();

    setErrorMessage('');
    setSuccessMessage('');

    if (
      new Date(editData.best_before) <=
      new Date(editData.prepared_at)
    ) {
      setErrorMessage(
        'Best-before time must be after preparation time.'
      );
      return;
    }

    setSaving(true);

    try {
      const token = await getAccessToken();

      const payload = {
        food_name: editData.food_name.trim(),
        description: editData.description.trim() || null,
        quantity: Number(editData.quantity),
        price: editData.is_free ? 0 : Number(editData.price),
        is_free: editData.is_free,
        prepared_at: new Date(editData.prepared_at).toISOString(),
        best_before: new Date(editData.best_before).toISOString(),
        pickup_address: editData.pickup_address.trim(),
      };

      const response = await fetch(
        `${API_URL}/food/update/${editingId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || 'Could not update listing.'
        );
      }

      setSuccessMessage('Food listing updated successfully!');
      setEditingId(null);
      await fetchListings();

    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(listingId) {
    const confirmed = window.confirm(
      'Are you sure you want to remove this food listing?'
    );

    if (!confirmed) return;

    setErrorMessage('');
    setSuccessMessage('');

    try {
      const token = await getAccessToken();

      const response = await fetch(
        `${API_URL}/food/remove/${listingId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || 'Could not remove listing.'
        );
      }

      setSuccessMessage('Food listing removed successfully!');
      setEditingId(null);
      await fetchListings();

    } catch (error) {
      setErrorMessage(error.message);
    }
  }

  if (loading) {
    return (
      <div className="my-listings-page">
        <div className="listings-loading">
          Loading your food listings...
        </div>
      </div>
    );
  }

  return (
    <div className="my-listings-page">
      <div className="my-listings-container">

        <div className="my-listings-header">
          <div>
            <h1>My Food Listings</h1>
            <p>Manage the surplus food you've shared.</p>
          </div>

          <div className="listing-count">
            Total Listings: {listings.length}
          </div>
        </div>

        {successMessage && (
          <p className="listing-message listing-success">
            {successMessage}
          </p>
        )}

        {errorMessage && (
          <p className="listing-message listing-error">
            {errorMessage}
          </p>
        )}

        {listings.length === 0 ? (
          <div className="empty-listings">
            <h2>No Food Listings Yet</h2>
            <p>
              You haven't shared any surplus food yet.
            </p>
          </div>
        ) : (
          <div className="listings-grid">

            {listings.map((food) => (
              <div className="listing-card" key={food.id}>

                {editingId === food.id ? (
                  <div className="listing-content">
                    <form
                      className="edit-listing-form"
                      onSubmit={handleUpdate}
                    >
                      <h2>Edit Food Listing</h2>

                      <label>Food Name</label>
                      <input
                        type="text"
                        name="food_name"
                        value={editData.food_name}
                        onChange={handleEditChange}
                        required
                      />

                      <label>Description</label>
                      <textarea
                        name="description"
                        value={editData.description}
                        onChange={handleEditChange}
                      />

                      <label>Quantity</label>
                      <input
                        type="number"
                        name="quantity"
                        min="1"
                        step="1"
                        value={editData.quantity}
                        onChange={handleEditChange}
                        required
                      />

                      <div className="edit-free-option">
                        <input
                          type="checkbox"
                          id={`free-${food.id}`}
                          name="is_free"
                          checked={editData.is_free}
                          onChange={handleEditChange}
                        />
                        <label htmlFor={`free-${food.id}`}>
                          Offer for free
                        </label>
                      </div>

                      {!editData.is_free && (
                        <>
                          <label>Price (₹)</label>
                          <input
                            type="number"
                            name="price"
                            min="0"
                            step="0.01"
                            value={editData.price}
                            onChange={handleEditChange}
                            required
                          />
                        </>
                      )}

                      <label>Prepared At</label>
                      <input
                        type="datetime-local"
                        name="prepared_at"
                        value={editData.prepared_at}
                        onChange={handleEditChange}
                        required
                      />

                      <label>Best Before</label>
                      <input
                        type="datetime-local"
                        name="best_before"
                        value={editData.best_before}
                        onChange={handleEditChange}
                        required
                      />

                      <label>Pickup Address</label>
                      <textarea
                        name="pickup_address"
                        value={editData.pickup_address}
                        onChange={handleEditChange}
                        required
                      />

                      <div className="edit-form-actions">
                        <button
                          type="submit"
                          className="save-button"
                          disabled={saving}
                        >
                          {saving ? 'Saving...' : 'Save Changes'}
                        </button>

                        <button
                          type="button"
                          className="cancel-button"
                          onClick={() => setEditingId(null)}
                          disabled={saving}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <>
                    {food.image_url ? (
                      <img
                        src={food.image_url}
                        alt={food.food_name}
                        className="listing-image"
                      />
                    ) : (
                      <div className="listing-image-placeholder">
                        No Image Available
                      </div>
                    )}

                    <div className="listing-content">
                      <h2>{food.food_name}</h2>

                      <p className="listing-description">
                        {food.description ||
                          'No description available'}
                      </p>

                      <p className="listing-price">
                        {food.is_free
                          ? 'Free'
                          : `₹${food.price}`}
                      </p>

                      <div className="listing-details">
                        <div className="listing-detail">
                          <strong>Quantity:</strong> {food.quantity}
                        </div>

                        <div className="listing-detail">
                          <strong>Prepared:</strong>{' '}
                          {new Date(
                            food.prepared_at
                          ).toLocaleString()}
                        </div>

                        <div className="listing-detail">
                          <strong>Best Before:</strong>{' '}
                          {new Date(
                            food.best_before
                          ).toLocaleString()}
                        </div>

                        <div className="listing-detail">
                          <strong>Pickup Address:</strong>{' '}
                          {food.pickup_address}
                        </div>
                      </div>

                      <span
                        className={`listing-status ${food.status}`}
                      >
                        {food.status}
                      </span>

                      {food.status === 'available' && (
                        <div className="listing-actions">
                          <button
                            className="edit-button"
                            onClick={() => startEditing(food)}
                          >
                            Edit
                          </button>

                          <button
                            className="remove-button"
                            onClick={() => handleRemove(food.id)}
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

export default MyFoodListings;
