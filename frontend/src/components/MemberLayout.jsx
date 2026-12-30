import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import {
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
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

const MEMBER_MENU = [
  { title: "My Dashboard", path: "/", icon: LayoutDashboard, end: true },
  { title: "My Tasks", path: "/tasks", icon: ClipboardList },
  { title: "Progress Report", path: "/progress", icon: BarChart3 },
  { title: "Internship", path: "/internship", icon: BriefcaseBusiness },
  { title: "Calendar", path: "/calendar", icon: CalendarDays },
];

const MEMBER_PAGE_META = {
  "/": { title: "Member Overview", subtitle: "Personal workspace" },
  "/tasks": { title: "My Assigned Tasks", subtitle: "Progress updates" },
  "/progress": { title: "Personal Progress", subtitle: "Completion report" },
  "/internship": { title: "Internship Roadmap", subtitle: "Cohort milestones" },
  "/calendar": { title: "Calendar", subtitle: "Schedule & deadlines" },
};

export default function MemberLayout() {
  const { user, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [tasks, setTasks] = useState([]);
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

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/api/tasks");
      setTasks(response.data.tasks || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load assigned tasks."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "InternTrack | Member Workspace";
    let cancelled = false;

    api
      .get("/api/tasks")
      .then((response) => {
        if (!cancelled) {
          setTasks(response.data.tasks || []);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to load assigned tasks."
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

  /**
   * Members may update ONLY task status (`To Do` -> `In Progress` -> `Completed`).
   */
  async function updateTaskStatus(taskId, status) {
    try {
      setError("");
      const response = await api.put(`/api/tasks/${taskId}`, { status });
      const updated = response.data.task;
      if (updated) {
        setTasks((current) =>
          current.map((task) =>
            (task._id || task.id) === taskId ? updated : task
          )
        );
      } else {
        await fetchTasks();
      }
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update task status.");
      return false;
    }
  }

  const roadmapSummary = getMilestoneSummary(milestones);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <WorkspaceSidebar
        variant="member"
        menuItems={MEMBER_MENU}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={logout}
        roadmapSummary={roadmapSummary}
        roadmapPath="/internship"
      />

      <div className="flex min-h-screen flex-col lg:pl-68">
        <WorkspaceNavbar
          variant="member"
          pageMetaMap={MEMBER_PAGE_META}
          tasksRoute="/tasks"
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
                  onClick={fetchTasks}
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
              loading,
              error,
              fetchTasks,
              updateTaskStatus,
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
