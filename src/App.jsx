import { useState, useEffect } from "react";

const API_URL = "http://localhost:5000/api/users";

function App() {
  const [name, setName] = useState(() => localStorage.getItem("name") ?? "");
  const [age, setAge] = useState(() => localStorage.getItem("age") ?? "");
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    role: "student",
  });
  

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setError("");
      const res = await fetch(API_URL);
      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : data.users || []);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("Cannot reach http://localhost:5000/api/users. Make sure your backend server is running.");
    }
  };

  // Load users on page load
  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const syncProfileFromStorage = () => {
      setName(localStorage.getItem("name") ?? "");
      setAge(localStorage.getItem("age") ?? "");
    };

    window.addEventListener("storage", syncProfileFromStorage);
    return () => window.removeEventListener("storage", syncProfileFromStorage);
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Create a new user
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          age: Number(formData.age),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Failed to create user (${res.status})`);
      }

      setFormData({ name: "", email: "", age: "", role: "student" });
      await fetchUsers();
    } catch (err) {
      console.error("Error creating user:", err);
      setError(
        err.message === "Failed to fetch"
          ? "Cannot reach http://localhost:5000/api/users. Start your backend server first."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete a user
  const handleDelete = async (id) => {
    try {
      setError("");
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error(`Failed to delete user (${res.status})`);
      }

      await fetchUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1>User Management</h1>

      <section className="user-list local-storage-values">
        <h2>Values from Local Storage</h2>
        <p><strong>Name:</strong> {name || "Not set"}</p>
        <p><strong>Age:</strong> {age || "Not set"}</p>
      </section>

      <form onSubmit={handleSubmit} className="user-form">
        <h2>Add New User</h2>

        <label>
          Full Name
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Email
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Age
          <input
            type="number"
            name="age"
            placeholder="Enter age"
            value={formData.age}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Role
          <select name="role" value={formData.role} onChange={handleChange}>
            <option value="student">student</option>
            <option value="teacher">teacher</option>
            <option value="admin">admin</option>
          </select>
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create User"}
        </button>

        {error && <p className="error">{error}</p>}
      </form>

      <div className="user-list">
        <h2>All Users ({users.length})</h2>
        {users.length === 0 ? (
          <p className="empty">No users found.</p>
        ) : (
          users.map((user) => {
            const userId = user._id || user.id;
            return (
              <div key={userId} className="user-card">
                <div>
                  <strong>{user.name}</strong> ({user.role})
                  <p>{user.email} • Age: {user.age}</p>
                </div>
                <button
                  onClick={() => handleDelete(userId)}
                  className="delete-btn"
                >
                  Delete
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default App;

