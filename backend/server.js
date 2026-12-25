require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const app = express();
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json());

// Connect to local MySQL or a hosted MySQL-compatible database.
const ssl = process.env.DB_SSL === "true"
  ? {
      rejectUnauthorized: true,
      verifyIdentity: true,
      minVersion: "TLSv1.2",
      ...(process.env.DB_CA
        ? { ca: process.env.DB_CA.replace(/\\n/g, "\n") }
        : {})
    }
  : undefined;

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME,
  ssl,
  connectionLimit: 5
});

// Test whether the server is running.
app.get("/", (req, res) => {
  res.send("Student API is running!");
});

// Read every student from the database.
app.get("/students", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name FROM students ORDER BY id ASC"
    );
    res.json(rows);
  } catch (error) {
    console.error(error.code || error.message);
    res.status(500).json({ error: "Could not load students." });
  }
});

// Insert a new student into the database.
app.post("/students", async (req, res) => {
  const name = typeof req.body?.name === "string"
    ? req.body.name.trim()
    : "";

  if (!name || name.length > 100) {
    return res.status(400).json({ error: "Enter a name (1–100 characters)." });
  }

  try {
    const [result] = await db.execute(
      "INSERT INTO students (name) VALUES (?)", [name]
    );
    res.status(201).json({ id: result.insertId, name });
  } catch (error) {
    console.error(error.code || error.message);
    res.status(500).json({ error: "Could not save student." });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on port " + PORT);
});
