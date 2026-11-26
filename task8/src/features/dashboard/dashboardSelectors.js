import { createSelector } from "@reduxjs/toolkit";
import { selectTaskEntities } from "../tasks/tasksSelectors.js";
import { computeStats } from "./dashboardStats.js";

const NONE = [];

export const selectDashboardEntry = (state) => state.dashboard;

// MEMOIZED selector: the tasks shown by the dashboard (ids joined with entities).
export const selectDashboardTasks = createSelector(
  [selectTaskEntities, (state) => state.dashboard.ids],
  (entities, ids) => (ids ? ids.map((id) => entities[id]).filter(Boolean) : null)
);

// MEMOIZED selector: assignee options for the filter.
export const selectDashboardAssignees = createSelector([selectDashboardTasks], (tasks) =>
  tasks ? [...new Set(tasks.map((t) => t.assignee))].sort() : NONE
);

// MEMOIZED selector with an argument: all statistics, recalculated only when the tasks or the assignee change.
export const selectDashboardStats = createSelector(
  [selectDashboardTasks, (state, assignee) => assignee],
  (tasks, assignee) => (tasks ? computeStats(tasks, assignee) : null)
);
