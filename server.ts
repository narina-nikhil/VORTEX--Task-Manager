import express from 'express';
import path from 'path';
import fs from 'fs';
import http from 'http';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';

const app = express();
const server = http.createServer(app);
const PORT = 3000;

app.use(express.json());

// Simple Database File Setup
const DB_FILE = path.join(process.cwd(), 'data.json');

interface DB {
  users: any[];
  tasks: any[];
}

function readDB(): DB {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (e) {
    console.error('Error reading DB, using default structure', e);
  }
  return { users: [], tasks: [] };
}

function writeDB(data: DB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error writing DB', e);
  }
}

// Seed Initial Data if empty
function seedDB() {
  const db = readDB();
  let modified = false;

  if (db.users.length === 0) {
    const demoPasswordHash = hashPassword('demo123');
    db.users.push(
      { id: 'usr_demo1', username: 'demo', passwordHash: demoPasswordHash, name: 'Demo User' },
      { id: 'usr_sarah', username: 'sarah', passwordHash: demoPasswordHash, name: 'Sarah Connor' }
    );
    modified = true;
  }

  if (db.tasks.length === 0) {
    const now = new Date().toISOString();
    const futureDate = (days: number) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return d.toISOString().split('T')[0];
    };
    
    db.tasks.push(
      {
        id: 'tsk_1',
        userId: 'usr_demo1',
        title: 'Design Task Manager Dashboard Layout',
        description: 'Create a beautiful Bento Grid design featuring status summary dials, search, category tags, and priority labels.',
        priority: 'high',
        status: 'in_progress',
        category: 'work',
        dueDate: futureDate(1),
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'tsk_2',
        userId: 'usr_demo1',
        title: 'Implement Server-Sent Real-time Events',
        description: 'Set up Express API endpoints and sync open tabs in real-time via WebSockets.',
        priority: 'medium',
        status: 'todo',
        category: 'work',
        dueDate: futureDate(3),
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'tsk_3',
        userId: 'usr_demo1',
        title: 'Weekend Groceries Prep',
        description: 'Pick up fresh produce, organic milk, whole wheat bread, and protein bars from the local market.',
        priority: 'low',
        status: 'completed',
        category: 'shopping',
        dueDate: futureDate(0),
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'tsk_4',
        userId: 'usr_sarah',
        title: 'Deploy to Cloud Run',
        description: 'Make sure server.ts compiles to CommonJS and runs perfectly in the containerized cloud.',
        priority: 'high',
        status: 'todo',
        category: 'work',
        dueDate: futureDate(2),
        createdAt: now,
        updatedAt: now
      }
    );
    modified = true;
  }

  if (modified) {
    writeDB(db);
  }
}

// Helpers
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function generateToken(user: any): string {
  return Buffer.from(JSON.stringify({ id: user.id, username: user.username })).toString('base64');
}

function verifyToken(token: string): any {
  try {
    const payload = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
    return payload;
  } catch (e) {
    return null;
  }
}

// Middleware to Authenticate Requests
function authenticate(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header required' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const db = readDB();
  const user = db.users.find(u => u.id === decoded.id);
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }

  req.user = { id: user.id, username: user.username, name: user.name };
  next();
}

// WebSocket Setup
const wss = new WebSocketServer({ noServer: true });
const clients = new Map<WebSocket, { userId: string; name: string }>();

server.on('upgrade', (request, socket, head) => {
  const url = new URL(request.url || '', `http://${request.headers.host || 'localhost'}`);
  if (url.pathname === '/ws') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

wss.on('connection', (ws, req) => {
  const url = new URL(req.url || '', `http://${req.headers.host || 'localhost'}`);
  const token = url.searchParams.get('token') || '';
  const decoded = verifyToken(token);

  if (!decoded) {
    ws.close(4001, 'Unauthorized');
    return;
  }

  const db = readDB();
  const user = db.users.find(u => u.id === decoded.id);
  const name = user ? user.name : 'Guest';

  clients.set(ws, { userId: decoded.id, name });
  broadcastPresence();

  ws.on('close', () => {
    clients.delete(ws);
    broadcastPresence();
  });

  ws.on('error', () => {
    clients.delete(ws);
    broadcastPresence();
  });
});

function broadcastPresence() {
  const activeUsers = Array.from(clients.values()).map(c => ({
    userId: c.userId,
    name: c.name,
  }));

  // Unique active users list
  const uniqueUsers = activeUsers.filter(
    (val, idx, self) => self.findIndex(u => u.userId === val.userId) === idx
  );

  const message = JSON.stringify({
    type: 'presence_update',
    payload: { activeUsers: uniqueUsers },
  });

  for (const [ws] of clients) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  }
}

function broadcastTaskChange(userId: string, type: string, task: any) {
  const message = JSON.stringify({
    type,
    payload: task,
  });

  for (const [ws, info] of clients) {
    if (info.userId === userId && ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  }
}

// --- API ENDPOINTS ---

// Auth Endpoints
app.post('/api/auth/signup', (req, res) => {
  const { username, password, name } = req.body;

  if (!username || !password || !name) {
    return res.status(400).json({ error: 'Username, password, and name are required' });
  }

  const db = readDB();
  const normalizedUsername = username.trim().toLowerCase();

  const existingUser = db.users.find(u => u.username === normalizedUsername);
  if (existingUser) {
    return res.status(400).json({ error: 'Username is already taken' });
  }

  const newUser = {
    id: `usr_${crypto.randomUUID()}`,
    username: normalizedUsername,
    passwordHash: hashPassword(password),
    name: name.trim()
  };

  db.users.push(newUser);
  writeDB(db);

  const token = generateToken(newUser);
  res.status(201).json({
    user: { id: newUser.id, username: newUser.username, name: newUser.name },
    token
  });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const db = readDB();
  const normalizedUsername = username.trim().toLowerCase();
  const user = db.users.find(u => u.username === normalizedUsername);

  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(400).json({ error: 'Invalid username or password' });
  }

  const token = generateToken(user);
  res.json({
    user: { id: user.id, username: user.username, name: user.name },
    token
  });
});

app.get('/api/auth/me', authenticate, (req: any, res) => {
  res.json({ user: req.user });
});

// Task CRUD Endpoints
app.get('/api/tasks', authenticate, (req: any, res) => {
  const db = readDB();
  const userTasks = db.tasks.filter(t => t.userId === req.user.id);
  res.json(userTasks);
});

app.post('/api/tasks', authenticate, (req: any, res) => {
  const { title, description, priority, status, category, dueDate } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Task title is required' });
  }

  const db = readDB();
  const now = new Date().toISOString();

  const newTask = {
    id: `tsk_${crypto.randomUUID()}`,
    userId: req.user.id,
    title: title.trim(),
    description: (description || '').trim(),
    priority: priority || 'medium',
    status: status || 'todo',
    category: category || 'other',
    dueDate: dueDate || now.split('T')[0],
    createdAt: now,
    updatedAt: now
  };

  db.tasks.push(newTask);
  writeDB(db);

  broadcastTaskChange(req.user.id, 'task_created', newTask);

  res.status(201).json(newTask);
});

app.put('/api/tasks/:id', authenticate, (req: any, res) => {
  const { id } = req.params;
  const { title, description, priority, status, category, dueDate } = req.body;

  const db = readDB();
  const taskIndex = db.tasks.findIndex(t => t.id === id && t.userId === req.user.id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const existingTask = db.tasks[taskIndex];
  const now = new Date().toISOString();

  const updatedTask = {
    ...existingTask,
    title: title !== undefined ? title.trim() : existingTask.title,
    description: description !== undefined ? description.trim() : existingTask.description,
    priority: priority !== undefined ? priority : existingTask.priority,
    status: status !== undefined ? status : existingTask.status,
    category: category !== undefined ? category : existingTask.category,
    dueDate: dueDate !== undefined ? dueDate : existingTask.dueDate,
    updatedAt: now
  };

  db.tasks[taskIndex] = updatedTask;
  writeDB(db);

  broadcastTaskChange(req.user.id, 'task_updated', updatedTask);

  res.json(updatedTask);
});

app.delete('/api/tasks/:id', authenticate, (req: any, res) => {
  const { id } = req.params;

  const db = readDB();
  const taskIndex = db.tasks.findIndex(t => t.id === id && t.userId === req.user.id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const deletedTask = db.tasks[taskIndex];
  db.tasks.splice(taskIndex, 1);
  writeDB(db);

  broadcastTaskChange(req.user.id, 'task_deleted', deletedTask);

  res.json({ success: true, id });
});

// Initialize database
seedDB();

// --- FRONTEND INTEGRATION ---

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
