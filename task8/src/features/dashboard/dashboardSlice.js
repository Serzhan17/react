import { createSlice } from "@reduxjs/toolkit";
import { fetchAllTasks } from "./dashboardThunks.js";
import { completeTask, saveTask, removeTask, resetData } from "../taskActions/taskActionsThunks.js";

// SLICE 4 — dashboard: which tasks the dashboard shows (ids) + request state. Statistics are selectors.
const initialState = {
  ids: null, // null = never loaded
  fromCache: false,
  fetchedAt: 0,
  status: "idle",
  error: null,
  requestId: null,
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllTasks.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchAllTasks.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return; // stale response
        state.ids = action.payload.items.map((task) => task.id);
        state.fromCache = action.payload.fromCache;
        state.fetchedAt = Date.now();
        state.status = "succeeded";
      })
      .addCase(fetchAllTasks.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = "failed";
        state.error = action.payload || { message: action.error.message || "Request failed", status: null, offline: false };
      })
      // mutations make the statistics outdated -> they are requested again on the next visit
      .addCase(saveTask.fulfilled, (state) => {
        state.fetchedAt = 0;
      })
      .addCase(completeTask.fulfilled, (state) => {
        state.fetchedAt = 0;
      })
      .addCase(removeTask.fulfilled, (state, action) => {
        if (state.ids) state.ids = state.ids.filter((id) => id !== action.payload.id);
        state.fetchedAt = 0;
      })
      .addCase(resetData.fulfilled, () => initialState);
  },
});

export default dashboardSlice.reducer;
