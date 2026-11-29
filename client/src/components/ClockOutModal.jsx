import { useState } from 'react';
import Modal from './Modal';
import TimeSelector from './TimeSelector';
import { getTimeDisplay, getUIDate, calculateHours } from '../utils/dateTime';

const EMPLOYEE = 'Nick Saylock'; // TODO: use the logged-in user
const SAMPLE_TYPES = ['4"x8" Cylinder', '6"x12" Cylinder', 'Grout Cube'];

const toNumber = (value) => Number(value) || 0;
const round2 = (n) => Number(n.toFixed(2));
const labelStyle = { color: 'var(--text-h)' };

// entry: the timesheet row being clocked out (it has the id and startTime)
// job:   the schedule row it came from, or null for entries made before the
//        schedule existed. Only used to pre-fill the sample fields.
// The form lives inside the Modal, which unmounts its children when closed,
// so every clock out starts fresh.
function ClockOutForm({ entry, job, BASE_URL, onClockedOut, onClose }) {
  const [endTime, setEndTime] = useState(null); // set by TimeSelector on mount

  // Strength specimens. Pre-filled from the schedule if the job planned some.
  const [hasSamples, setHasSamples] = useState(false);
  const [sampleType, setSampleType] = useState(job?.sampleType || SAMPLE_TYPES[0]);
  const [sets, setSets] = useState(job?.sets ?? '');
  const [setSize, setSetSize] = useState(job?.setSize ?? '');
  const [storageLocation, setStorageLocation] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // ---- Derived on every render, so it updates live as the time changes ----
  const onSiteHours = endTime === null ? 0 : calculateHours(Number(entry.startTime), endTime);
  const isConcrete = entry.role === 'Concrete Testing';
  const submitSamples = isConcrete && hasSamples;

  let blocker = null;
  if (submitSamples && !entry.projectNumber) {
    blocker = 'This entry has no project number, which samples require.';
  } else if (submitSamples && !(Number(sets) > 0 && Number(setSize) > 0)) {
    blocker = 'Enter the number of sets and samples per set.';
  }
  const canSubmit = !submitting && endTime !== null && !blocker;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);

    try {
      // Update the existing entry. The PUT overwrites every travel column it
      // touches, so send back what the entry already has to keep it.
      const response = await fetch(`${BASE_URL}/timesheet/${entry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endTime: endTime === 0 ? 2400 : endTime, // 0 means "not clocked out", so midnight is 2400
          onSiteHours,
          fromSiteStart: entry.fromSiteStart ?? null,
          fromSiteEnd: entry.fromSiteEnd ?? null,
          milesFromSite: toNumber(entry.milesFromSite),
          timeFromSite: toNumber(entry.timeFromSite),
          totalMiles: round2(toNumber(entry.milesToSite) + toNumber(entry.milesFromSite)),
          totalTravelTime: round2(toNumber(entry.timeToSite) + toNumber(entry.timeFromSite)),
          travelType: null, // null keeps the existing travel type
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Failed to clock out');

      if (submitSamples) {
        const samplesResponse = await fetch(`${BASE_URL}/samples`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectName: entry.projectName,
            projectNumber: entry.projectNumber,
            reportNumber: entry.reportNumber,
            castDate: entry.date,
            sampleType,
            sets: Number(sets),
            setSize: Number(setSize),
            employee: EMPLOYEE,
            storageLocation,
            pickUpDate: null,
            pickUpTime: null,
            pickUpEmployee: null,
            dropOffLocation: null,
          }),
        });
        if (!samplesResponse.ok) {
          const samplesData = await samplesResponse.json().catch(() => ({}));
          // The clock out already saved, so update the card before reporting
          onClockedOut({ ...entry, ...data });
          throw new Error(samplesData.error || 'Clocked out, but the samples failed to save.');
        }
      }

      // The PUT only returns the fields it changed, so merge them into the entry
      onClockedOut({ ...entry, ...data });
      onClose();
    } catch (err) {
      console.error('Clock out failed:', err.message);
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div style={{ color: 'black', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <h2>Clock Out</h2>
      <div className='clock-in-grid'>
        <label style={labelStyle}>Job:</label>
        <p>{entry.projectName || entry.projectNumber}</p>
        <label style={labelStyle}>Task:</label>
        <p>{entry.task || entry.role}</p>
        <label style={labelStyle}>Date:</label>
        <p>{getUIDate(entry.date, true)}</p>
        <label style={labelStyle}>Start Time:</label>
        <p>{getTimeDisplay(Number(entry.startTime))}</p>
        <label style={labelStyle}>End Time:</label>
        {/* One grid cell, so the hours sit underneath the time picker */}
          <TimeSelector header='Leave Site' pullTimeInteger={setEndTime} />
        <label style={labelStyle}>On-Site:</label> <p>{onSiteHours} {onSiteHours === 1 ? 'hr' : 'hrs'}</p>

        {isConcrete && (
          <>
            <label style={labelStyle}>Strength Specimens?</label>
            <span>
              <label>
                <input
                  type='radio'
                  name='samples-question'
                  checked={hasSamples}
                  onChange={() => setHasSamples(true)}
                />
                <p className='radio-d'>Yes</p>
              </label>
              <label style={{ marginLeft: '10px' }}>
                <input
                  type='radio'
                  name='samples-question'
                  checked={!hasSamples}
                  onChange={() => setHasSamples(false)}
                />
                <p className='radio-d'>No</p>
              </label>
            </span>
          </>
        )}

        {submitSamples && (
          <>
            <label style={labelStyle}>Sample Type:</label>
            <select className='white-box' value={sampleType} onChange={(e) => setSampleType(e.target.value)}>
              {SAMPLE_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <label style={labelStyle}>Sets:</label>
            <input
              className='white-box'
              type='number'
              min='1'
              step='1'
              placeholder='Number of sets'
              value={sets}
              onChange={(e) => setSets(e.target.value)}
            />
            <label style={labelStyle}>Set Size:</label>
            <input
              className='white-box'
              type='number'
              min='1'
              step='1'
              placeholder='Samples per set'
              value={setSize}
              onChange={(e) => setSetSize(e.target.value)}
            />
            <label style={labelStyle}>Storage Location:</label>
            <input
              className='white-box'
              type='text'
              value={storageLocation}
              onChange={(e) => setStorageLocation(e.target.value)}
            />
          </>
        )}
      </div>

      {blocker && <p>{blocker}</p>}
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <button
        type='button'
        className='big-btn'
        style={{ marginTop: '15px', opacity: canSubmit ? 1 : 0.5 }}
        disabled={!canSubmit}
        onClick={handleSubmit}
      >
        {submitting ? 'Saving...' : 'Clock Out'}
      </button>
    </div>
  );
}

// entry: the timesheet row being clocked out (null = modal closed)
function ClockOutModal({ entry, job, BASE_URL, onClockedOut, onClose }) {
  return (
    <Modal isOpen={entry !== null} onClose={onClose}>
      {entry && (
        <ClockOutForm
          entry={entry}
          job={job}
          BASE_URL={BASE_URL}
          onClockedOut={onClockedOut}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

export default ClockOutModal;
