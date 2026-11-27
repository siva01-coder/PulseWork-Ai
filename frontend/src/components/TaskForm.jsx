
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Task title must contain at least 3 characters.")
    .max(100, "Task title cannot exceed 100 characters."),

  description: z
    .string()
    .trim()
    .min(10, "Description must contain at least 10 characters.")
    .max(500, "Description cannot exceed 500 characters."),

  category: z
    .string()
    .min(1, "Please select a task category."),

  priority: z
    .string()
    .min(1, "Please select task priority."),

  dueDate: z
    .string()
    .min(1, "Please select a due date."),
});

export default function TaskForm({ onTaskCreated }) {
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      priority: "",
      dueDate: "",
    },
  });

  function submitTask(data) {
    setSuccessMessage("");

    onTaskCreated({
      ...data,
      status: "To Do",
    });

    setSuccessMessage(
      "Task created successfully! Your task has been added."
    );

    reset();
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const errorClass = "mt-1 text-sm text-red-600";

  return (
    <form
      onSubmit={handleSubmit(submitTask)}
      noValidate
      className="space-y-5"
    >
      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {successMessage}
        </div>
      )}

      <div>
        <label className="text-sm font-semibold text-slate-700">
          Task title *
        </label>

        <input
          {...register("title")}
          placeholder="e.g. Build login page"
          className={inputClass}
          aria-invalid={!!errors.title}
        />

        {errors.title && (
          <p className={errorClass}>{errors.title.message}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          Description *
        </label>

        <textarea
          {...register("description")}
          rows={4}
          placeholder="Describe what needs to be completed..."
          className={inputClass}
          aria-invalid={!!errors.description}
        />

        {errors.description && (
          <p className={errorClass}>
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            Category *
          </label>

          <select
            {...register("category")}
            className={inputClass}
            aria-invalid={!!errors.category}
          >
            <option value="">Select category</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="Database">Database</option>
            <option value="Documentation">Documentation</option>
            <option value="Testing">Testing</option>
          </select>

          {errors.category && (
            <p className={errorClass}>
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">
            Priority *
          </label>

          <select
            {...register("priority")}
            className={inputClass}
            aria-invalid={!!errors.priority}
          >
            <option value="">Select priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          {errors.priority && (
            <p className={errorClass}>
              {errors.priority.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-slate-700">
          Due date *
        </label>

        <input
          type="date"
          {...register("dueDate")}
          className={inputClass}
          aria-invalid={!!errors.dueDate}
        />

        {errors.dueDate && (
          <p className={errorClass}>
            {errors.dueDate.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? "Creating task..." : "Create task"}
      </button>
    </form>
  );
}
