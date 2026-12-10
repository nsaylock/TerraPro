import { useState } from 'react';
import Modal from './Modal';
import Travel from './Travel';

const text = (v) => (v == null ? '' : String(v).trim());
const filled = (v) => text(v) !== '';

// A trip counts once any of its fields has something in it. Choosing No in
// the Travel form clears a trip, so an empty trip means "not taken".
function checkTrip(name, start, end, miles, time) {
  const taken = [start, end, miles, time].some(filled);
  if (!taken) return { taken: false };
  if (!filled(start) || !filled(end)) return { taken, blocker: `Enter the from and to locations for travel ${name}.` };
  if (!filled(miles) || !filled(time)) return { taken, blocker: `Enter the mileage and travel time for travel ${name}.` };
  if (Number(miles) < 0 || Number(time) < 0) return { taken, blocker: `Travel ${name} can't be negative.` };
  return { taken };
}

// Reuses the controlled Travel form: it reads and writes travelType plus the
// to-site and from-site fields.
function AddTravelForm({ entry, sameDayTravel, BASE_URL, onSaved, onClose }) {
  // Start from whatever the entry already has, so this also edits travel
  console.log(`Addtravelmodal ${sameDayTravel}`)
  const [values, setValues] = useState({
    travelType: entry.travelType || '',
    toSiteStart: entry.toSiteStart || '',
    toSiteEnd: entry.toSiteEnd || '',
    milesToSite: entry.milesToSite ?? '',
    timeToSite: entry.timeToSite ?? '',
    fromSiteStart: entry.fromSiteStart || '',
    fromSiteEnd: entry.fromSiteEnd || '',
    milesFromSite: entry.milesFromSite ?? '',
    timeFromSite: entry.timeFromSite ?? '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const update = (fields) => setValues((v) => ({ ...v, ...fields }));

  const toSite = checkTrip('to the site', values.toSiteStart, values.toSiteEnd, values.milesToSite, values.timeToSite);
  const fromSite = checkTrip('from the site', values.fromSiteStart, values.fromSiteEnd, values.milesFromSite, values.timeFromSite);

  let blocker = toSite.blocker || fromSite.blocker || null;
  if (!blocker && !toSite.taken && !fromSite.taken) blocker = 'Add travel to the site, from the site, or both.';
  else if (!blocker && !values.travelType) blocker = 'Choose a travel type.';

  const hadTravel = Boolean(entry.travelType);

  const handleSave = async () => {
    if (blocker || submitting) return;
    setSubmitting(true);
    setError(null);

    // A trip that wasn't taken is sent as nulls, which clears it on the server
    const trip = (taken, start, end, miles, time) =>
      taken
        ? { start: text(start), end: text(end), miles: Number(miles), time: Number(time) }
        : { start: null, end: null, miles: null, time: null };
    const to = trip(toSite.taken, values.toSiteStart, values.toSiteEnd, values.milesToSite, values.timeToSite);
    const from = trip(fromSite.taken, values.fromSiteStart, values.fromSiteEnd, values.milesFromSite, values.timeFromSite);

    try {
      const response = await fetch(`${BASE_URL}/timesheet/${entry.id}/travel`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          travelType: values.travelType,
          toSiteStart: to.start,
          toSiteEnd: to.end,
          milesToSite: to.miles,
          timeToSite: to.time,
          fromSiteStart: from.start,
          fromSiteEnd: from.end,
          milesFromSite: from.miles,
          timeFromSite: from.time,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Failed to save travel');

      onSaved(data); // the server returns the full updated entry, totals included
      onClose();
    } catch (err) {
      console.error('Saving travel failed:', err.message);
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div style={{ color: 'black' }}>
      <h2 style={{marginLeft: '30%'}}>{hadTravel ? 'Edit Travel' : 'Add Travel'}</h2>
      <Travel isOpen values={values} sameDayTravel={sameDayTravel} onChange={update} />

      {blocker && <p>{blocker}</p>}
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <button
        type='button'
        className='btn big-btn'
        style={{ 
          marginTop: '15px',
          marginLeft: '30%',
          opacity: blocker || submitting ? 0.5 : 1,
          backgroundColor: 'var(--btn)'
        }}
        disabled={Boolean(blocker) || submitting}
        onClick={handleSave}
      >
        {submitting ? 'Saving...' : 'Save Travel'}
      </button>
    </div>
  );
}

// entry: the timesheet entry to add travel to (null = modal closed)
function AddTravelModal({ entry, sameDayTravel, BASE_URL, onSaved, onClose }) {
  return (
    <Modal isOpen={entry !== null} onClose={onClose}>
      {entry && <AddTravelForm entry={entry} sameDayTravel={sameDayTravel} BASE_URL={BASE_URL} onSaved={onSaved} onClose={onClose} />}
    </Modal>
  );
}

export default AddTravelModal;
