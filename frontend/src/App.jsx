import { Suspense, lazy } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { LoaderCircle, ShieldAlert } from "lucide-react";

import AdminLayout from "./components/AdminLayout";
import MemberLayout from "./components/MemberLayout";
import { Button } from "./components/ui/button";
import { useAuth } from "./hooks/useAuth";

const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));

// Member pages
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Tasks = lazy(() => import("./pages/Tasks"));
const MemberProgress = lazy(() => import("./pages/MemberProgress"));
const Internship = lazy(() => import("./pages/Internship"));
const Calendar = lazy(() => import("./pages/Calendar"));

// Admin pages
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminStudents = lazy(() => import("./pages/admin/AdminStudents"));
const AdminTasks = lazy(() => import("./pages/admin/AdminTasks"));
const AdminReports = lazy(() => import("./pages/admin/AdminReports"));
const AdminCalendar = lazy(() => import("./pages/admin/AdminCalendar"));
const AdminInternship = lazy(() => import("./pages/admin/AdminInternship"));
const AdminActivity = lazy(() => import("./pages/admin/AdminActivity"));

function SessionLoader({ label = "Restoring workspace session..." }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-6 text-sm font-medium text-ink-secondary">
      <span className="inline-flex items-center gap-2.5 rounded-2xl border border-hairline bg-white px-5 py-3 shadow-xs">
        <LoaderCircle className="h-4 w-4 animate-spin text-violet-brand" />
        {label}
      </span>
    </div>
  );
}

function RootGate() {
  const { user, loading, isAdmin } = useAuth();

  if (loading) return <SessionLoader />;
  if (!user) return <Landing />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <MemberLayout />;
}

function MemberRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <SessionLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <SessionLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
        <div className="w-full max-w-lg rounded-3xl border border-hairline bg-white p-8 text-center shadow-[var(--shadow-card)]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-navy-900">
            Access Denied
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-secondary">
            Admin console routes are restricted to Admin accounts.
          </p>
          <div className="mt-6">
            <Link to="/">
              <Button variant="brand">Return to Member Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

function FallbackRedirect() {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <SessionLoader />;
  if (!user) return <Navigate to="/" replace />;
  return <Navigate to={isAdmin ? "/admin" : "/"} replace />;
}

export default function App() {
  return (
    <Suspense fallback={<SessionLoader label="Loading view..." />}>
      <Routes>
        {/* Public routes */}
        <Route path="/landing" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Root gate: Landing for guests, Member Dashboard at / for Members, /admin for Admins */}
        <Route path="/" element={<RootGate />}>
          <Route index element={<Dashboard />} />
        </Route>

        {/* Member-only protected workspace routes */}
        <Route
          element={
            <MemberRoute>
              <MemberLayout />
            </MemberRoute>
          }
        >
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/progress" element={<MemberProgress />} />
          <Route path="/internship" element={<Internship />} />
          <Route path="/calendar" element={<Calendar />} />
        </Route>

        {/* Admin-only protected workspace routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="tasks" element={<AdminTasks />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="calendar" element={<AdminCalendar />} />
          <Route path="internship" element={<AdminInternship />} />
          <Route path="activity" element={<AdminActivity />} />
        </Route>

        {/* Legacy / fallback redirects */}
        <Route path="/dashboard" element={<FallbackRedirect />} />
        <Route path="/team" element={<Navigate to="/admin/students" replace />} />
        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </Suspense>
  );
}
