const express = require("express");
const Student = require("../models/Student");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// GET /api/students - Librarian (admin) only
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/students - Librarian (admin) only
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { name, studentId, email, department, phone } = req.body;
    const existing = await Student.findOne({ $or: [{ studentId }, { email }] });
    if (existing) {
      return res.status(400).json({ message: "Student ID or Email already exists" });
    }

    const student = await Student.create({ name, studentId, email, department, phone });
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/students/:id - Librarian (admin) only
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { name, studentId, email, department, phone } = req.body;
    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      { name, studentId, email, department, phone },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/students/:id - Librarian (admin) only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
