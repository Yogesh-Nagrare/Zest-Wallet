require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const main = require('./config/db');
const authRouter = require('./routes/userAuth');

const app = express();

// Connect Database
main();

// Middlewares
app.use(cors({
  // ✅ Allow both localhost and production frontend
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://digital-wallet-ebon.vercel.app'
  ],
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// ✅ Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Digital Wallet API is running',
    status: 'ok',
    endpoints: {
      register: 'POST /user/register',
      login: 'POST /user/login',
      logout: 'POST /user/logout',
      check: 'GET /user/check',
      verifyPassword: 'POST /user/verify-password'
    }
  });
});

// Routes
app.use('/user', authRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path,
    message: 'Please check the API documentation'
  });
});

// Export for Vercel
module.exports = app;

// Start server when run directly (useful for local development)
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}