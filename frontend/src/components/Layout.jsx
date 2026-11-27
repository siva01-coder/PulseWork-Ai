
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const startingTasks = [
  {
    id: 1,
    title: "Build responsive dashboard",
    description: "Create a responsive dashboard using React.",
    category: "Frontend",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-11-28",
  },
  {
    id: 2,
    title: "Design database schema",
    description: "Plan MongoDB collections for the project.",
    category: "Backend",
    priority: "Medium",
    status: "To Do",
    dueDate: "2026-11-30",
  },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [tasks, setTasks] = useState(startingTasks);

  useEffect(() => {
    document.title = "InternTrack | Internship Workspace";
  }, []);

  function addTask(task) {
    setTasks((current) => [
      { ...task, id: Date.now() },
      ...current,
    ]);
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:pl-64">
        <Navbar
          onMenu={() => setSidebarOpen(true)}
          searchTerm={searchTerm}
          onSearch={setSearchTerm}
        />

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet
            context={{
              tasks,
              addTask,
              searchTerm,
            }}
          />
        </main>
      </div>
    </div>
  );
}
