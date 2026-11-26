import { createAsyncThunk } from "@reduxjs/toolkit";
import { getTasks } from "../../services/service.js";
import { toPayload, STALE_TIME_MS } from "../common/serializeError.js";
import { listKey, normalizeQuery } from "./listKey.js";

// THUNK 1: list fetching. arg: { query, force? }
export const fetchTasks = createAsyncThunk(
  "tasks/fetchList",
  async ({ query }, { rejectWithValue }) => {
    try {
      return await getTasks(normalizeQuery(query));
    } catch (error) {
      return rejectWithValue(toPayload(error));
    }
  },
  {
    // Avoid unnecessary API requests: skip when the same list is fresh or already being loaded.
    condition: ({ query, force = false }, { getState }) => {
      if (force) return true;
      const entry = getState().tasks.lists[listKey(query)];
      if (!entry) return true;
      if (entry.status === "loading") return false;
      if (entry.status === "failed") return true; // retry
      return !(entry.fetchedAt && Date.now() - entry.fetchedAt < STALE_TIME_MS);
    },
  }
);
