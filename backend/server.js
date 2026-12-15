const express  = require('express');
const cors     = require('cors');
const mongoose = require('mongoose');
const dotenv   = require('dotenv');

dotenv.config();

const stockRoutes  = require('./routes/stock');
const orderRoutes  = require('./routes/orders');
const recipeRoutes = require('./routes/recipes');
const authRoutes   = require('./routes/auth');

const app  = express();
const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

// 🔍 INCOMING REQUEST LOGGER
// This prints payload structures in your terminal to see exactly what fields arrive!
app.use((req, res, next) => {
  if (req.path.startsWith('/api/auth')) {
    console.log(`[${req.method}] ${req.path} -> Received Payload Keys:`, Object.keys(req.body));
  }
  next();
});

mongoose.set('strictQuery', false);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/stock',   stockRoutes);
app.use('/api/orders',  orderRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/auth',    authRoutes);   

// ── Fallback handlers ─────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ message: 'Endpoint not found' }));
app.use((err, req, res, next) => {
  console.error("🔥 Global Error Caught Stack Trace:", err);
  res.status(500).json({ message: 'Internal server error' });
});

if (!mongoUri) {
  console.error('MONGODB_URI is required to start the backend');
  process.exit(1);
}

mongoose.connect(mongoUri)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(port, '0.0.0.0', () => console.log(`Server is listening on port ${port}`));
  })
  .catch((err) => {
    console.error('⚠️  MongoDB connection failed:', err.message);
    process.exit(1);
  });