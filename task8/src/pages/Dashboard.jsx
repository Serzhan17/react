import { useState } from "react";
import { Link } from "react-router-dom";
import { useDashboard } from "../hooks/useDashboard.js";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import QueryError from "../components/QueryError.jsx";
import CachedDataNotice from "../components/CachedDataNotice.jsx";
import StatCard from "../components/StatCard.jsx";
import BarList from "../components/BarList.jsx";
import { STATUS_LABEL } from "../components/Badge.jsx";

export default function Dashboard() {
  useDocumentTitle("Dashboard");
  const [assignee, setAssignee] = useState(""); // interactive filter: affects all statistics (local UI state)

  // Redux: the statistics are a memoized selector over the stored tasks
  const { stats, assignees, fromCache, loading, updating, error, reload } = useDashboard(assignee);

  if (loading) return <p className="placeholder" aria-busy="true">Loading dashboard…</p>;
  if (error) return <QueryError error={error} onRetry={reload} />;
  if (!stats || stats.datasetSize === 0) {
    return <p className="placeholder">No data yet. <Link to="/tasks/new">Create a task</Link>.</p>;
  }

  const who = assignee ? `&assignee=${encodeURIComponent(assignee)}` : "";
  const byStatus = ["todo", "in_progress", "done"].map((s) => ({
    label: STATUS_LABEL[s],
    value: stats.byStatus[s],
    to: `/tasks?status=${s}${who}`,
  }));
  const byPriority = ["high", "medium", "low"].map((p) => ({
    label: p,
    value: stats.byPriority[p],
    to: `/tasks?priority=${p}${who}`,
  }));
  const byTag = stats.topTags.map(([tag, value]) => ({
    label: "#" + tag,
    value,
    to: `/tasks?q=${encodeURIComponent(tag)}${who}`,
  }));

  return (
    <section>
      <div className="page-head">
        <h1>Dashboard</h1>
        <div className="actions">
          <select value={assignee} onChange={(e) => setAssignee(e.target.value)} aria-label="Filter by assignee">
            <option value="">All assignees</option>
            {assignees.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
          <button onClick={reload} disabled={updating}>{updating ? "Updating…" : "↻ Reload"}</button>
        </div>
      </div>

      {fromCache && <CachedDataNotice onRefresh={reload} />}

      <div className="stats">
        <StatCard label="Total tasks" value={stats.total} to={`/tasks${assignee ? "?assignee=" + encodeURIComponent(assignee) : ""}`} />
        <StatCard label="Completion" value={stats.completion + "%"} hint={`${stats.done} of ${stats.total} done`} />
        <StatCard label="Overdue" value={stats.overdue} hint="open tasks past due date" to="/tasks?sort=dueDate&order=asc" />
        <StatCard label="Estimated hours" value={stats.totalHours + " h"} hint={`${stats.remainingHours} h remaining`} />
      </div>

      <div className="two-col">
        <BarList title="By status" rows={byStatus} />
        <BarList title="By priority" rows={byPriority} />
        <BarList title="Top tags" rows={byTag} />
        <section className="panel">
          <h2>Upcoming deadlines</h2>
          {stats.upcoming.length === 0 && <p className="placeholder">Nothing due. 🎉</p>}
          <ul className="simple-list">
            {stats.upcoming.map((t) => (
              <li key={t.id}>
                <Link to={`/tasks/${t.id}`}>{t.title}</Link>
                <span className={t.dueDate < stats.today ? "overdue" : "muted"}>{t.dueDate}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
