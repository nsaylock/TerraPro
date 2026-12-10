import {useState, useEffect} from 'react';
import Modal from './Modal';
import TimeSelector from './TimeSelector';
import { calculateHours } from '../utils/dateTime';

function Edit({editOpen, job, entry, onClose}) {
  const INITIAL_CHANGE = {project: false, time: false, travel: false}
  // Entry is from Employee's timesheet
  // Job is from schedule
  const [editKey, setEditKey] = useState(null);
  const [time, setTime] = useState({start: entry.startTime, end: entry.endTime});
  const [change, setChange] = useState(INITIAL_CHANGE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleTimeChange = (field, newTime) => {
    setTime(prev=>({...prev, [field]: newTime}));
  }

  const handleOnClose = ()=>{
    onClose();
    setEditKey(null);
  }

  const pushChanges = async () => {
    if (submitting) return;

    setSubmitting(true);
    setError(null);

    const payload = {
    };

    try {
      const response = await fetch(`${BASE_URL}/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Failed to add new job to schedule | 0546aa');
      }
    } catch (err) {
      console.error(err.message);
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={editOpen} onClose={handleOnClose}>
      {editKey && <button className='btn abs-tl' onClick={()=>setEditKey(null)}>Back</button>}
      {!editKey && 
        <div className='fcs dt'>
          <h2>Edit Menu</h2>
          <button className='btn' onClick={()=>setEditKey('project-info')}>Project Info</button>
          <button className='btn' onClick={()=>setEditKey('time')}>Time</button>
          <button className='btn' onClick={()=>setEditKey('travel')}>Travel</button>
        </div>
      }
      {editKey === 'project-info' && 
        <div style={{color:'black'}}>
          <h2>Edit Project Info</h2>
        </div>
      }
      {editKey === 'time' &&
        <div className='flex-ctr col' style={{color: 'black'}}>
          <h2>Edit Time</h2>
          <div className='clock-in-grid'>
            <label>Start:</label>
            <TimeSelector header='Start Time'
              pullTimeInteger={(start)=>handleTimeChange('start', start)}
              initialTime={time.start}/>
            <label>End:</label>
            <TimeSelector header='Start Time'
              pullTimeInteger={(end)=>handleTimeChange('end', end)}
              initialTime={time.end}/>
              {console.log(time.end)}
            <label>Hours:</label>
            <label>{calculateHours(time.start, time.end)}</label>

          </div>
        </div>
      }
      {editKey === 'travel' &&
        <div style={{color: 'black'}}>
          <h2>Edit Travel</h2>
        </div>
      }
    </Modal>
  )
}

export default Edit;