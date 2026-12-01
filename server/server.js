const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');
const timesheetRoutes = require('./routes/timesheet');
const samplesRoutes = require('./routes/samples');
const scheduleRoutes = require('./routes/schedule');
const projectsRoutes = require('./routes/projects');

const app = express();


// Ensure data directory exists
fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });

// Middleware
app.use(cors());
app.use(express.json());
app.use(logger);

// Routes


app.use('/api/timesheet', timesheetRoutes);
app.use('/api/samples', samplesRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/projects', projectsRoutes);

// Dev-only routes (e.g. deleting a job and its timesheet entries).
// Start the server with NODE_ENV=production to leave these out.
if (process.env.NODE_ENV !== 'production') {
  app.use('/api/dev', require('./routes/dev'));
}

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// 404 + error handling
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));