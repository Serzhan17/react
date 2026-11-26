import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { setSlowMode } from "../services/service.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useInstallPrompt } from "../hooks/useInstallPrompt.js";
import ConnectionStatus from "./ConnectionStatus.jsx";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/tasks", label: "Tasks" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/about", label: "About" },
];

const linkClass = ({ isActive }) => (isActive ? "active" : "");

export default function NavBar() {
  const [slow, setSlow] = useState(false);
  const [open, setOpen] = useState(false); // mobile menu
  const { user, loading, logout } = useAuth();
  const { canInstall, standalone, install } = useInstallPrompt();
  const [installHint, setInstallHint] = useState(false);
  const location = useLocation();

  // The browser only offers the native prompt when the app is installable; otherwise show how to install manually.
  function handleInstall() {
    if (canInstall) install();
    else setInstallHint((h) => !h);
  }

  useEffect(() => {
    setSlowMode(slow);
  }, [slow]);

  // close the mobile menu after navigation
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="navbar">
      <div className="navbar-top">
        <Link to="/" className="brand">✔ Task Tracker</Link>
        <ConnectionStatus />
        <button
          className="menu-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      <div id="main-menu" className={"nav-menu" + (open ? " open" : "")}>
        <nav className="nav-links">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          {!loading && !user && (
            <>
              <NavLink to="/login" className={linkClass}>Login</NavLink>
              <NavLink to="/signup" className={linkClass}>Signup</NavLink>
            </>
          )}
          {!loading && user && <NavLink to="/profile" className={linkClass}>Profile</NavLink>}
        </nav>

        <div className="nav-extra">
          {!loading && user && (
            <div className="user-box">
              <span className="user-email" title={user.email}>{user.email}</span>
              <button onClick={logout}>Logout</button>
            </div>
          )}
          {!standalone && <button onClick={handleInstall}>⬇ Install app</button>}
          {!standalone && installHint && !canInstall && (
            <p className="install-hint" role="status">
              Your browser did not offer the install prompt. Open the browser menu (⋮) and choose
              “Install app” / “Add to Home screen” (iPhone: Share → Add to Home Screen). Use Chrome or Edge
              on the deployed https link; the app may also be installed already.
            </p>
          )}
          <label className="switch">
            <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
            Slow network (demo)
          </label>
        </div>
      </div>
    </header>
  );
}
