import { createSlice } from "@reduxjs/toolkit";
import { checkConnection } from "./connectionThunks.js";

// SLICE 5 — connection: online / offline for the indicator, the banner and the /offline page.
const initialState = {
  online: typeof navigator === "undefined" ? true : navigator.onLine,
  checking: false,
  lastCheckedAt: null,
};

const connectionSlice = createSlice({
  name: "connection",
  initialState,
  reducers: {
    setOnline(state, action) {
      state.online = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkConnection.pending, (state) => {
        state.checking = true;
      })
      .addCase(checkConnection.fulfilled, (state, action) => {
        state.checking = false;
        state.online = action.payload;
        state.lastCheckedAt = Date.now();
      })
      .addCase(checkConnection.rejected, (state) => {
        state.checking = false;
        state.online = false;
      });
  },
});

export const { setOnline } = connectionSlice.actions;
export default connectionSlice.reducer;
