import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Users,
} from "lucide-react";

import WorkspaceNavbar from "./workspace/WorkspaceNavbar";
import WorkspaceSidebar from "./workspace/WorkspaceSidebar";
import CopilotDrawer from "./workspace/CopilotDrawer";
import { StatusToast } from "./common";
import { getMilestoneSummary } from "@/data/internshipData";
import {
  MILESTONES_UPDATED_EVENT,
  loadMilestones,
} from "@/data/cohortStorage";
import { useAuth } from "@/hooks/useAuth";
import api from "@/services/api";

const ADMIN_MENU = [
  { title: "Overview", path: "/admin", icon: LayoutDashboard, end: true },
  { title: "Students", path: "/admin/students", icon: Users },
  { title: "Task Management", path: "/admin/tasks", icon: ClipboardList },
  { title: "Reports & Analytics", path: "/admin/reports", icon: BarChart3 },
  { title: "Calendar", path: "/admin/calendar", icon: CalendarDays },
  { title: "Internship", path: "/admin/internship", icon: BriefcaseBusiness },
  { title: "Activity Monitor", path: "/admin/activity", icon: Activity },
];

const ADMIN_PAGE_META = {
  "/admin": { title: "Admin Overview", subtitle: "Workspace operations" },
  "/admin/students": { title: "Student Management", subtitle: "Cohort directory" },
  "/admin/tasks": { title: "Task Management", subtitle: "CRUD & assignment" },
  "/admin/reports": { title: "Reports & Analytics", subtitle: "Completion insights" },
  "/admin/calendar": { title: "Calendar Management", subtitle: "Schedule & deadlines" },
  "/admin/internship": { title: "Internship Management", subtitle: "Cohort milestones" },
  "/admin/activity": { title: "Activity Monitoring", subtitle: "Workspace audit" },
};

export default function AdminLayout() {
  const { user, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [milestones, setMilestones] = useState(() => loadMilestones());

  useEffect(() => {
    const syncMilestones = () => setMilestones(loadMilestones());
    window.addEventListener(MILESTONES_UPDATED_EVENT, syncMilestones);
    window.addEventListener("storage", syncMilestones);
    return () => {
      window.removeEventListener(MILESTONES_UPDATED_EVENT, syncMilestones);
      window.removeEventListener("storage", syncMilestones);
    };
  }, []);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [tasksRes, usersRes] = await Promise.all([
        api.get("/api/tasks"),
        api.get("/api/users"),
      ]);
      setTasks(tasksRes.data.tasks || []);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load admin workspace data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "InternTrack | Admin Console";
    let cancelled = false;

    Promise.all([api.get("/api/tasks"), api.get("/api/users")])
      .then(([tasksRes, usersRes]) => {
        if (!cancelled) {
          setTasks(tasksRes.data.tasks || []);
          setUsers(usersRes.data.users || []);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load admin workspace data."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function addTask(formData) {
    try {
      setError("");
      await api.post("/api/tasks", formData);
      await fetchAdminData();
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create task.");
      return false;
    }
  }

  async function updateTask(taskId, payload) {
    try {
      setError("");
      const response = await api.put(`/api/tasks/${taskId}`, payload);
      const updated = response.data.task;
      if (updated) {
        setTasks((current) =>
          current.map((task) =>
            (task._id || task.id) === taskId ? updated : task
          )
        );
      } else {
        await fetchAdminData();
      }
      return { ok: true, task: updated };
    } catch (err) {
      const msg = err.response?.data?.message || "Unable to update task.";
      setError(msg);
      return { ok: false, message: msg };
    }
  }

  async function deleteTask(taskId) {
    try {
      setError("");
      await api.delete(`/api/tasks/${taskId}`);
      setTasks((current) =>
        current.filter((task) => (task._id || task.id) !== taskId)
      );
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete task.");
      return false;
    }
  }

  async function createUser(payload) {
    const response = await api.post("/api/users", payload);
    await fetchAdminData();
    return response.data.user;
  }

  async function updateUser(userId, payload) {
    const response = await api.put(`/api/users/${userId}`, payload);
    const updated = response.data.user;
    if (updated) {
      setUsers((current) =>
        current.map((u) => (u._id === userId ? updated : u))
      );
    } else {
      await fetchAdminData();
    }
    return updated;
  }

  async function deleteUser(userId) {
    await api.delete(`/api/users/${userId}`);
    setUsers((current) => current.filter((u) => u._id !== userId));
    await fetchAdminData();
  }

  const roadmapSummary = getMilestoneSummary(milestones);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <WorkspaceSidebar
        variant="admin"
        menuItems={ADMIN_MENU}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={logout}
        roadmapSummary={roadmapSummary}
        roadmapPath="/admin/internship"
      />

      <div className="flex min-h-screen flex-col lg:pl-68">
        <WorkspaceNavbar
          variant="admin"
          pageMetaMap={ADMIN_PAGE_META}
          tasksRoute="/admin/tasks"
          onMenu={() => setSidebarOpen(true)}
          searchTerm={searchTerm}
          onSearch={setSearchTerm}
          tasks={tasks}
          loading={loading}
          onOpenCopilot={() => setCopilotOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1520px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {error && (
            <StatusToast
              tone="error"
              message={error}
              onDismiss={() => setError("")}
              action={
                <button
                  type="button"
                  onClick={fetchAdminData}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                >
                  Retry
                </button>
              }
              className="mb-6"
            />
          )}

          <Outlet
            context={{
              tasks,
              users,
              loading,
              error,
              fetchTasks: fetchAdminData,
              fetchAdminData,
              addTask,
              updateTask,
              deleteTask,
              createUser,
              updateUser,
              deleteUser,
              searchTerm,
              setSearchTerm,
              openCopilot: () => setCopilotOpen(true),
            }}
          />
        </main>
      </div>

      <CopilotDrawer open={copilotOpen} onOpenChange={setCopilotOpen} />
    </div>
  );
}
