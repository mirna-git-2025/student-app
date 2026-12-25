import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function App() {
  const [name, setName] = useState("");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // GET: Load database records when the page opens.
  async function loadStudents() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API + "/students");
      if (!response.ok) throw new Error("Could not load students.");
      setStudents(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadStudents(); }, []);

  // POST: Send the new student's name to the backend.
  async function addStudent(event) {
    event.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch(API + "/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save student.");
      setName("");
      await loadStudents(); // Refresh the table from MySQL.
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>Student Registration</h1>
      <p className="intro">Add a sample student and view the saved records.</p>
      <form onSubmit={addStudent}>
        <label htmlFor="name">Student name</label>
        <div className="form-row">
          <input id="name" value={name}
            onChange={event => setName(event.target.value)}
            placeholder="e.g. Sara" required maxLength={100} />
          <button disabled={saving || !name.trim()}>
            {saving ? "Saving…" : "Add student"}
          </button>
        </div>
      </form>

      {error && <p role="alert" className="error">{error} <button type="button" className="retry" onClick={loadStudents}>Retry</button></p>}

      <div className="table-heading">
        <h2>Students</h2>
        <span>{students.length} records</span>
      </div>
      {loading ? <p aria-live="polite">Loading students…</p> : (
        <table>
          <thead><tr><th scope="col">ID</th><th scope="col">Name</th></tr></thead>
          <tbody>
            {students.map(student => (
              <tr key={student.id}><td>{student.id}</td><td>{student.name}</td></tr>
            ))}
            {!students.length && <tr><td colSpan="2">No students found.</td></tr>}
          </tbody>
        </table>
      )}
    </main>
  );
}
