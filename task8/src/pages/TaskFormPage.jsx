import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { saveTask } from "../features/taskActions/taskActionsThunks.js";
import { selectActionPending } from "../features/taskActions/taskActionsSelectors.js";
import { useTaskDetails } from "../hooks/useTaskDetails.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import QueryError from "../components/QueryError.jsx";
import TaskForm from "../components/TaskForm.jsx";

// Used for both /tasks/new and /tasks/:id/edit
export default function TaskFormPage() {
  const { id } = useParams();
  const isEdit = id !== undefined;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const pending = useSelector(selectActionPending);
  const [formError, setFormError] = useState(""); // temporary UI state stays local

  const { task, loading, error, reload } = useTaskDetails(id, { enabled: isEdit });
  useDocumentTitle(isEdit ? "Edit task" : "New task");

  const saving = pending !== null && pending.type === "save";

  async function handleSubmit(values) {
    if (pending) return;
    setFormError("");
    try {
      const saved = await dispatch(saveTask({ id: isEdit ? Number(id) : null, values })).unwrap();
      navigate(`/tasks/${saved.id}`);
    } catch (err) {
      setFormError(err.message || "Could not save the task.");
    }
  }

  if (loading) return <p className="placeholder" aria-busy="true">Loading…</p>;

  if (error) {
    return error.status === 404 ? (
      <section className="panel center">
        <h1>Task not found</h1>
        <Link to="/tasks" className="btn primary">Back to all tasks</Link>
      </section>
    ) : (
      <QueryError error={error} onRetry={reload} />
    );
  }

  return (
    <section className="panel">
      <h1>{isEdit ? "Edit task" : "New task"}</h1>
      <TaskForm
        key={isEdit ? "edit-" + id : "new"}
        initial={task}
        onSubmit={handleSubmit}
        onCancel={() => navigate(isEdit ? `/tasks/${id}` : "/tasks")}
        saving={saving}
        error={formError}
      />
    </section>
  );
}
