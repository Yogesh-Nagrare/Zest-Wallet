const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ================= REGISTER =================
const register = async (req, res) => {
  try {
    const { firstName, emailId, password } = req.body;

    if (!firstName || !emailId || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      emailId,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { _id: user._id, emailId, role: "user" },
      process.env.JWT_KEY,
      { expiresIn: "1h" }
    );

    // In your login/register controller
res.cookie('token', token, {
  httpOnly: true,
  secure: true, // Required for HTTPS
  sameSite: 'none', // Required for cross-origin
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
});

    res.status(201).json({
      user: {
        _id: user._id,
        firstName: user.firstName,
        emailId: user.emailId,
      },
      message: "User Registered Successfully",
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ================= LOGIN =================
const login = async (req, res) => {
  try {
    const { emailId, password } = req.body;

    if (!emailId || !password) {
      throw new Error("Invalid Credentials");
    }

    const user = await User.findOne({ emailId });
    if (!user) {
      throw new Error("Invalid Credentials");
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      throw new Error("Invalid Credentials");
    }

    const token = jwt.sign(
      { _id: user._id, emailId, role: "user" },
      process.env.JWT_KEY,
      { expiresIn: "1h" }
    );

// In your login/register controller
res.cookie('token', token, {
  httpOnly: true,
  secure: true, // Required for HTTPS
  sameSite: 'none', // Required for cross-origin
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
});

    res.status(200).json({
      user: {
        _id: user._id,
        firstName: user.firstName,
        emailId: user.emailId,
      },
      message: "Login Successful",
    });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
};

// ================= LOGOUT =================
const logout = (req, res) => {
  res.clearCookie("token").json({ message: "Logged out" });
};

// ================= VERIFY PASSWORD (LOCK FEATURE) =================
const verifyPassword = async (req, res) => {
  try {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.JWT_KEY);
    const user = await User.findById(decoded._id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const { password } = req.body;
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(401).json({ message: "Unauthorized" });
  }
};

module.exports = { register, login, logout, verifyPassword };
