const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  const authorization = req.headers.authorization;
  const token =
    authorization && authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : null;

  if (!token)
    return res
      .status(401)
      .json({ message: "Authentication token is required." });
  if (!process.env.JWT_SECRET) {
    return res
      .status(500)
      .json({ message: "Server authentication is not configured." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.id || !payload.email || !payload.timezone) {
      return res.status(401).json({ message: "Invalid authentication token." });
    }
    req.user = {
      id: payload.id,
      email: payload.email,
      timezone: payload.timezone,
    };
    return next();
  } catch (_error) {
    return res
      .status(401)
      .json({ message: "Invalid or expired authentication token." });
  }
}

module.exports = auth;
