const express = require("express");
const Book = require("../models/Book");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// GET /api/books - Accessible to both Librarian (admin) and Student
router.get("/", protect, async (req, res) => {
  try {
    const search = req.query.search || "";
    const query = search
      ? {
          $or: [
            { title: { $regex: search, $options: "i" } },
            { author: { $regex: search, $options: "i" } },
            { category: { $regex: search, $options: "i" } },
            { isbn: { $regex: search, $options: "i" } }
          ]
        }
      : {};

    const books = await Book.find(query).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/books - Librarian (admin) only
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { title, author, isbn, category, totalCopies } = req.body;
    const copies = Number(totalCopies) || 1;

    const existing = await Book.findOne({ isbn });
    if (existing) {
      return res.status(400).json({ message: "A book with this ISBN already exists" });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      category: category || "General",
      totalCopies: copies,
      availableCopies: copies
    });

    res.status(201).json(book);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/books/:id - Librarian (admin) only
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { title, author, isbn, category, totalCopies, availableCopies } = req.body;
    const updated = await Book.findByIdAndUpdate(
      req.params.id,
      { title, author, isbn, category, totalCopies, availableCopies },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/books/:id - Librarian (admin) only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const deleted = await Book.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
