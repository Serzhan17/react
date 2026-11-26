import { createSlice } from "@reduxjs/toolkit";

// SLICE 6 — pwa: "new version available" and "install prompt available" flags.
// They are set from services/pwa.js (Service Worker events) in main.jsx.
const pwaSlice = createSlice({
  name: "pwa",
  initialState: { updateAvailable: false, canInstall: false },
  reducers: {
    setUpdateAvailable(state, action) {
      state.updateAvailable = action.payload;
    },
    setCanInstall(state, action) {
      state.canInstall = action.payload;
    },
  },
});

export const { setUpdateAvailable, setCanInstall } = pwaSlice.actions;
export const selectUpdateAvailable = (state) => state.pwa.updateAvailable;
export const selectCanInstall = (state) => state.pwa.canInstall;
export default pwaSlice.reducer;
