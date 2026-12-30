
import { useState } from 'react';
import { supabase } from '../supabase';
import './CreateFoodListing.css';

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

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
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

  function handleImageChange(event) {
    const file = event.target.files[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Only JPG, PNG, and WEBP images are allowed.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Image size must not exceed 5 MB.');
      event.target.value = '';
      return;
    }

    setErrorMessage('');
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function uploadFoodImage(userId) {
    if (!selectedImage) return null;

    const fileExtension = selectedImage.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExtension}`;
    const filePath = `${userId}/${fileName}`;

    const { error } = await supabase.storage
      .from('food-images')
      .upload(filePath, selectedImage, {
        contentType: selectedImage.type,
        upsert: false,
      });

    if (error) {
      throw new Error(`Image upload failed: ${error.message}`);
    }

    const { data } = supabase.storage
      .from('food-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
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

      const imageUrl = await uploadFoodImage(session.user.id);

      const payload = {
        food_name: formData.food_name.trim(),
        description: formData.description.trim() || null,
        image_url: imageUrl,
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

      setSelectedImage(null);
      setImagePreview('');
      event.target.reset();

    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="create-listing-page">
      <div className="create-listing-container">

        <div className="create-listing-header">
          <h1>Create Food Listing</h1>
          <p>Share your surplus homemade food with your community.</p>
        </div>

        <div className="create-listing-card">
          <form
            className="create-listing-form"
            onSubmit={handleSubmit}
          >

            <div className="form-group">
              <label>Food Name</label>
              <input
                type="text"
                name="food_name"
                value={formData.food_name}
                onChange={handleChange}
                placeholder="e.g. Homemade Vegetable Rice"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the food..."
              />
            </div>

            <div className="form-group">
              <label>Food Image</label>
              <div className="image-upload">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />

                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Selected food"
                    className="image-preview"
                  />
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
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
              </div>

              {!formData.is_free && (
                <div className="form-group">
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
                </div>
              )}
            </div>

            <div className="free-food-option">
              <input
                type="checkbox"
                id="is_free"
                name="is_free"
                checked={formData.is_free}
                onChange={handleChange}
              />
              <label htmlFor="is_free">
                Offer this food for free
              </label>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Prepared At</label>
                <input
                  type="datetime-local"
                  name="prepared_at"
                  value={formData.prepared_at}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Best Before</label>
                <input
                  type="datetime-local"
                  name="best_before"
                  value={formData.best_before}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Pickup Address</label>
              <textarea
                name="pickup_address"
                value={formData.pickup_address}
                onChange={handleChange}
                placeholder="Enter the pickup address"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Latitude (optional)</label>
                <input
                  type="number"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  step="any"
                />
              </div>

              <div className="form-group">
                <label>Longitude (optional)</label>
                <input
                  type="number"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  step="any"
                />
              </div>
            </div>

            <button
              type="submit"
              className="create-listing-button"
              disabled={loading}
            >
              {loading ? 'Creating Listing...' : 'Create Listing'}
            </button>

            {message && (
              <p className="form-success">{message}</p>
            )}

            {errorMessage && (
              <p className="form-error">{errorMessage}</p>
            )}

          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateFoodListing;
