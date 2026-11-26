// Pure function: statistics of a task list (optionally for one assignee).
export function computeStats(allTasks, assignee) {
  const tasks = allTasks.filter((t) => !assignee || t.assignee === assignee);
  const today = new Date().toISOString().slice(0, 10);
  const open = tasks.filter((t) => t.status !== "done");
  const done = tasks.length - open.length;
  const overdue = open.filter((t) => t.dueDate && t.dueDate < today).length;
  const totalHours = tasks.reduce((sum, t) => sum + t.estimateHours, 0);
  const remainingHours = open.reduce((sum, t) => sum + t.estimateHours, 0);

  const count = (field, values) =>
    Object.fromEntries(values.map((v) => [v, tasks.filter((t) => t[field] === v).length]));

  const tagCounts = {};
  tasks.forEach((t) => t.tags.forEach((tag) => (tagCounts[tag] = (tagCounts[tag] || 0) + 1)));

  return {
    datasetSize: allTasks.length,
    total: tasks.length,
    done,
    overdue,
    totalHours,
    remainingHours,
    completion: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    byStatus: count("status", ["todo", "in_progress", "done"]),
    byPriority: count("priority", ["high", "medium", "low"]),
    topTags: Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 5),
    upcoming: open
      .filter((t) => t.dueDate)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 5),
    today,
  };
}
