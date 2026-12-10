import { useState } from 'react';
import '../css/App.css';

// Controlled component: the parent owns the values, this just displays them
// and reports changes with onChange({ field: value }). Field names match the
// timesheet DB columns:
//   to site:   toSiteStart, toSiteEnd, milesToSite, timeToSite
//   from site: fromSiteStart, fromSiteEnd, milesFromSite, timeFromSite
// Only the Yes/No and Reverse choices are kept here, since they're just UI.

const EMPTY_TO_SITE = { toSiteStart: '', toSiteEnd: '', milesToSite: '', timeToSite: '' };
const EMPTY_FROM_SITE = { fromSiteStart: '', fromSiteEnd: '', milesFromSite: '', timeFromSite: '' };

const hasAny = (values, fields) => fields.some((f) => values[f] !== '' && values[f] != null);
const TO_FIELDS = Object.keys(EMPTY_TO_SITE);
const FROM_FIELDS = Object.keys(EMPTY_FROM_SITE);

// The same four inputs, for either direction. `prefix` keeps the ids unique so
// each label points at its own input.
function TripFields({ prefix, values, fields, onChange, disabled }) {
  const [start, end, miles, time] = fields;
  const field = (name) => (e) => onChange({ [name]: e.target.value });

  return (
    <div className='clock-in-grid dark-text'>
      <label htmlFor={`${prefix}-start`}>From:</label>
      <input
        className='white-box'
        type='text'
        id={`${prefix}-start`}
        placeholder='Starting Location'
        value={values[start] ?? ''}
        onChange={field(start)}
        disabled={disabled}
      />

      <label htmlFor={`${prefix}-end`}>To:</label>
      <input
        className='white-box'
        type='text'
        id={`${prefix}-end`}
        placeholder='Ending Location'
        value={values[end] ?? ''}
        onChange={field(end)}
        disabled={disabled}
      />

      <label htmlFor={`${prefix}-miles`}>Mileage:</label>
      <input
        className='white-box'
        type='number'
        id={`${prefix}-miles`}
        min='0'
        step='any'
        placeholder='Miles'
        value={values[miles] ?? ''}
        onChange={field(miles)}
        disabled={disabled}
      />

      <label htmlFor={`${prefix}-time`}>Time:</label>
      <input
        className='white-box'
        type='number'
        id={`${prefix}-time`}
        min='0'
        step='any'
        placeholder='Travel Time in hours'
        value={values[time] ?? ''}
        onChange={field(time)}
        disabled={disabled}
      />
    </div>
  );
}

// A Yes/No radio pair. `name` must be unique per question so the groups
// don't interfere with each other.
function YesNo({ name, value, onChange, yesLabel = 'Yes', noLabel = 'No' }) {
  return (
    <span>
      <input type='radio' name={name} checked={value} onChange={() => onChange(true)} />
      <p className='radio'>{yesLabel}</p>
      <input
        type='radio'
        name={name}
        checked={!value}
        onChange={() => onChange(false)}
        style={{ marginLeft: '10px' }}
      />
      <p className='radio'>{noLabel}</p>
    </span>
  );
}

function Travel({ isOpen, values, sameDayTravel, onChange }) {
  // Hooks must run on every render, so they come before the early return.
  // Each section starts open if the entry already has data for it.
  const [toSiteOpen, setToSiteOpen] = useState(
    () => (hasAny(values, TO_FIELDS) || !hasAny(values, FROM_FIELDS) && !sameDayTravel)
  );
  const [fromSiteOpen, setFromSiteOpen] = useState(() => hasAny(values, FROM_FIELDS));
  const [reverseTrip, setReverseTrip] = useState(false);

  if (!isOpen) return null;


  // The return trip is the to-site trip backwards
  const reversed = (v) => ({
    fromSiteStart: v.toSiteEnd,
    fromSiteEnd: v.toSiteStart,
    milesFromSite: v.milesToSite,
    timeFromSite: v.timeToSite,
  });

  // While Reverse is selected, edits to the to-site trip carry over to the return trip
  const handleToSiteChange = (fields) => {
    onChange(reverseTrip ? { ...fields, ...reversed({ ...values, ...fields }) } : fields);
  };

  const handleToSiteToggle = (open) => {
    setToSiteOpen(open);
    if (open) return;
    // A reversed return trip has nothing to copy any more, so it goes too
    onChange(reverseTrip ? { ...EMPTY_TO_SITE, ...EMPTY_FROM_SITE } : EMPTY_TO_SITE);
    setReverseTrip(false);
  };

  const handleFromSiteToggle = (open) => {
    setFromSiteOpen(open);
    if (open) return;
    onChange(EMPTY_FROM_SITE);
    setReverseTrip(false);
  };

  const handleReverseToggle = (reverse) => {
    setReverseTrip(reverse);
    if (!values.toSiteStart) {
      console.log('reverse')
      onChange(reverse ? reversed(sameDayTravel) : EMPTY_FROM_SITE);
    } else {
      console.log('here')
      onChange(reverse ? reversed(values) : EMPTY_FROM_SITE);
    }
  };

  return (
    <div className='main dark-text' style={{ padding: '0' }}>
      {/* One travel type covers both trips, since the entry stores one */}
      

      {!sameDayTravel && <div className='clock-in-grid' style={{ marginTop: '10px' }}>
        <label>Travel To Site:</label>
        <YesNo name='travel-to-site' value={toSiteOpen} onChange={handleToSiteToggle} />
      </div>}
      {toSiteOpen && !sameDayTravel && (
        <TripFields prefix='to-site' values={values} fields={TO_FIELDS} onChange={handleToSiteChange} />
      )}

      <div className='clock-in-grid' style={{ marginTop: '20px' }}>
        <label>Travel From Site:</label>
        <YesNo name='travel-from-site' value={fromSiteOpen} onChange={handleFromSiteToggle} />

        {((fromSiteOpen && toSiteOpen) || (fromSiteOpen && sameDayTravel)) && (
          <>
            <label>Return Trip:</label>
            <YesNo
              name='return-trip'
              value={reverseTrip}
              onChange={handleReverseToggle}
              yesLabel='Reverse'
              noLabel='New Trip'
            />
          </>
        )}
      </div>
      {(toSiteOpen || fromSiteOpen) && (
        <div className='clock-in-grid'>
          <label>Travel Type:</label>
          <span>
            <input
              type='radio'
              name='travel-type'
              checked={values.travelType === 'Personal'}
              onChange={() => onChange({ travelType: 'Personal' })}
            />
            <p className='radio'>Personal</p>
            <input
              type='radio'
              name='travel-type'
              checked={values.travelType === 'Company'}
              onChange={() => onChange({ travelType: 'Company' })}
              style={{ marginLeft: '10px' }}
            />
            <p className='radio'>Company</p>
          </span>
        </div>
      )}
      {fromSiteOpen && (
        <TripFields
          prefix='from-site'
          values={values}
          fields={FROM_FIELDS}
          onChange={onChange}
          disabled={reverseTrip} // edit the to-site trip instead
        />
      )}
    </div>
  );
}

export default Travel;
