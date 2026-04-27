import express from 'express';
import cors from 'cors';
import { createProjectRouter } from './routes/projects';
import { createTaskRouter } from './routes/tasks';
import { createSprintRouter } from './routes/sprints';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/projects', createProjectRouter());
app.use('/api/tasks', createTaskRouter());
app.use('/api/sprints', createSprintRouter());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export { app };
