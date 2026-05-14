const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database setup
const dbPath = path.join(__dirname, 'database', 'student_management.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initializeDatabase();
    }
});

function initializeDatabase() {
    const schema = fs.readFileSync(path.join(__dirname, 'database', 'schema.sql'), 'utf8');
    const seed = fs.readFileSync(path.join(__dirname, 'database', 'seed.sql'), 'utf8');

    db.exec(schema, (err) => {
        if (err) console.error('Error applying schema:', err.message);
        else {
            console.log('Schema applied successfully.');
            db.exec(seed, (err) => {
                if (err) console.error('Error seeding data:', err.message);
                else console.log('Data seeded successfully.');
            });
        }
    });
}

// API Endpoints

// Students
app.get('/api/students', (req, res) => {
    const query = `
        SELECT s.*, d.dept_name 
        FROM students s 
        LEFT JOIN departments d ON s.dept_id = d.dept_id
    `;
    db.all(query, [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.post('/api/students', (req, res) => {
    const { student_id, student_name, age, gender, dept_id } = req.body;
    const query = `INSERT INTO students (student_id, student_name, age, gender, dept_id) VALUES (?, ?, ?, ?, ?)`;
    db.run(query, [student_id, student_name, age, gender, dept_id], function(err) {
        if (err) res.status(500).json({ error: err.message });
        else res.status(201).json({ id: student_id });
    });
});

// Departments
app.get('/api/departments', (req, res) => {
    db.all('SELECT * FROM departments', [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Courses
app.get('/api/courses', (req, res) => {
    const query = `
        SELECT c.*, d.dept_name 
        FROM courses c 
        LEFT JOIN departments d ON c.dept_id = d.dept_id
    `;
    db.all(query, [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Enrollments
app.get('/api/enrollments', (req, res) => {
    const query = `
        SELECT s.student_name, c.course_name
        FROM students s
        JOIN enrollments e ON s.student_id = e.student_id
        JOIN courses c ON e.course_id = c.course_id
    `;
    db.all(query, [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Attendance
app.get('/api/attendance', (req, res) => {
    const query = `
        SELECT a.*, s.student_name 
        FROM attendance a
        JOIN students s ON a.student_id = s.student_id
    `;
    db.all(query, [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

// Marks
app.get('/api/marks', (req, res) => {
    const query = `
        SELECT m.*, s.student_name 
        FROM marks m
        JOIN students s ON m.student_id = s.student_id
        WHERE m.marks > 90
    `;
    db.all(query, [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        else res.json(rows);
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
