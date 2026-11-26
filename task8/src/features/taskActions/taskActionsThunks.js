import { createAsyncThunk } from "@reduxjs/toolkit";
import { createTask, updateTask, deleteTask, resetDemoData } from "../../services/service.js";
import { toPayload } from "../common/serializeError.js";

// Prevent conflicting actions: only one mutation may run at a time.
const oneAtATime = {
  condition: (_arg, { getState }) => getState().taskActions.pending === null,
};

// THUNK 3 (business operation): "Mark complete". The id is the thunk ARGUMENT, so it is captured at
// dispatch time — the answer always updates the correct task even if the user opens another one meanwhile.
export const completeTask = createAsyncThunk(
  "taskActions/complete",
  async (id, { rejectWithValue }) => {
    try {
      return await updateTask(id, { status: "done" });
    } catch (error) {
      return rejectWithValue({ ...toPayload(error), id });
    }
  },
  oneAtATime
);

// THUNK 4: create (id === null) or edit a task. arg: { id, values }
export const saveTask = createAsyncThunk(
  "taskActions/save",
  async ({ id = null, values }, { rejectWithValue }) => {
    try {
      return id === null ? await createTask(values) : await updateTask(id, values);
    } catch (error) {
      return rejectWithValue({ ...toPayload(error), id });
    }
  },
  oneAtATime
);

// THUNK 5: remove a task.
export const removeTask = createAsyncThunk(
  "taskActions/remove",
  async (id, { rejectWithValue }) => {
    try {
      return await deleteTask(id);
    } catch (error) {
      return rejectWithValue({ ...toPayload(error), id });
    }
  },
  oneAtATime
);

// THUNK 6: reset demo data.
export const resetData = createAsyncThunk(
  "taskActions/reset",
  async (_arg, { rejectWithValue }) => {
    try {
      return await resetDemoData();
    } catch (error) {
      return rejectWithValue({ ...toPayload(error), id: null });
    }
  },
  oneAtATime
);
