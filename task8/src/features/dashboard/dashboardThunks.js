import { createAsyncThunk } from "@reduxjs/toolkit";
import { getTasks } from "../../services/service.js";
import { toPayload, STALE_TIME_MS } from "../common/serializeError.js";

// THUNK 7: the whole dataset for the dashboard statistics. arg: { force? } (optional)
export const fetchAllTasks = createAsyncThunk(
  "dashboard/fetchAll",
  async (_arg, { rejectWithValue }) => {
    try {
      return await getTasks({ limit: 1000 });
    } catch (error) {
      return rejectWithValue(toPayload(error));
    }
  },
  {
    condition: (arg, { getState }) => {
      if (arg && arg.force) return true;
      const entry = getState().dashboard;
      if (entry.status === "loading") return false;
      if (entry.status === "failed") return true;
      return !(entry.fetchedAt && Date.now() - entry.fetchedAt < STALE_TIME_MS);
    },
  }
);
