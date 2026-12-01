// Development-only helpers. server.js only mounts this router when
// NODE_ENV isn't 'production', so none of it exists on a live server.
const express = require('express');
const { schedule, timesheet } = require('../config/databases');
const router = express.Router();

const stmts = {
  getJob: schedule.prepare('SELECT id FROM schedule WHERE id = ?'),
  removeJob: schedule.prepare('DELETE FROM schedule WHERE id = ?'),
  removeEntries: timesheet.prepare('DELETE FROM timesheet WHERE scheduleId = ?'),
};

// Delete a scheduled job and every timesheet entry linked to it.
// DELETE /api/dev/jobs/:id
router.delete('/jobs/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!stmts.getJob.get(id)) return res.status(404).json({ error: 'Job not found' });

    // These are separate database files, so one transaction can't cover both.
    // Entries go first: if the job delete then failed, you'd still have the
    // job and could try again, rather than entries pointing at nothing.
    const entries = stmts.removeEntries.run(id);
    stmts.removeJob.run(id);

    res.json({ deletedJob: id, deletedEntries: entries.changes });
  } catch (err) { next(err); }
});

module.exports = router;
