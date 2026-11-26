// backend/server.js
import http from 'http';
import app from './src/app.js';

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
