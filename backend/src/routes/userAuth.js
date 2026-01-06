const express = require('express')
const authRouter = express.Router();
const {register,login,logout,verifyPassword} = require('../controllers/authAuthent');
const userMiddleware = require('../middleware/authMiddleware');

//Register
authRouter.post('/register',register);

//login
authRouter.post('/login',login);

//logout
authRouter.post('/logout',logout);

//verify password
authRouter.post("/verify-password", verifyPassword);

//check
authRouter.get('/check', userMiddleware, (req, res) => {
  res.json({ user: { id: req.userId } });
});

module.exports = authRouter;