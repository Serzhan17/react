import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { completeTask, removeTask } from "../features/taskActions/taskActionsThunks.js";
import { selectActionPending, selectActionError } from "../features/taskActions/taskActionsSelectors.js";
import { useTaskDetails } from "../hooks/useTaskDetails.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import QueryError from "../components/QueryError.jsx";
import CachedDataNotice from "../components/CachedDataNotice.jsx";
import { StatusBadge, PriorityBadge } from "../components/Badge.jsx";

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Redux: details of the task from the URL. Responses are stored per id, so quickly switching
  // between tasks can never show the details of another task.
  const { task, loading, error, fromCache, reload } = useTaskDetails(id);
  const pending = useSelector(selectActionPending); // { type, id } while a mutation runs
  const actionError = useSelector(selectActionError);

  useDocumentTitle(task ? task.title : "Task");

  function goBack() {
    // location.key === "default" means the page was opened directly (no history inside the app)
    if (location.key === "default") navigate("/tasks");
    else navigate(-1);
  }

  function handleComplete() {
    if (pending || !task) return; // prevent conflicting actions
    dispatch(completeTask(task.id)); // the id is captured as the thunk argument right now
  }

  async function handleRemove() {
    if (pending || !task) return;
    if (!window.confirm("Remove this task?")) return;
    try {
      await dispatch(removeTask(task.id)).unwrap();
      navigate("/tasks", { replace: true });
    } catch {
      /* the error is in the store (taskActions.error) and is shown below */
    }
  }

  const nav = (
    <div className="actions top-links">
      <button onClick={goBack}>← Back</button>
      <Link to="/tasks" className="btn">All tasks</Link>
    </div>
  );

  if (loading) {
    return (
      <section>
        {nav}
        <p className="placeholder" aria-busy="true">Loading task…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section>
        {nav}
        {error.status === 404 ? (
          <div className="panel center">
            <h1>Task not found</h1>
            <p>There is no task with ID “{id}”. It may have been removed.</p>
            <Link to="/tasks" className="btn primary">Back to all tasks</Link>
          </div>
        ) : (
          <QueryError error={error} onRetry={reload} />
        )}
      </section>
    );
  }

  const busy = pending !== null;
  const isDone = task.status === "done";
  const myAction = pending && pending.id === task.id ? pending.type : null;
  const dueHint =
    task.daysUntilDue === null
      ? ""
      : task.isOverdue
      ? ` (overdue by ${Math.abs(task.daysUntilDue)} d)`
      : isDone
      ? ""
      : task.daysUntilDue === 0
      ? " (due today)"
      : ` (in ${task.daysUntilDue} d)`;

  return (
    <section>
      {nav}
      <article className="panel">
        {fromCache && <CachedDataNotice onRefresh={reload} />}
        <h1>{task.title}</h1>
        <div className="row-meta">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>
        <p className="description">{task.description || "No description."}</p>
        <dl className="fields">
          <dt>Assignee</dt>
          <dd>{task.assignee}</dd>
          <dt>Due date</dt>
          <dd className={task.isOverdue ? "overdue" : ""}>{task.dueDate ? task.dueDate + dueHint : "—"}</dd>
          <dt>Estimate</dt>
          <dd>{task.estimateHours} h</dd>
          <dt>Tags</dt>
          <dd>{task.tags.length ? task.tags.map((t) => "#" + t).join(" ") : "—"}</dd>
          <dt>Created</dt>
          <dd>{new Date(task.createdAt).toLocaleDateString()} ({task.ageDays} days ago)</dd>
          <dt>Status</dt>
          <dd>{task.status.replace("_", " ")}</dd>
          <dt>Priority</dt>
          <dd>{task.priority}</dd>
          <dt>ID</dt>
          <dd>#{task.id}</dd>
        </dl>
        {actionError && actionError.id === task.id && (
          <p className="error" role="alert">{actionError.message}</p>
        )}
        <div className="actions">
          <button className="primary" onClick={handleComplete} disabled={busy || isDone}>
            {myAction === "complete" ? "Completing…" : isDone ? "Completed" : "Mark complete"}
          </button>
          <Link to={`/tasks/${task.id}/edit`} className={"btn" + (busy ? " disabled" : "")} aria-disabled={busy}>
            Edit
          </Link>
          <button className="danger" onClick={handleRemove} disabled={busy}>
            {myAction === "remove" ? "Removing…" : "Remove"}
          </button>
        </div>
      </article>
    </section>
  );
}
