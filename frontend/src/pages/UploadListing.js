import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api';
import { apiError } from '../auth';

const EMPTY = {
  title: '',
  city: '',
  area: '',
  address: '',
  rent: '',
  deposit: '',
  roomType: 'shared',
  totalBeds: '1',
  availableBeds: '1',
  amenities: '',
  images: '',
  availableFrom: '',
  description: '',
};

const input = 'w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500';

const Field = ({ label, children, error }) => (
  <label className="block">
    <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
    {children}
    {error && <span className="block text-sm text-red-600 mt-1">{error}</span>}
  </label>
);

const UploadListing = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setErrors({});
    const num = (v) => (v === '' ? undefined : Number(v));
    const payload = {
      title: form.title,
      city: form.city,
      area: form.area || undefined,
      address: form.address || undefined,
      rent: num(form.rent),
      deposit: num(form.deposit),
      roomType: form.roomType,
      totalBeds: num(form.totalBeds),
      availableBeds: num(form.availableBeds),
      amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
      images: form.images.split(/\s+/).map((s) => s.trim()).filter(Boolean),
      availableFrom: form.availableFrom || undefined,
      description: form.description || undefined,
    };

    setSaving(true);
    try {
      await api.post('/api/listings', payload);
      navigate('/listings');
    } catch (err) {
      if (err.response?.status === 400 && err.response.data?.errors) setErrors(err.response.data.errors);
      setMessage(apiError(err, 'Could not save the listing.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="p-6 max-w-3xl mx-auto w-full">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">Add a Room / PG Listing</h2>
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl shadow-md border border-green-200">
          <Field label="Title *" error={errors.title}>
            <input name="title" value={form.title} onChange={handleChange} required maxLength={120} className={input} placeholder="e.g. Sunrise Women's PG" />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="City *" error={errors.city}>
              <input name="city" value={form.city} onChange={handleChange} required maxLength={80} className={input} placeholder="e.g. Noida" />
            </Field>
            <Field label="Area / locality" error={errors.area}>
              <input name="area" value={form.area} onChange={handleChange} maxLength={80} className={input} placeholder="e.g. Sector 62" />
            </Field>
          </div>
          <Field label="Address" error={errors.address}>
            <input name="address" value={form.address} onChange={handleChange} maxLength={200} className={input} />
          </Field>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Rent per month (₹) *" error={errors.rent}>
              <input type="number" min="0" name="rent" value={form.rent} onChange={handleChange} required className={input} />
            </Field>
            <Field label="Deposit (₹)" error={errors.deposit}>
              <input type="number" min="0" name="deposit" value={form.deposit} onChange={handleChange} className={input} />
            </Field>
            <Field label="Room type" error={errors.roomType}>
              <select name="roomType" value={form.roomType} onChange={handleChange} className={input}>
                <option value="shared">Shared room</option>
                <option value="private">Private room</option>
                <option value="entire">Entire flat</option>
              </select>
            </Field>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Total beds" error={errors.totalBeds}>
              <input type="number" min="1" step="1" name="totalBeds" value={form.totalBeds} onChange={handleChange} className={input} />
            </Field>
            <Field label="Beds available" error={errors.availableBeds}>
              <input type="number" min="0" step="1" name="availableBeds" value={form.availableBeds} onChange={handleChange} className={input} />
            </Field>
            <Field label="Available from" error={errors.availableFrom}>
              <input type="date" name="availableFrom" value={form.availableFrom} onChange={handleChange} className={input} />
            </Field>
          </div>
          <Field label="Amenities (comma separated)" error={errors.amenities}>
            <input name="amenities" value={form.amenities} onChange={handleChange} className={input} placeholder="Wi-Fi, Meals, Security, Laundry" />
          </Field>
          <Field label="Photo URLs (one per line)" error={errors.images}>
            <textarea name="images" value={form.images} onChange={handleChange} className={`${input} h-20`} placeholder="https://..." />
          </Field>
          <Field label="Description" error={errors.description}>
            <textarea name="description" value={form.description} onChange={handleChange} maxLength={2000} className={`${input} h-28`} />
          </Field>

          {message && <p className="text-red-600 text-sm">{message}</p>}
          <button type="submit" disabled={saving} className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50">
            {saving ? 'Saving…' : 'Publish Listing'}
          </button>
        </form>
      </main>
    </div>
  );
};

export default UploadListing;
