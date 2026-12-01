import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const INITIAL_FORM = {
  projectNumber: '',
  projectName: '',
  location: '',
  client: ''
};

function CreateProject({ BASE_URL }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Update one or more fields at once
  const update = useCallback((fields) => {
    setForm((prev) => ({ ...prev, ...fields }));
  }, []);

  // Text inputs: <input onChange={onField('projectName')} />
  const onField = (name) => (e) => update({ [name]: e.target.value });

  const handleSubmit = async () => {
    if (submitting) return;

    if (!form.projectNumber.trim()) return setError('Enter a project number.');

    setSubmitting(true);
    setError(null);

    // Sample fields only apply to concrete jobs that actually have sets
    const payload = { ...form };

    try {
      const response = await fetch(`${BASE_URL}/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Failed to add new project to database | 10udj2');
      }
      navigate('/'); // only leave the page if the save worked
    } catch (err) {
      console.error(err.message);
      setError(err.message);
      setSubmitting(false);
    }
  };
  return (
    <div style={{ color: 'black', padding: '1rem' }}>
      <h1>Create New Project</h1>

      <div className='clock-in-grid'>
        <label>Project Number:</label>
        <input className='white-box' type='text' value={form.projectNumber} onChange={onField('projectNumber')} />
        <label>Project Name:</label>
        <input className='white-box' type='text' value={form.projectName} onChange={onField('projectName')} />
        <label>Location:</label>
        <input className='white-box' type='text' value={form.location} onChange={onField('location')} />
        <label>Client:</label>
        <input className='white-box' type='text' value={form.client} onChange={onField('client')} />
      </div>
    </div>

  )
}

export default CreateProject;