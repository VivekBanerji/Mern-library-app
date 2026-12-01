import React, { useEffect, useState } from "react";
import { apiRequest } from "./api";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  // Login State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Navigation Tab: "books" | "students" | "borrows"
  const [activeTab, setActiveTab] = useState("books");

  // Data States
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [borrows, setBorrows] = useState([]);
  const [search, setSearch] = useState("");

  // Book Form State (Librarian only)
  const [bookForm, setBookForm] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "",
    totalCopies: 1
  });
  const [editingBookId, setEditingBookId] = useState(null);

  // Student Form State (Librarian only)
  const [studentForm, setStudentForm] = useState({
    name: "",
    studentId: "",
    email: "",
    department: "",
    phone: ""
  });
  const [editingStudentId, setEditingStudentId] = useState(null);

  // Borrow Form State (Librarian only)
  const [borrowForm, setBorrowForm] = useState({
    bookId: "",
    studentId: "",
    dueDate: ""
  });

  const isAdmin = user?.role === "admin";

  // Load Data after login
  useEffect(() => {
    if (user) {
      loadBooks();
      loadBorrows();
      if (user.role === "admin") {
        loadStudents();
      }
    }
  }, [user]);

  const loadBooks = async (query = "") => {
    try {
      const data = await apiRequest(`/books${query ? `?search=${encodeURIComponent(query)}` : ""}`);
      setBooks(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadStudents = async () => {
    try {
      const data = await apiRequest("/students");
      setStudents(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadBorrows = async () => {
    try {
      const data = await apiRequest("/borrows");
      setBorrows(data);
    } catch (err) {
      setError(err.message);
    }
  };

  // Auth Handlers
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await apiRequest("/auth/login", "POST", { email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      setActiveTab("books");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setBooks([]);
    setStudents([]);
    setBorrows([]);
  };

  // Book CRUD Handlers (Admin)
  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingBookId) {
        await apiRequest(`/books/${editingBookId}`, "PUT", {
          ...bookForm,
          totalCopies: Number(bookForm.totalCopies)
        });
        setEditingBookId(null);
      } else {
        await apiRequest("/books", "POST", {
          ...bookForm,
          totalCopies: Number(bookForm.totalCopies)
        });
      }
      setBookForm({ title: "", author: "", isbn: "", category: "", totalCopies: 1 });
      loadBooks(search);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditBook = (book) => {
    setEditingBookId(book._id);
    setBookForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      totalCopies: book.totalCopies
    });
  };

  const handleDeleteBook = async (id) => {
    setError("");
    try {
      await apiRequest(`/books/${id}`, "DELETE");
      loadBooks(search);
    } catch (err) {
      setError(err.message);
    }
  };

  // Student CRUD Handlers (Admin)
  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editingStudentId) {
        await apiRequest(`/students/${editingStudentId}`, "PUT", studentForm);
        setEditingStudentId(null);
      } else {
        await apiRequest("/students", "POST", studentForm);
      }
      setStudentForm({ name: "", studentId: "", email: "", department: "", phone: "" });
      loadStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditStudent = (student) => {
    setEditingStudentId(student._id);
    setStudentForm({
      name: student.name,
      studentId: student.studentId,
      email: student.email,
      department: student.department,
      phone: student.phone || ""
    });
  };

  const handleDeleteStudent = async (id) => {
    setError("");
    try {
      await apiRequest(`/students/${id}`, "DELETE");
      loadStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  // Borrow / Return Handlers (Admin)
  const handleIssueBook = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/borrows", "POST", borrowForm);
      setBorrowForm({ bookId: "", studentId: "", dueDate: "" });
      loadBorrows();
      loadBooks(search);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReturnBook = async (borrowId) => {
    setError("");
    try {
      await apiRequest(`/borrows/${borrowId}/return`, "PUT");
      loadBorrows();
      loadBooks(search);
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================================
  // RENDER LOGIN VIEW
  // ==========================================
  if (!user) {
    return (
      <div className="container">
        <div className="card login-box">
          <h2>Library Management Login</h2>
          {error && <div className="error-msg">{error}</div>}
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>
            <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "6px" }}>
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER MAIN DASHBOARD
  // ==========================================
  return (
    <div>
      <header className="navbar">
        <h1>Library Management System</h1>
        <div className="nav-right">
          <span>
            {user.name} ({isAdmin ? "Librarian / Admin" : "Student - View Only"})
          </span>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="container">
        {error && <div className="error-msg">{error}</div>}

        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === "books" ? "active" : ""}`}
            onClick={() => setActiveTab("books")}
          >
            Books
          </button>

          {isAdmin && (
            <button
              className={`tab-btn ${activeTab === "students" ? "active" : ""}`}
              onClick={() => setActiveTab("students")}
            >
              Students
            </button>
          )}

          <button
            className={`tab-btn ${activeTab === "borrows" ? "active" : ""}`}
            onClick={() => setActiveTab("borrows")}
          >
            {isAdmin ? "Issue / Return Books" : "My Borrowed Books"}
          </button>
        </div>

        {/* ================= BOOKS TAB ================= */}
        {activeTab === "books" && (
          <div>
            {isAdmin && (
              <section className="card">
                <h2>{editingBookId ? "Edit Book Details" : "Add New Book"}</h2>
                <form onSubmit={handleBookSubmit}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Title</label>
                      <input
                        type="text"
                        value={bookForm.title}
                        onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Author</label>
                      <input
                        type="text"
                        value={bookForm.author}
                        onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>ISBN</label>
                      <input
                        type="text"
                        value={bookForm.isbn}
                        onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <input
                        type="text"
                        value={bookForm.category}
                        onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Total Copies</label>
                      <input
                        type="number"
                        min="1"
                        value={bookForm.totalCopies}
                        onChange={(e) => setBookForm({ ...bookForm, totalCopies: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary">
                    {editingBookId ? "Update Book" : "Add Book"}
                  </button>
                  {editingBookId && (
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ marginLeft: "8px" }}
                      onClick={() => {
                        setEditingBookId(null);
                        setBookForm({ title: "", author: "", isbn: "", category: "", totalCopies: 1 });
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </form>
              </section>
            )}

            <section className="card">
              <h2>Book Catalog</h2>
              <input
                type="text"
                className="search-bar"
                placeholder="Search by title, author, category, or ISBN..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  loadBooks(e.target.value);
                }}
              />
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>ISBN</th>
                    <th>Category</th>
                    <th>Available / Total</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {books.length === 0 ? (
                    <tr>
                      <td colSpan={isAdmin ? 6 : 5}>No books found.</td>
                    </tr>
                  ) : (
                    books.map((b) => (
                      <tr key={b._id}>
                        <td>{b.title}</td>
                        <td>{b.author}</td>
                        <td>{b.isbn}</td>
                        <td>{b.category}</td>
                        <td>
                          {b.availableCopies} / {b.totalCopies}
                        </td>
                        {isAdmin && (
                          <td>
                            <button className="btn-edit" onClick={() => handleEditBook(b)}>
                              Edit
                            </button>
                            <button className="btn-delete" onClick={() => handleDeleteBook(b._id)}>
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {/* ================= STUDENTS TAB (ADMIN ONLY) ================= */}
        {activeTab === "students" && isAdmin && (
          <div>
            <section className="card">
              <h2>{editingStudentId ? "Edit Student Details" : "Add New Student"}</h2>
              <form onSubmit={handleStudentSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Student Name</label>
                    <input
                      type="text"
                      value={studentForm.name}
                      onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Student ID</label>
                    <input
                      type="text"
                      value={studentForm.studentId}
                      onChange={(e) => setStudentForm({ ...studentForm, studentId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={studentForm.email}
                      onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Department</label>
                    <input
                      type="text"
                      value={studentForm.department}
                      onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="text"
                      value={studentForm.phone}
                      onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-primary">
                  {editingStudentId ? "Update Student" : "Add Student"}
                </button>
                {editingStudentId && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ marginLeft: "8px" }}
                    onClick={() => {
                      setEditingStudentId(null);
                      setStudentForm({ name: "", studentId: "", email: "", department: "", phone: "" });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </form>
            </section>

            <section className="card">
              <h2>Registered Students</h2>
              <table>
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Phone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={6}>No students found.</td>
                    </tr>
                  ) : (
                    students.map((s) => (
                      <tr key={s._id}>
                        <td>{s.studentId}</td>
                        <td>{s.name}</td>
                        <td>{s.email}</td>
                        <td>{s.department}</td>
                        <td>{s.phone || "-"}</td>
                        <td>
                          <button className="btn-edit" onClick={() => handleEditStudent(s)}>
                            Edit
                          </button>
                          <button className="btn-delete" onClick={() => handleDeleteStudent(s._id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>
          </div>
        )}

        {/* ================= BORROWS TAB ================= */}
        {activeTab === "borrows" && (
          <div>
            {isAdmin && (
              <section className="card">
                <h2>Issue Book to Student</h2>
                <form onSubmit={handleIssueBook}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Select Book</label>
                      <select
                        value={borrowForm.bookId}
                        onChange={(e) => setBorrowForm({ ...borrowForm, bookId: e.target.value })}
                        required
                      >
                        <option value="">-- Choose Book --</option>
                        {books
                          .filter((b) => b.availableCopies > 0)
                          .map((b) => (
                            <option key={b._id} value={b._id}>
                              {b.title} ({b.availableCopies} available)
                            </option>
                          ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Select Student</label>
                      <select
                        value={borrowForm.studentId}
                        onChange={(e) => setBorrowForm({ ...borrowForm, studentId: e.target.value })}
                        required
                      >
                        <option value="">-- Choose Student --</option>
                        {students.map((s) => (
                          <option key={s._id} value={s._id}>
                            {s.name} ({s.studentId})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Due Date</label>
                      <input
                        type="date"
                        value={borrowForm.dueDate}
                        onChange={(e) => setBorrowForm({ ...borrowForm, dueDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary">
                    Issue Book
                  </button>
                </form>
              </section>
            )}

            <section className="card">
              <h2>{isAdmin ? "Borrowed Books Log" : "My Borrowed Books"}</h2>
              <table>
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Student</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    {isAdmin && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {borrows.length === 0 ? (
                    <tr>
                      <td colSpan={isAdmin ? 6 : 5}>No borrow records found.</td>
                    </tr>
                  ) : (
                    borrows.map((br) => (
                      <tr key={br._id}>
                        <td>{br.book?.title || "Deleted Book"}</td>
                        <td>
                          {br.student?.name} ({br.student?.studentId})
                        </td>
                        <td>{new Date(br.issueDate).toLocaleDateString()}</td>
                        <td>{new Date(br.dueDate).toLocaleDateString()}</td>
                        <td>
                          <span
                            className={`badge ${
                              br.status === "returned" ? "badge-returned" : "badge-borrowed"
                            }`}
                          >
                            {br.status}
                          </span>
                        </td>
                        {isAdmin && (
                          <td>
                            {br.status === "borrowed" ? (
                              <button
                                className="btn-return"
                                onClick={() => handleReturnBook(br._id)}
                              >
                                Mark Returned
                              </button>
                            ) : (
                              "-"
                            )}
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
