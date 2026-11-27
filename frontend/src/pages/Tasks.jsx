
import { useOutletContext } from "react-router-dom";
import TaskForm from "../components/TaskForm";

export default function Tasks() {
  const { tasks, addTask, searchTerm } = useOutletContext();

  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Tasks</h1>
        <p className="mt-2 text-slate-500">
          Create and manage your internship tasks.
        </p>
      </div>

      <div className="grid gap-7 xl:grid-cols-[1fr_1.2fr]">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">Create a task</h2>

          <TaskForm onTaskCreated={addTask} />
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">
            Task list ({filteredTasks.length})
          </h2>

          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-slate-100 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{task.title}</h3>

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                    {task.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  {task.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-400">
                  <span>Category: {task.category}</span>
                  <span>Priority: {task.priority}</span>
                  <span>Due: {task.dueDate}</span>
                </div>
              </div>
            ))}

            {filteredTasks.length === 0 && (
              <p className="text-sm text-slate-500">
                No tasks found. Create your first task!
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
