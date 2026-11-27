
import { useOutletContext } from "react-router-dom";
import {
  ClipboardList,
  CheckCircle2,
  Clock3,
  TrendingUp,
} from "lucide-react";

export default function Dashboard() {
  const { tasks } = useOutletContext();

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const stats = [
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: ClipboardList,
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle2,
    },
    {
      title: "In Progress",
      value: inProgress,
      icon: Clock3,
    },
    {
      title: "Completion Rate",
      value: tasks.length
        ? `${Math.round((completed / tasks.length) * 100)}%`
        : "0%",
      icon: TrendingUp,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm text-slate-500">
          Internship Workspace
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Dashboard
        </h1>

        <p className="mt-2 text-slate-500">
          Welcome back! Here is your internship overview.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {stat.title}
                </p>

                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      <div className="mt-7 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold">Internship Progress</h2>

        <p className="mt-2 text-sm text-slate-500">
          Keep completing your assigned tasks to reach your goals.
        </p>

        <div className="mt-5 h-3 rounded-full bg-slate-100">
          <div
            className="h-3 rounded-full bg-indigo-600 transition-all"
            style={{
              width: `${
                tasks.length
                  ? (completed / tasks.length) * 100
                  : 0
              }%`,
            }}
          />
        </div>

        <p className="mt-2 text-sm text-slate-500">
          {completed} of {tasks.length} tasks completed
        </p>
      </div>
    </div>
  );
}
