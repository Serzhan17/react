import { createSlice } from "@reduxjs/toolkit";
import { fetchTaskById } from "./taskDetailsThunks.js";
import { completeTask, saveTask, removeTask, resetData } from "../taskActions/taskActionsThunks.js";

// SLICE 2 — taskDetails: only the LOADING STATE of each details request.
// The task data itself lives in the tasks entities (no duplicated state).
const initialState = { byId: {} };

const taskDetailsSlice = createSlice({
  name: "taskDetails",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTaskById.pending, (state, action) => {
        const id = String(action.meta.arg.id);
        const previous = state.byId[id];
        state.byId[id] = {
          status: "loading",
          error: null,
          requestId: action.meta.requestId,
          fetchedAt: previous ? previous.fetchedAt : 0,
          fromCache: previous ? previous.fromCache : false,
        };
      })
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        const entry = state.byId[String(action.meta.arg.id)];
        if (!entry || entry.requestId !== action.meta.requestId) return; // stale response
        entry.status = "succeeded";
        entry.error = null;
        entry.fetchedAt = Date.now();
        entry.fromCache = action.payload.fromCache;
      })
      .addCase(fetchTaskById.rejected, (state, action) => {
        const entry = state.byId[String(action.meta.arg.id)];
        if (!entry || entry.requestId !== action.meta.requestId) return;
        entry.status = "failed";
        entry.error = action.payload || { message: action.error.message || "Request failed", status: null, offline: false };
      })
      // After a mutation the server answer is the freshest data; an older running request must not overwrite it.
      .addCase(saveTask.fulfilled, (state, action) => {
        state.byId[String(action.payload.id)] = {
          status: "succeeded",
          error: null,
          requestId: null,
          fetchedAt: Date.now(),
          fromCache: false,
        };
      })
      .addCase(completeTask.fulfilled, (state, action) => {
        state.byId[String(action.payload.id)] = {
          status: "succeeded",
          error: null,
          requestId: null,
          fetchedAt: Date.now(),
          fromCache: false,
        };
      })
      .addCase(removeTask.fulfilled, (state, action) => {
        delete state.byId[String(action.payload.id)];
      })
      .addCase(resetData.fulfilled, (state) => {
        state.byId = {};
      });
  },
});

export default taskDetailsSlice.reducer;
