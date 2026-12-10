const router = require("express").Router();
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

router.use(protect);

router.get("/me", async (req, res) => {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role, status: req.user.status, createdAt: req.user.createdAt } });
});

router.patch("/me", async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: "Name is required." });
    req.user.name = name.trim();
    await req.user.save();
    res.json({ message: "Profile updated.", user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } });
  } catch (err) { next(err); }
});

router.get("/", adminOnly, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 8));
    const search = String(req.query.search || "").trim();
    const filter = search ? { $or: [{ name: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }] } : {};
    const [users, total] = await Promise.all([
      User.find(filter).select("-password").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(filter)
    ]);
    res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
});

router.post("/", adminOnly, async (req, res, next) => {
  try {
    const { name, email, password, role = "member" } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
    if (!["admin", "member"].includes(role)) return res.status(400).json({ message: "Invalid role." });
    const hash = await require("bcryptjs").hash(password, 12);
    const user = await User.create({ name, email, password: hash, role });
    res.status(201).json({ message: "User created.", user: { id: user._id, name: user.name, email: user.email, role: user.role, status: user.status } });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Email already exists." });
    next(err);
  }
});

router.patch("/:id", adminOnly, async (req, res, next) => {
  try {
    const allowed = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) allowed.name = req.body.name.trim();
    if (["admin", "member"].includes(req.body.role)) allowed.role = req.body.role;
    if (["active", "inactive"].includes(req.body.status)) allowed.status = req.body.status;
    const user = await User.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ message: "User updated.", user });
  } catch (err) { next(err); }
});

router.delete("/:id", adminOnly, async (req, res, next) => {
  try {
    if (String(req.user._id) === req.params.id) return res.status(400).json({ message: "You cannot delete your own admin account." });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ message: "User deleted." });
  } catch (err) { next(err); }
});

module.exports = router;
