
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchTasks() {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/api/tasks");

        if (active) {
          setTasks(response.data.tasks);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load tasks."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchTasks();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="p-6">Loading tasks...</p>;
  }

  if (error) {
    return (
      <div className="m-6 rounded-xl bg-red-50 p-5 text-red-700">
        {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-3 underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">InternTrack Dashboard</h1>

      <p className="mt-2 text-slate-500">
        Tasks fetched from Express backend.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="rounded-xl bg-white p-5 shadow-sm"
          >
            <h2 className="font-bold">{task.title}</h2>

            <p className="mt-2 text-sm text-slate-500">
              Status: {task.status}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Priority: {task.priority}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
