const jwt = require("jsonwebtoken");

function getToken(req) {
  const cookieToken = req.cookies && req.cookies.token;
  const header = req.headers.authorization;
  const bearerToken = header && header.startsWith("Bearer ")
    ? header.slice(7)
    : null;
  return cookieToken || bearerToken;
}

function authMiddleware(req, res, next) {
  const token = getToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ success: false, message: "Authentication is not configured" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (_error) {
    return res.status(401).json({ success: false, message: "Invalid or expired session" });
  }
}

function adminMiddleware(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }
  if (req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Administrator access required" });
  }
  return next();
}

module.exports = { authMiddleware, adminMiddleware };