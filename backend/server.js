const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Use in-memory SQLite on Vercel, local file when running on your PC
const dbPath = process.env.VERCEL ? ':memory:' : './portal.db';
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT,
    name TEXT,
    roll_no TEXT,
    department TEXT,
    attendance TEXT DEFAULT '92%',
    cgpa TEXT DEFAULT '8.6'
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS timetable (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    department TEXT,
    day TEXT,
    slot_1 TEXT,
    slot_2 TEXT,
    slot_3 TEXT
  )`);

  db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
    if (row && row.count === 0) {
      db.run(`INSERT INTO users (username, password, role, name, roll_no, department) 
              VALUES ('admin', 'admin123', 'admin', 'Dr. Sharma (HOD)', 'FAC01', 'Administration')`);

      const students = [
        ['stu1', '123', 'student', 'Arun Kumar', 'CS101', 'CSE', '94%', '8.9'],
        ['stu2', '123', 'student', 'Priya Nair', 'CS102', 'CSE', '91%', '9.2'],
        ['stu3', '123', 'student', 'Rahul Verma', 'EC101', 'ECE', '88%', '8.1'],
        ['stu4', '123', 'student', 'Sneha Reddy', 'CS103', 'CSE', '96%', '9.4'],
        ['stu5', '123', 'student', 'Vikram Das', 'ME101', 'MECH', '85%', '7.9'],
        ['stu6', '123', 'student', 'Ananya Roy', 'CS104', 'CSE', '90%', '8.7']
      ];
      students.forEach(s => {
        db.run(`INSERT INTO users (username, password, role, name, roll_no, department, attendance, cgpa) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, s);
      });

      db.run(`INSERT INTO timetable (department, day, slot_1, slot_2, slot_3) VALUES 
        ('CSE', 'Monday', 'Data Structures', 'SQL Databases', 'React Lab'),
        ('CSE', 'Tuesday', 'Operating Systems', 'Computer Networks', 'Algorithms'),
        ('ECE', 'Monday', 'Digital Electronics', 'Signals & Systems', 'Microprocessors'),
        ('MECH', 'Monday', 'Thermodynamics', 'Fluid Mechanics', 'CAD Lab')`);
    }
  });
});

// 1. Role-Validated Login
app.post('/api/login', (req, res) => {
  const { username, password, role } = req.body;
  db.get(
    `SELECT id, username, role, name, roll_no, department, attendance, cgpa FROM users WHERE username = ? AND password = ? AND role = ?`,
    [username, password, role],
    (err, user) => {
      if (err || !user) {
        return res.status(401).json({
          error: `Invalid ${role === 'student' ? 'Student' : 'Faculty / Admin'} credentials`
        });
      }
      res.json(user);
    }
  );
});

// 2. Get Timetable
app.get('/api/timetable/:dept', (req, res) => {
  db.all(`SELECT * FROM timetable WHERE department = ?`, [req.params.dept], (err, rows) => {
    res.json(rows || []);
  });
});

// 3. Admin/Faculty: Search, Filter & Paginate Students
app.get('/api/students', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const search = req.query.search || '';
  const dept = req.query.dept || 'ALL';
  const limit = 3;
  const offset = (page - 1) * limit;

  let whereClause = `WHERE role = 'student' AND (name LIKE ? OR roll_no LIKE ?)`;
  let params = [`%${search}%`, `%${search}%`];

  if (dept !== 'ALL') {
    whereClause += ` AND department = ?`;
    params.push(dept);
  }

  db.get(`SELECT COUNT(*) as total FROM users ${whereClause}`, params, (err, countRow) => {
    const total = countRow ? countRow.total : 0;
    db.all(
      `SELECT id, username, name, roll_no, department, attendance, cgpa FROM users ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
      (err, rows) => {
        res.json({
          students: rows || [],
          totalPages: Math.max(1, Math.ceil(total / limit)),
          currentPage: page,
          totalStudents: total
        });
      }
    );
  });
});

// 4. Admin/Faculty: Add Student
app.post('/api/students', (req, res) => {
  const { name, roll_no, department, username, password } = req.body;
  if (!name || !roll_no || !username || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  db.run(
    `INSERT INTO users (username, password, role, name, roll_no, department, attendance, cgpa) VALUES (?, ?, 'student', ?, ?, ?, '95%', '8.5')`,
    [username, password, name, roll_no, department || 'CSE'],
    function (err) {
      if (err) return res.status(400).json({ error: 'Username already exists' });
      res.json({ id: this.lastID, message: 'Student added' });
    }
  );
});

// 5. Admin/Faculty: Delete Student
app.delete('/api/students/:id', (req, res) => {
  db.run(`DELETE FROM users WHERE id = ? AND role = 'student'`, [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: 'Failed to delete' });
    res.json({ message: 'Deleted' });
  });
});

// Run locally with node server.js, export for Vercel serverless
if (!process.env.VERCEL) {
  app.listen(5000, () => console.log('Server running on http://localhost:5000'));
}

module.exports = app;