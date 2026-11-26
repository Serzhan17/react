import { createAsyncThunk } from "@reduxjs/toolkit";
import { getTask } from "../../services/service.js";
import { toPayload, STALE_TIME_MS } from "../common/serializeError.js";

// THUNK 2: details fetching. arg: { id, force? }
export const fetchTaskById = createAsyncThunk(
  "taskDetails/fetchById",
  async ({ id }, { rejectWithValue }) => {
    try {
      return await getTask(id);
    } catch (error) {
      return rejectWithValue(toPayload(error));
    }
  },
  {
    condition: ({ id, force = false }, { getState }) => {
      if (force) return true;
      const entry = getState().taskDetails.byId[String(id)];
      if (!entry) return true;
      if (entry.status === "loading") return false;
      if (entry.status === "failed") return true;
      return !(entry.fetchedAt && Date.now() - entry.fetchedAt < STALE_TIME_MS);
    },
  }
);
