const express = require('express');
const { projects } = require('../config/databases');
const router = express.Router();

const stmts = {
  all: projects.prepare('SELECT * FROM projects ORDER BY id'),
  get: projects.prepare('SELECT * FROM projects WHERE id = ?'),
  getByProjectNumber: projects.prepare(`
    SELECT * FROM projects
    WHERE projectNumber = ?
    ORDER BY id ASC`),
  insert: projects.prepare(`INSERT INTO projects (
    projectNumber,
    projectName,
    location,
    client
    )
    VALUES (?, ?, ?, ?)
    `),
  update: projects.prepare(`UPDATE projects SET
    projectNumber = ?,
    projectName = ?,
    location = ?,
    client = ?
    WHERE id = ?
    `),
  remove: projects.prepare('DELETE FROM projects WHERE id = ?')
}

// Get all
router.get('/', (req, res, next) => {
  try {
    res.json(stmts.all.all());
  } catch (err) { next(err); }
});

router.get('/project/:projectNumber', (req, res) => {
  const { projectNumber } = req.params;
  try {
    res.json(stmts.getByProjectNumber.all(projectNumber));
  } catch (err) {
    console.error('Projects Database query failed', err);
    res.status(500).json({error: 'Internal server error'});
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const project = stmts.get.get(req.params.id);
    if (!project) return res.status(404).json({ error: 'Entry not found' });
    res.json(project);
  } catch (err) { next(err); }
});

router.post('/', (req,res,next) => {
  try {
    const {
      projectNumber,
      projectName,
      location,
      client
    } = req.body;
    if (!date || !projectNumber) {
      return res.status(400).json({error: 'Data and Project Number Required'});
    }
    const entry = stmts.insert.run(
      projectNumber,
      projectName,
      location,
      client
    );
    res.status(201).json({id: entry.lastInsertRowid,
      projectNumber,
      projectName,
      location,
      client
    });
  } catch (err){ next(err) }
});

router.put('/:id', (req,res,next) => {
  try {
    const {
      projectNumber,
      projectName,
      location,
      client
    } = req.body;
    if (!date || !projectNumber) {
      return res.status(400).json({error: 'Data and Project Number Required'});
    }
    const entry = stmts.update.run(
      projectNumber,
      projectName,
      location,
      client,
      req.params.id
    );
    if (entry.changes === 0) return res.status(404).json({error: 'Entry not found 21eso82'});

    res.json({
      id: Number(req.params.id),
      projectNumber,
      projectName,
      location,
      client
    });
  } catch (err){ next(err) }
});

router.delete('/:id', (req, res, next) => {
  try {
    const project = stmts.remove.run(req.params.id);
    if (project.changes === 0) return res.status(404).json({ error: 'Entry not found' });
    res.status(204).end();
  } catch (err) { next(err); }
});

module.exports = router;