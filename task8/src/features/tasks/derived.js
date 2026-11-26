// Values that can be calculated from a task are NOT stored in Redux (no duplicated state);
// selectors compute them on demand.
export function withDerived(task, now = Date.now()) {
  const today = new Date(new Date(now).toISOString().slice(0, 10));
  const ageDays = Math.max(0, Math.floor((now - new Date(task.createdAt).getTime()) / 86400000));
  const daysUntilDue = task.dueDate ? Math.round((new Date(task.dueDate) - today) / 86400000) : null;
  const isOverdue = task.status !== "done" && daysUntilDue !== null && daysUntilDue < 0;
  return { ...task, ageDays, daysUntilDue, isOverdue };
}
