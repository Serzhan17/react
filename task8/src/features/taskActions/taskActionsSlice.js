import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import { completeTask, saveTask, removeTask, resetData } from "./taskActionsThunks.js";

// SLICE 3 — taskActions: the state of the running mutation.
//   pending: null | { type: "complete" | "save" | "remove" | "reset", id }
//   error:   null | { id, message, ... }
const initialState = { pending: null, error: null };

const taskActionsSlice = createSlice({
  name: "taskActions",
  initialState,
  reducers: {
    clearActionError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(completeTask.pending, (state, action) => {
        state.pending = { type: "complete", id: action.meta.arg };
        state.error = null;
      })
      .addCase(saveTask.pending, (state, action) => {
        state.pending = { type: "save", id: action.meta.arg.id ?? null };
        state.error = null;
      })
      .addCase(removeTask.pending, (state, action) => {
        state.pending = { type: "remove", id: action.meta.arg };
        state.error = null;
      })
      .addCase(resetData.pending, (state) => {
        state.pending = { type: "reset", id: null };
        state.error = null;
      })
      .addMatcher(isAnyOf(completeTask.fulfilled, saveTask.fulfilled, removeTask.fulfilled, resetData.fulfilled), (state) => {
        state.pending = null;
      })
      .addMatcher(isAnyOf(completeTask.rejected, saveTask.rejected, removeTask.rejected, resetData.rejected), (state, action) => {
        state.pending = null;
        state.error = action.payload || { id: null, message: action.error.message || "Action failed" };
      });
  },
});

export const { clearActionError } = taskActionsSlice.actions;
export default taskActionsSlice.reducer;
