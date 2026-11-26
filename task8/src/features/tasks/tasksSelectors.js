import { createSelector } from "@reduxjs/toolkit";
import { tasksAdapter } from "./tasksSlice.js";

// Reusable selectors (adapter): all tasks, entities map, one task by id.
export const {
  selectAll: selectAllTasks,
  selectEntities: selectTaskEntities,
  selectById: selectTaskById,
} = tasksAdapter.getSelectors((state) => state.tasks);

// Plain selector: the cache entry (status / error / ids ...) of one list query.
export const selectListEntry = (state, key) => state.tasks.lists[key];

// MEMOIZED selector: the rows of a list = ids of the entry joined with the entities.
// Recomputed only when the entities or this entry change.
export const selectListView = createSelector([selectTaskEntities, selectListEntry], (entities, entry) => {
  if (!entry || !entry.ids) return null;
  return {
    items: entry.ids.map((id) => entities[id]).filter(Boolean),
    total: entry.total,
    page: entry.page,
    totalPages: entry.totalPages,
    assignees: entry.assignees,
    fromCache: entry.fromCache,
  };
});
