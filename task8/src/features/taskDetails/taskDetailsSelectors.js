import { createSelector } from "@reduxjs/toolkit";
import { selectTaskEntities } from "../tasks/tasksSelectors.js";
import { withDerived } from "../tasks/derived.js";

// Plain selector: loading state of one details request.
export const selectDetailsEntry = (state, id) => state.taskDetails.byId[String(id)];

// MEMOIZED selector: the task with calculated fields (age, days until due, overdue flag).
export const selectTaskDetails = createSelector(
  [(state, id) => selectTaskEntities(state)[id]],
  (task) => (task ? withDerived(task) : null)
);
