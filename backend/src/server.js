const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const apiRoutes = require('./routes/api');
const { seedDatabase } = require('./db/seed');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'CycleSense Backend Express REST API' });
});

// Auto seed on boot
seedDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`CycleSense REST API Backend listening on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to start server:', err);
});
