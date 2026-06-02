import { useEffect, useState } from 'react';
import styles from './TrafficForm.module.css';

const VEHICLE_TYPES = ['car', 'truck', 'bus', 'motorcycle', 'bicycle'];

const emptyForm = {
  country: '',
  vehicle_type: 'car',
  count: '',
  recorded_at: '',
};

export default function TrafficForm({ onSubmit, editingRecord, onCancelEdit }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const isEditing = Boolean(editingRecord);

  useEffect(() => {
    if (editingRecord) {
      setForm({
        country: editingRecord.country,
        vehicle_type: editingRecord.vehicle_type,
        count: String(editingRecord.count),
        recorded_at: editingRecord.recorded_at
          ? editingRecord.recorded_at.slice(0, 16)
          : '',
      });
      setError('');
    } else {
      setForm(emptyForm);
    }
  }, [editingRecord]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setError('');
    if (onCancelEdit) {
      onCancelEdit();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const payload = {
      country: form.country.trim(),
      vehicle_type: form.vehicle_type,
      count: Number(form.count),
    };

    if (form.recorded_at) {
      payload.recorded_at = form.recorded_at;
    }

    try {
      await onSubmit(payload, editingRecord?.id);
      resetForm();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2>{isEditing ? 'Edit Record' : 'Add Record'}</h2>
      <div className={styles.grid}>
        <label>
          Country
          <input
            name="country"
            value={form.country}
            onChange={handleChange}
            required
            placeholder="USA"
          />
        </label>
        <label>
          Vehicle type
          <select name="vehicle_type" value={form.vehicle_type} onChange={handleChange}>
            {VEHICLE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
        <label>
          Count
          <input
            name="count"
            type="number"
            min="0"
            value={form.count}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Recorded at
          <input
            name="recorded_at"
            type="datetime-local"
            value={form.recorded_at}
            onChange={handleChange}
          />
        </label>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <button type="submit">{isEditing ? 'Update' : 'Add'}</button>
        {isEditing && (
          <button type="button" className={styles.secondary} onClick={resetForm}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
