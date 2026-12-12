const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User");

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === "production" ? "none" : "lax"),
  maxAge: 60 * 60 * 1000,
  path: "/",
});

const registerUser = async (req, res) => {
  const { userName, email, password } = req.body || {};
  if (typeof userName !== "string" || userName.trim().length < 2 ||
      typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email) ||
      typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ success: false, message: "Provide a username, valid email and password of at least 8 characters." });
  }
  try {
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ $or: [{ email: normalizedEmail }, { userName: userName.trim() }] })) {
      return res.status(409).json({ success: false, message: "Username or email is already in use." });
    }
    const hashPassword = await bcrypt.hash(password, 12);
    await User.create({ userName: userName.trim(), email: normalizedEmail, password: hashPassword });
    return res.status(201).json({ success: true, message: "Registration successful" });
  } catch (error) {
    console.error("Registration error:", error.message);
    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message: error.code === 11000 ? "Username or email is already in use." : "Unable to register right now.",
    });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }
  if (!process.env.JWT_SECRET) return res.status(500).json({ success: false, message: "Authentication is not configured." });
  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }
    const token = jwt.sign(
      { id: user._id.toString(), role: user.role, email: user.email, userName: user.userName },
      process.env.JWT_SECRET,
      { expiresIn: "60m" }
    );
    return res.cookie("token", token, cookieOptions()).status(200).json({
      success: true,
      message: "Logged in successfully",
      user: { email: user.email, role: user.role, id: user._id, userName: user.userName },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to log in right now." });
  }
};

const logoutUser = (_req, res) => res.clearCookie("token", {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === "production" ? "none" : "lax"),
  path: "/",
}).json({ success: true, message: "Logged out successfully." });

const authMiddleware = (req, res, next) => require("../../middleware/auth").authMiddleware(req, res, next);
module.exports = { registerUser, loginUser, logoutUser, authMiddleware };