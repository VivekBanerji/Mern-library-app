const express = require("express");
const Borrow = require("../models/Borrow");
const Book = require("../models/Book");
const Student = require("../models/Student");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// GET /api/borrows - Admin sees all borrows; Student sees only their own borrows
router.get("/", protect, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === "student") {
      const student = await Student.findOne({ email: req.user.email });
      if (!student) return res.json([]);
      filter.student = student._id;
    }

    const borrows = await Borrow.find(filter)
      .populate("book", "title author isbn")
      .populate("student", "name studentId email department")
      .sort({ createdAt: -1 });

    res.json(borrows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/borrows - Issue a book to a student (Librarian/admin only)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { bookId, studentId, dueDate } = req.body;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: "Book not found" });
    if (book.availableCopies < 1) {
      return res.status(400).json({ message: "No available copies for this book" });
    }

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: "Student not found" });

    const borrow = await Borrow.create({
      book: book._id,
      student: student._id,
      dueDate: dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    });

    book.availableCopies -= 1;
    await book.save();

    const populated = await Borrow.findById(borrow._id)
      .populate("book", "title author isbn")
      .populate("student", "name studentId email department");

    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/borrows/:id/return - Return a borrowed book (Librarian/admin only)
router.put("/:id/return", protect, adminOnly, async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) return res.status(404).json({ message: "Borrow record not found" });
    if (borrow.status === "returned") {
      return res.status(400).json({ message: "Book already returned" });
    }

    borrow.status = "returned";
    borrow.returnDate = new Date();
    await borrow.save();

    await Book.findByIdAndUpdate(borrow.book, { $inc: { availableCopies: 1 } });

    const populated = await Borrow.findById(borrow._id)
      .populate("book", "title author isbn")
      .populate("student", "name studentId email department");

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
