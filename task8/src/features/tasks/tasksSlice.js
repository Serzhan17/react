import { createSlice, createEntityAdapter } from "@reduxjs/toolkit";
import { fetchTasks } from "./tasksThunks.js";
import { listKey } from "./listKey.js";
import { fetchTaskById } from "../taskDetails/taskDetailsThunks.js";
import { completeTask, saveTask, removeTask, resetData } from "../taskActions/taskActionsThunks.js";
import { fetchAllTasks } from "../dashboard/dashboardThunks.js";

// SLICE 1 — tasks.
//  * entities: every task exists exactly ONCE (normalized). Lists, details and the dashboard refer to ids.
//  * lists:    one entry per query key { ids, total, page, totalPages, fromCache, fetchedAt, status, error, requestId }
export const tasksAdapter = createEntityAdapter();

const initialState = tasksAdapter.getInitialState({ lists: {} });

const emptyEntry = () => ({
  ids: null,
  total: 0,
  page: 1,
  totalPages: 1,
  assignees: [],
  fromCache: false,
  fetchedAt: 0,
  status: "idle",
  error: null,
  requestId: null,
});

// "Refresh affected data": fetchedAt = 0 makes every cached list stale, so it is requested again.
function markListsStale(state) {
  Object.values(state.lists).forEach((entry) => {
    entry.fetchedAt = 0;
  });
}

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ---- list: pending / fulfilled / rejected ----
      .addCase(fetchTasks.pending, (state, action) => {
        const key = listKey(action.meta.arg.query);
        const entry = state.lists[key] || (state.lists[key] = emptyEntry());
        entry.status = "loading";
        entry.error = null;
        entry.requestId = action.meta.requestId; // only THIS request may finish the entry
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        const entry = state.lists[listKey(action.meta.arg.query)];
        if (!entry || entry.requestId !== action.meta.requestId) return; // stale / superseded response
        const { items, total, page, totalPages, assignees, fromCache } = action.payload;
        tasksAdapter.upsertMany(state, items);
        Object.assign(entry, {
          ids: items.map((task) => task.id),
          total,
          page,
          totalPages,
          assignees,
          fromCache,
          fetchedAt: Date.now(),
          status: "succeeded",
          error: null,
        });
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        const entry = state.lists[listKey(action.meta.arg.query)];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = "failed";
        entry.error = action.payload || { message: action.error.message || "Request failed", status: null, offline: false };
      })

      // ---- other thunks that bring tasks into the store ----
      .addCase(fetchAllTasks.fulfilled, (state, action) => {
        tasksAdapter.upsertMany(state, action.payload.items);
      })
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        const { fromCache, ...task } = action.payload; // eslint-disable-line no-unused-vars
        tasksAdapter.upsertOne(state, task);
      })

      // ---- mutations: update the entity, then refresh everything that may be affected ----
      .addCase(saveTask.fulfilled, (state, action) => {
        tasksAdapter.upsertOne(state, action.payload);
        markListsStale(state);
      })
      .addCase(completeTask.fulfilled, (state, action) => {
        tasksAdapter.upsertOne(state, action.payload);
        markListsStale(state);
      })
      .addCase(removeTask.fulfilled, (state, action) => {
        const { id } = action.payload;
        tasksAdapter.removeOne(state, id);
        Object.values(state.lists).forEach((entry) => {
          if (entry.ids && entry.ids.includes(id)) {
            entry.ids = entry.ids.filter((x) => x !== id);
            entry.total = Math.max(0, entry.total - 1);
          }
          entry.fetchedAt = 0;
        });
      })
      .addCase(resetData.fulfilled, (state) => {
        tasksAdapter.removeAll(state);
        state.lists = {};
      });
  },
});

export default tasksSlice.reducer;
