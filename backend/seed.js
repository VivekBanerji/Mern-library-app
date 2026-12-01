const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Book = require("./models/Book");
const Student = require("./models/Student");
const Borrow = require("./models/Borrow");

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await Borrow.deleteMany();
    await Book.deleteMany();
    await Student.deleteMany();
    await User.deleteMany();

    const adminPassword = await bcrypt.hash("admin123", 10);
    const studentPassword = await bcrypt.hash("student123", 10);

    // 1. Assign 2 Users: Librarian (admin) and Student (student)
    await User.insertMany([
      {
        name: "Head Librarian",
        email: "librarian@library.com",
        password: adminPassword,
        role: "admin"
      },
      {
        name: "Aarav Nair",
        email: "student@library.com",
        password: studentPassword,
        role: "student",
        studentId: "STU-101"
      }
    ]);

    // 2. Sample Students
    const students = await Student.insertMany([
      {
        name: "Aarav Nair",
        studentId: "STU-101",
        email: "student@library.com",
        department: "Computer Science",
        phone: "9876543210"
      },
      {
        name: "Meera Menon",
        studentId: "STU-102",
        email: "meera@college.edu",
        department: "Electronics",
        phone: "9876543211"
      },
      {
        name: "Rohan Das",
        studentId: "STU-103",
        email: "rohan@college.edu",
        department: "Mechanical",
        phone: "9876543212"
      }
    ]);

    // 3. Sample Books
    const books = await Book.insertMany([
      {
        title: "Clean Code",
        author: "Robert C. Martin",
        isbn: "978-0132350884",
        category: "Software Engineering",
        totalCopies: 5,
        availableCopies: 4
      },
      {
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen",
        isbn: "978-0262033848",
        category: "Computer Science",
        totalCopies: 3,
        availableCopies: 3
      },
      {
        title: "Eloquent JavaScript",
        author: "Marijn Haverbeke",
        isbn: "978-1593279509",
        category: "Web Development",
        totalCopies: 4,
        availableCopies: 4
      },
      {
        title: "Database System Concepts",
        author: "Abraham Silberschatz",
        isbn: "978-0078022159",
        category: "Databases",
        totalCopies: 2,
        availableCopies: 2
      }
    ]);

    // 4. Sample Borrow Record
    await Borrow.create({
      book: books[0]._id,
      student: students[0]._id,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: "borrowed"
    });

    console.log("Sample data seeded successfully!");
    console.log("Librarian Login -> librarian@library.com / admin123");
    console.log("Student Login   -> student@library.com / student123");
    process.exit();
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
};

seedData();
