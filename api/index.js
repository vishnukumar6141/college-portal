const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory data store (works reliably on Vercel serverless without native C++ sqlite3 build errors)
let users = [
  { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Dr. Sharma (HOD)', roll_no: 'FAC01', department: 'Administration' },
  { id: 2, username: 'stu1', password: '123', role: 'student', name: 'Arun Kumar', roll_no: 'CS101', department: 'CSE', attendance: '94%', cgpa: '8.9' },
  { id: 3, username: 'stu2', password: '123', role: 'student', name: 'Priya Nair', roll_no: 'CS102', department: 'CSE', attendance: '91%', cgpa: '9.2' },
  { id: 4, username: 'stu3', password: '123', role: 'student', name: 'Rahul Verma', roll_no: 'EC101', department: 'ECE', attendance: '88%', cgpa: '8.1' },
  { id: 5, username: 'stu4', password: '123', role: 'student', name: 'Sneha Reddy', roll_no: 'CS103', department: 'CSE', attendance: '96%', cgpa: '9.4' },
  { id: 6, username: 'stu5', password: '123', role: 'student', name: 'Vikram Das', roll_no: 'ME101', department: 'MECH', attendance: '85%', cgpa: '7.9' },
  { id: 7, username: 'stu6', password: '123', role: 'student', name: 'Ananya Roy', roll_no: 'CS104', department: 'CSE', attendance: '90%', cgpa: '8.7' }
];

const timetable = [
  { id: 1, department: 'CSE', day: 'Monday', slot_1: 'Data Structures', slot_2: 'SQL Databases', slot_3: 'React Lab' },
  { id: 2, department: 'CSE', day: 'Tuesday', slot_1: 'Operating Systems', slot_2: 'Computer Networks', slot_3: 'Algorithms' },
  { id: 3, department: 'ECE', day: 'Monday', slot_1: 'Digital Electronics', slot_2: 'Signals & Systems', slot_3: 'Microprocessors' },
  { id: 4, department: 'MECH', day: 'Monday', slot_1: 'Thermodynamics', slot_2: 'Fluid Mechanics', slot_3: 'CAD Lab' }
];

// 1. Login
app.post('/api/login', (req, res) => {
  const { username, password, role } = req.body;
  const user = users.find(
    (u) => u.username === username && u.password === password && u.role === role
  );
  if (!user) {
    return res.status(401).json({
      error: `Invalid ${role === 'student' ? 'Student' : 'Faculty / Admin'} credentials`
    });
  }
  const { password: _, ...safeUser } = user;
  res.json(safeUser);
});

// 2. Timetable
app.get('/api/timetable/:dept', (req, res) => {
  res.json(timetable.filter((t) => t.department === req.params.dept));
});

// 3. Search, Filter & Paginate Students
app.get('/api/students', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const search = (req.query.search || '').toLowerCase();
  const dept = req.query.dept || 'ALL';
  const limit = 3;

  let filtered = users.filter((u) => u.role === 'student');
  if (search) {
    filtered = filtered.filter(
      (s) => s.name.toLowerCase().includes(search) || s.roll_no.toLowerCase().includes(search)
    );
  }
  if (dept !== 'ALL') {
    filtered = filtered.filter((s) => s.department === dept);
  }

  const totalStudents = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalStudents / limit));
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit).map(({ password: _, ...s }) => s);

  res.json({ students: paginated, totalPages, currentPage: page, totalStudents });
});

// 4. Add Student
app.post('/api/students', (req, res) => {
  const { name, roll_no, department, username, password } = req.body;
  if (!name || !roll_no || !username || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (users.some((u) => u.username === username)) {
    return res.status(400).json({ error: 'Username already exists' });
  }
  const newUser = {
    id: Date.now(),
    username,
    password,
    role: 'student',
    name,
    roll_no,
    department: department || 'CSE',
    attendance: '95%',
    cgpa: '8.5'
  };
  users.unshift(newUser);
  res.json({ id: newUser.id, message: 'Student added' });
});

// 5. Delete Student
app.delete('/api/students/:id', (req, res) => {
  const id = Number(req.params.id);
  users = users.filter((u) => !(u.id === id && u.role === 'student'));
  res.json({ message: 'Deleted' });
});

module.exports = app;