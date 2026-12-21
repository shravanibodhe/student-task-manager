
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  // Dashboard calculations
  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  // Filter tasks
  const filteredTasks =
    filter === "All"
      ? tasks
      : tasks.filter((task) => task.status === filter);

  // Fetch all tasks
  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_URL);
      setTasks(response.data);
      setError("");
    } catch (err) {
      setError("Unable to load tasks. Check your backend server.");
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add new task
  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    try {
      setLoading(true);

      await axios.post(API_URL, {
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate || undefined,
      });

      setTitle("");
      setDescription("");
      setDueDate("");
      setError("");

      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add task."
      );
    } finally {
      setLoading(false);
    }
  };

  // Update task status
  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API_URL}/${id}`, { status });
      await fetchTasks();
    } catch (err) {
      setError("Unable to update task.");
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      await fetchTasks();
    } catch (err) {
      setError("Unable to delete task.");
    }
  };

  return (
    <div className="app">

      <header>
        <h1>Student Task Manager</h1>
        <p>Organize your tasks and track your progress.</p>
      </header>

      <main>

        {/* Dashboard */}
        <section className="dashboard">

          <div className="stat-card">
            <h3>Total Tasks</h3>
            <p>{totalTasks}</p>
          </div>

          <div className="stat-card">
            <h3>Pending</h3>
            <p>{pendingTasks}</p>
          </div>

          <div className="stat-card">
            <h3>In Progress</h3>
            <p>{inProgressTasks}</p>
          </div>

          <div className="stat-card">
            <h3>Completed</h3>
            <p>{completedTasks}</p>
          </div>

        </section>

        {/* Add Task Form */}
        <section className="task-form">

          <h2>Add New Task</h2>

          <form onSubmit={addTask}>

            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              placeholder="Enter task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label>Task Due Date</label>

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Task"}
            </button>

          </form>

        </section>

        {/* Task List */}
        <section className="task-list">

          <h2>My Tasks ({filteredTasks.length})</h2>

          {/* Filter Buttons */}
          <div className="filter-buttons">

            {["All", "Pending", "In Progress", "Completed"].map(
              (item) => (
                <button
                  key={item}
                  className={filter === item ? "active-filter" : ""}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              )
            )}

          </div>

          {error && <p className="error">{error}</p>}

          {filteredTasks.length === 0 ? (
            <p>No tasks found in this category.</p>
          ) : (
            filteredTasks.map((task) => (

              <div className="task-card" key={task._id}>

                <h3>{task.title}</h3>

                <p>{task.description}</p>

                <p>
                  <strong>Due Date: </strong>
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : "Not set"}
                </p>

                <select
                  value={task.status}
                  onChange={(e) =>
                    updateStatus(task._id, e.target.value)
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>

                <button
                  className="delete-btn"
                  onClick={() => deleteTask(task._id)}
                >
                  Delete
                </button>

              </div>

            ))
          )}

        </section>

      </main>

    </div>
  );
}

export default App;
