const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const SocketHandler = require('./socket/socketHandler');
const { router: gameRoutes, setSocketHandler } = require('./api/gameRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' ? true : "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Initialize socket handler
const socketHandler = new SocketHandler(io);
setSocketHandler(socketHandler);

// Socket.io connection handling
io.on('connection', (socket) => {
  socketHandler.handleConnection(socket);
});

// API routes
app.use('/api', gameRoutes);

// Serve React app for all other routes (SPA fallback)
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, '../public/index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).send('React app not built. Run: npm run build');
    }
  });
});

const PORT = process.env.PORT || 8080;

// Health check endpoint for App Runner
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is in use. Try: pkill -f node`);
    process.exit(1);
  }
});

server.listen(PORT, () => {
  console.log(`Chess server running on port ${PORT}`);
  console.log(`Game available at http://localhost:${PORT}`);
});