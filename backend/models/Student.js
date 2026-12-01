const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    studentId: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    department: { type: String, required: true, trim: true },
    phone: { type: String, default: "", trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
