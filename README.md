# MERN Library & Student Management System (CRUD)

A simple full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) CRUD web application using **plain HTML and CSS**.

## Features & Roles
- **2 User Roles**:
  - **Librarian (`admin`)**:
    - Add, view, edit, and delete **Books**
    - Add, view, edit, and delete **Students**
    - **Issue** books to students and **Return** books (updates `availableCopies` in MongoDB)
  - **Student (`student`)**:
    - **View-only** access to the Book catalog (with search)
    - View their own borrowed books

## Project Structure
```
mern-library-app/
├── backend/
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Book.js
│   │   ├── Student.js
│   │   └── Borrow.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   ├── studentRoutes.js
│   │   └── borrowRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── App.css
        ├── main.jsx
        └── api.js
```

## Setup Instructions

### 1. Configure MongoDB
1. Open `backend/` and copy `.env.example` to `.env`:
   ```bash
   cd backend
   cp .env.example .env
   ```
2. Edit `backend/.env` and set `MONGO_URI` to your own MongoDB database (local MongoDB or MongoDB Atlas):
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/library_db
   PORT=5000
   JWT_SECRET=supersecretkey123
   ```

### 2. Install Backend Dependencies & Load Sample Data
```bash
cd backend
npm install
npm run seed
npm run dev
```
The backend will run on `http://localhost:5000`.

### 3. Start the Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`.

## Sample Login Credentials (Created by `npm run seed`)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Librarian (Admin)** | `librarian@library.com` | `admin123` |
| **Student** | `student@library.com` | `student123` |
