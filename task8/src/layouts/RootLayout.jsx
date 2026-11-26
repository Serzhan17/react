import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import ErrorBoundary from "../components/ErrorBoundary.jsx";
import NavBar from "../components/NavBar.jsx";
import OfflineBanner from "../components/OfflineBanner.jsx";
import UpdatePrompt from "../components/UpdatePrompt.jsx";

export default function RootLayout() {
  const location = useLocation();
  return (
    <div className="app">
      <NavBar />
      <OfflineBanner />
      <main className="page">
        {/* key: the boundary resets when the user navigates to another page */}
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<p className="placeholder" aria-busy="true">Loading page…</p>}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="footer">Task Tracker · installable PWA</footer>
      <UpdatePrompt />
    </div>
  );
}
