import { configureStore } from "@reduxjs/toolkit";
import tasks from "../features/tasks/tasksSlice.js";
import taskDetails from "../features/taskDetails/taskDetailsSlice.js";
import taskActions from "../features/taskActions/taskActionsSlice.js";
import dashboard from "../features/dashboard/dashboardSlice.js";
import connection from "../features/connection/connectionSlice.js";
import pwa from "../features/pwa/pwaSlice.js";

// Authentication stays in AuthContext (Firebase); temporary UI state stays local in components.
export const store = configureStore({
  reducer: { tasks, taskDetails, taskActions, dashboard, connection, pwa },
});
