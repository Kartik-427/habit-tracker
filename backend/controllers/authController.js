const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { DateTime } = require("luxon");
const prisma = require("../prisma/client");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isValidTimezone = (timezone) =>
  typeof timezone === "string" && DateTime.now().setZone(timezone).isValid;
const publicUser = (user) => ({
  id: user.id,
  email: user.email,
  timezone: user.timezone,
});

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");
  return jwt.sign(publicUser(user), process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

async function register(req, res, next) {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const { password } = req.body;
  const timezone = req.body.timezone === undefined ? "UTC" : req.body.timezone;
  if (!EMAIL_PATTERN.test(email))
    return res
      .status(400)
      .json({ message: "Please provide a valid email address." });
  if (typeof password !== "string" || password.length < 8)
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters long." });
  if (!isValidTimezone(timezone))
    return res
      .status(400)
      .json({ message: "Timezone must be a valid IANA timezone string." });

  try {
    const user = await prisma.user.create({
      data: { email, password: await bcrypt.hash(password, 12), timezone },
    });
    return res
      .status(201)
      .json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === "P2002")
      return res
        .status(400)
        .json({ message: "An account with this email already exists." });
    console.error("Registration failed:", error);
    return next(error);
  }
}

async function login(req, res, next) {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const { password } = req.body;
  if (!EMAIL_PATTERN.test(email) || typeof password !== "string" || !password)
    return res
      .status(400)
      .json({ message: "Please provide a valid email and password." });
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: "Invalid email or password." });
    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    console.error("Login failed:", error);
    return next(error);
  }
}

module.exports = { login, register };
