import { createAsyncThunk } from "@reduxjs/toolkit";
import { checkConnection as probe } from "../../services/connectivity.js";

// THUNK 8: a real connectivity check (request to the server), not just navigator.onLine.
export const checkConnection = createAsyncThunk("connection/check", async () => probe());
