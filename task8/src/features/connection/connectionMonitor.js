import { setOnline } from "./connectionSlice.js";
import { checkConnection } from "./connectionThunks.js";

// Browser events give the first hint, a real request confirms it; while offline we keep probing
// so the app recovers by itself when the connection returns. Started once from main.jsx.
export function startConnectionMonitor(store) {
  const verify = () => store.dispatch(checkConnection());
  window.addEventListener("online", verify);
  window.addEventListener("offline", () => store.dispatch(setOnline(false)));
  setInterval(() => {
    if (!store.getState().connection.online) verify();
  }, 5000);
}
