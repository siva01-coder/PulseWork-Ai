import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FileCheck,
  Image as ImageIcon,
  LoaderCircle,
  Save,
  UploadCloud,
  X,
} from "lucide-react";
import {
  FormField,
  SelectInput,
  StatusToast,
  TextArea,
  TextInput,
} from "@/components/common";
import { Button } from "@/components/ui/button";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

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
  category: z.string().min(1, "Please select a task category."),
  priority: z.string().min(1, "Please select task priority."),
  status: z.enum(["To Do", "In Progress", "Completed"]),
  dueDate: z.string().min(1, "Please select a due date."),
  assignedTo: z.string().optional(),
});

function formatInputDate(value) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

export default function TaskForm({
  onTaskCreated,
  onTaskUpdated,
  initialTask = null,
  students = [],
  onCancel,
}) {
  const isEditing = Boolean(initialTask);
  const [successMessage, setSuccessMessage] = useState("");
  const [apiError, setApiError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);

  const initialAssignedId =
    initialTask?.assignedTo?._id || initialTask?.assignedTo || "";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: initialTask?.title || "",
      description: initialTask?.description || "",
      category: initialTask?.category || "",
      priority: initialTask?.priority || "Medium",
      status: initialTask?.status || "To Do",
      dueDate: formatInputDate(initialTask?.dueDate),
      assignedTo: initialAssignedId,
    },
  });

  useEffect(() => {
    if (!preview) return undefined;
    return () => {
      URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function clearAttachment() {
    setSelectedFile(null);
    setPreview("");
    setFileInputKey((key) => key + 1);
  }

  function handleFileChange(event) {
    setSuccessMessage("");
    setApiError("");

    const file = event.target.files?.[0];
    if (!file) {
      clearAttachment();
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setApiError("Only JPG, PNG and WEBP images are allowed.");
      clearAttachment();
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setApiError("Image size cannot exceed 5 MB.");
      clearAttachment();
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreview(objectUrl);
  }

  async function submitTask(data) {
    setSuccessMessage("");
    setApiError("");

    try {
      if (isEditing && onTaskUpdated) {
        const taskId = initialTask._id || initialTask.id;

        if (selectedFile) {
          const formData = new FormData();
          formData.append("title", data.title);
          formData.append("description", data.description);
          formData.append("category", data.category);
          formData.append("priority", data.priority);
          formData.append("status", data.status);
          formData.append("dueDate", data.dueDate);
          if (data.assignedTo) {
            formData.append("assignedTo", data.assignedTo);
          }
          formData.append("attachment", selectedFile);

          const result = await onTaskUpdated(taskId, formData);
          if (result === false || result?.ok === false) {
            throw new Error(result?.message || "Task could not be updated.");
          }

          if (!data.assignedTo && initialAssignedId) {
            await onTaskUpdated(taskId, { assignedTo: null });
          }
        } else {
          const payload = {
            title: data.title,
            description: data.description,
            category: data.category,
            priority: data.priority,
            status: data.status,
            dueDate: data.dueDate,
            assignedTo: data.assignedTo || null,
          };

          const result = await onTaskUpdated(taskId, payload);
          if (result === false || result?.ok === false) {
            throw new Error(result?.message || "Task could not be updated.");
          }
        }

        setSuccessMessage("Task updated successfully!");
        clearAttachment();
        return;
      }

      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);
      formData.append("category", data.category);
      formData.append("priority", data.priority);
      formData.append("dueDate", data.dueDate);
      formData.append("status", data.status || "To Do");

      if (data.assignedTo) {
        formData.append("assignedTo", data.assignedTo);
      }

      if (selectedFile) {
        formData.append("attachment", selectedFile);
      }

      const result = await onTaskCreated(formData);
      if (result === false) {
        throw new Error("Task could not be created.");
      }

      setSuccessMessage("Task created successfully!");
      reset({
        title: "",
        description: "",
        category: "",
        priority: "Medium",
        status: "To Do",
        dueDate: "",
        assignedTo: "",
      });
      clearAttachment();
    } catch (error) {
      setApiError(
        error.response?.data?.message ||
          error.message ||
          (isEditing ? "Unable to update task." : "Unable to create task.")
      );
    }
  }

  const inputIdPrefix = isEditing ? "edit-task" : "create-task";

  return (
    <form onSubmit={handleSubmit(submitTask)} noValidate className="space-y-4">
      {successMessage && (
        <StatusToast
          tone="success"
          message={successMessage}
          onDismiss={() => setSuccessMessage("")}
        />
      )}

      {apiError && (
        <StatusToast
          tone="error"
          message={apiError}
          onDismiss={() => setApiError("")}
        />
      )}

      <FormField
        label="Task title"
        htmlFor={`${inputIdPrefix}-title`}
        required
        error={errors.title?.message}
      >
        <TextInput
          id={`${inputIdPrefix}-title`}
          placeholder="e.g. Build login page"
          hasError={Boolean(errors.title)}
          {...register("title")}
        />
      </FormField>

      <FormField
        label="Description"
        htmlFor={`${inputIdPrefix}-description`}
        required
        error={errors.description?.message}
      >
        <TextArea
          id={`${inputIdPrefix}-description`}
          rows={3}
          placeholder="Describe what needs to be completed..."
          hasError={Boolean(errors.description)}
          {...register("description")}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Category"
          htmlFor={`${inputIdPrefix}-category`}
          required
          error={errors.category?.message}
        >
          <SelectInput
            id={`${inputIdPrefix}-category`}
            hasError={Boolean(errors.category)}
            {...register("category")}
          >
            <option value="">Select category</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="Database">Database</option>
            <option value="Documentation">Documentation</option>
            <option value="Testing">Testing</option>
          </SelectInput>
        </FormField>

        <FormField
          label="Priority"
          htmlFor={`${inputIdPrefix}-priority`}
          required
          error={errors.priority?.message}
        >
          <SelectInput
            id={`${inputIdPrefix}-priority`}
            hasError={Boolean(errors.priority)}
            {...register("priority")}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </SelectInput>
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Due date"
          htmlFor={`${inputIdPrefix}-dueDate`}
          required
          error={errors.dueDate?.message}
        >
          <TextInput
            id={`${inputIdPrefix}-dueDate`}
            type="date"
            hasError={Boolean(errors.dueDate)}
            {...register("dueDate")}
          />
        </FormField>

        <FormField
          label="Status"
          htmlFor={`${inputIdPrefix}-status`}
          required
          error={errors.status?.message}
        >
          <SelectInput
            id={`${inputIdPrefix}-status`}
            hasError={Boolean(errors.status)}
            {...register("status")}
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </SelectInput>
        </FormField>
      </div>

      {students.length > 0 && (
        <FormField
          label="Assign to student"
          htmlFor={`${inputIdPrefix}-assignedTo`}
          hint="Optional: assign directly to an active student."
          error={errors.assignedTo?.message}
        >
          <SelectInput
            id={`${inputIdPrefix}-assignedTo`}
            hasError={Boolean(errors.assignedTo)}
            {...register("assignedTo")}
          >
            <option value="">Unassigned</option>
            {students.map((student) => (
              <option key={student._id} value={student._id}>
                {student.name} ({student.department || "Member"})
              </option>
            ))}
          </SelectInput>
        </FormField>
      )}

      {/* Attachment Upload (Cloudinary) */}
      <div>
        <label
          htmlFor={`${inputIdPrefix}-attachment`}
          className="block text-sm font-semibold text-ink"
        >
          {isEditing && initialTask?.attachment?.url
            ? "Replace task attachment (optional)"
            : "Task attachment"}
        </label>

        <label
          htmlFor={`${inputIdPrefix}-attachment`}
          className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-violet-brand/35 bg-violet-soft/45 px-4 py-5 text-center transition hover:border-violet-brand/60 hover:bg-violet-soft/80"
        >
          <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violet-brand shadow-xs">
            <UploadCloud className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-navy-900">
            Click to upload an image
          </p>
          <p className="mt-0.5 text-xs text-ink-secondary">
            JPG, PNG or WEBP · Maximum 5 MB
          </p>
        </label>

        <input
          key={fileInputKey}
          id={`${inputIdPrefix}-attachment`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="sr-only"
        />

        {selectedFile && (
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-hairline bg-canvas p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-soft text-violet-brand">
              <FileCheck className="h-4 w-4" />
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-navy-900 sm:text-sm">
                {selectedFile.name}
              </p>
              <p className="text-[11px] text-ink-secondary">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>

            <button
              type="button"
              onClick={clearAttachment}
              aria-label="Remove selected image"
              className="rounded-lg p-1.5 text-ink-secondary transition hover:bg-rose-50 hover:text-rose-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {preview && (
          <div className="mt-3 overflow-hidden rounded-xl border border-hairline bg-canvas">
            <div className="flex items-center gap-2 border-b border-hairline bg-white px-3 py-2 text-xs font-medium text-ink-secondary">
              <ImageIcon className="h-3.5 w-3.5 text-violet-brand" />
              Image preview
            </div>
            <img
              src={preview}
              alt="Selected task attachment preview"
              className="h-40 w-full object-contain p-2"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5 pt-1">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isSubmitting}
            onClick={onCancel}
            className="flex-1"
          >
            Cancel
          </Button>
        )}

        <Button
          type="submit"
          variant="brand"
          size="lg"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" />
              {isEditing ? "Saving..." : "Uploading & creating..."}
            </>
          ) : isEditing ? (
            <>
              <Save className="h-4 w-4" />
              Save changes
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4" />
              Create task
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
