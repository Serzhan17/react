import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import App from "./App.jsx";
import { store } from "./store/index.js";
import { AuthProvider } from "./context/AuthContext.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { startConnectionMonitor } from "./features/connection/connectionMonitor.js";
import { setUpdateAvailable, setCanInstall } from "./features/pwa/pwaSlice.js";
import {
  registerServiceWorker,
  reloadOnChunkError,
  subscribeToUpdate,
  subscribeToInstall,
} from "./services/pwa.js";
import "./styles/main.css";

createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <Provider store={store}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </Provider>
  </ErrorBoundary>
);

// Service Worker / PWA events -> Redux
subscribeToUpdate((available) => store.dispatch(setUpdateAvailable(available)));
subscribeToInstall((can) => store.dispatch(setCanInstall(can)));
startConnectionMonitor(store);
reloadOnChunkError();
registerServiceWorker();
