const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User");

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.COOKIE_SAME_SITE || "lax",
  maxAge: 60 * 60 * 1000,
  path: "/",
});

const registerUser = async (req, res) => {
  const { userName, email, password } = req.body || {};

  if (
    typeof userName !== "string" || !userName.trim() ||
    typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email) ||
    typeof password !== "string" || password.length < 8
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a username, valid email and password of at least 8 characters.",
    });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const checkUser = await User.findOne({ email: normalizedEmail });
    if (checkUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashPassword = await bcrypt.hash(password, 12);
    const newUser = new User({
      userName: userName.trim(),
      email: normalizedEmail,
      password: hashPassword,
    });

    await newUser.save();
    return res.status(201).json({ success: true, message: "Registration successful" });
  } catch (error) {
    console.error("Registration error:", error.message);
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Username or email is already in use." });
    }
    return res.status(500).json({ success: false, message: "Unable to register right now." });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ success: false, message: "Authentication is not configured." });
  }

  try {
    const checkUser = await User.findOne({ email: email.trim().toLowerCase() });
    if (!checkUser || !(await bcrypt.compare(password, checkUser.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { id: checkUser._id.toString(), role: checkUser.role, email: checkUser.email, userName: checkUser.userName },
      process.env.JWT_SECRET,
      { expiresIn: "60m" }
    );

    return res.cookie("token", token, cookieOptions()).status(200).json({
      success: true,
      message: "Logged in successfully",
      user: {
        email: checkUser.email,
        role: checkUser.role,
        id: checkUser._id,
        userName: checkUser.userName,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to log in right now." });
  }
};

const logoutUser = (_req, res) => {
  return res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
    path: "/",
  }).json({ success: true, message: "Logged out successfully." });
};

const authMiddleware = async (req, res, next) => {
  const { authMiddleware: verifyAuth } = require("../../middleware/auth");
  return verifyAuth(req, res, next);
};

module.exports = { registerUser, loginUser, logoutUser, authMiddleware };