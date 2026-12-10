import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const INITIAL_FORM = {
  number: '',
  name: '',
  location: '',
  client: '',
  contractor: '',
  gc: '',
  contact: '',
  email: ''
};

async function getJson(url, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Server returned ${res.status}`);
  return res.json();
}

function ProjectData({ BASE_URL }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [projectList, setProjectList] = useState(null);

  const fetchProjects = async (projectsUrl) => {
    const controller = new AbortController;
    try {
      const response = await fetch(projectsUrl, controller.signal);
      const data = await response.json();
      setProjectList(data);
    } catch (err) {
      console.error(err.message);
    }
  }

  useEffect(() => {
    setError(null);

    const projectsUrl = new URL(`${BASE_URL}/projects`);
    fetchProjects(projectsUrl);
    
  }, [BASE_URL]);

  // Update one or more fields at once
  const update = useCallback((fields) => {
    setForm((prev) => ({ ...prev, ...fields }));
  }, []);

  // Text inputs: <input onChange={onField('projectName')} />
  const onField = (name) => (e) => update({ [name]: e.target.value });

  const handleSubmit = async () => {
    if (submitting) return;

    if (!form.number.trim()) return setError('Enter a project number.');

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
      setProjectList((prev)=>[...prev, data]);
    } catch (err) {
      console.error(err.message);
      setError(err.message);
      setSubmitting(false);
    }
  };
  const loading = projectList === null;
  return (
    <div style={{ color: 'var(--text)', padding: '1rem' }}>
      <h1>Create New Project</h1>

      <div className='clock-in-grid'>
        <label>Project Number:</label>
        <input className='white-box' type='text' value={form.number} onChange={onField('number')} />
        <label>Project Name:</label>
        <input className='white-box' type='text' value={form.name} onChange={onField('name')} />
        <label>Location:</label>
        <input className='white-box' type='text' value={form.location} onChange={onField('location')} />
        <label>Client:</label>
        <input className='white-box' type='text' value={form.client} onChange={onField('client')} />
        <label>Contractor:</label>
        <input className='white-box' type='text' value={form.contractor} onChange={onField('contractor')} />
        <label>GC:</label>
        <input className='white-box' type='text' value={form.gc} onChange={onField('gc')} />
        <label>Contact:</label>
        <input className='white-box' type='text' value={form.contact} onChange={onField('contact')} />
        <label>Email:</label>
        <input className='white-box' type='text' value={form.email} onChange={onField('email')} />
      </div>
        <button className='btn' 
          onClick={()=>handleSubmit()}
          style={{
          justifySelf:'center',
          marginTop: '5px',
          padding: '5px 40px'
          }}>Save</button>


      <div style={{width: '100vw', position: 'fixed', left: '0', marginTop: '20px'}}>
        <div className='project-data-grid'>
          <div className='pd-item'>
            <p>Project #</p>
            </div>
            <div className='pd-item'>
            <p>Project Name</p>
            </div>
            <div className='pd-item'>
            <p>Location</p>
            </div><div className='pd-item'>
            <p>Client</p>
            </div>
            <div className='pd-item'>
            <p>Contractor</p>
            </div>
            <div className='pd-item'>
            <p>GC</p>
            </div>
            <div className='pd-item'>
            <p>Contact</p>
            </div>
            <div className='pd-item'>
            <p>Email</p>
            </div>
          
        </div>
        {error && <p>Error: {error}</p>}
        {loading && !error && <p>Loading...</p>}
        {!loading ? (
          projectList.map((project)=>(
            <div key={project.id} className='project-data-grid'>
              <div className='pd-item'>
              <p>{project.number}</p>
              </div>
              <div className='pd-item'>
              <p>{project.name}</p>
              </div>
              <div className='pd-item'>
              <p>{project.location}</p>
              </div><div className='pd-item'>
              <p>{project.client}</p>
              </div>
              <div className='pd-item'>
              <p>{project.contractor}</p>
              </div>
              <div className='pd-item'>
              <p>{project.gc}</p>
              </div>
              <div className='pd-item'>
              <p>{project.contact}</p>
              </div>
              <div className='pd-item'>
              <p>{project.email}</p>
              </div>
            </div>
          ))
        ):(
          <h3>No Projects</h3>
        )
        }
      </div>
      <button type='button' onClick={()=>console.log(projectList)}>log</button>

    </div>

  )
}

export default ProjectData;