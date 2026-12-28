import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "./GlobalNavigation.css";

export default function GlobalNavigation() {
  const { user, isAuthenticated, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  if (!isAuthenticated || /^\/(login|register|verify|apply|player-response)(\/|$)/.test(pathname)) return null;
  return <header className="aqx-nav">
    <NavLink to="/" className="aqx-brand" aria-label="AthletiQ command center"><span className="aqx-logo">AQ</span><span>Athleti<span>Q</span><small>ORGANIZER</small></span></NavLink>
    <nav aria-label="Primary navigation">
      <NavLink to="/" end>Overview</NavLink><NavLink to="/events" className={({isActive}) => isActive && pathname !== "/events/create" ? "active" : ""}>Events</NavLink><NavLink to="/events/create">Create event</NavLink><NavLink to="/profile">Profile</NavLink>
      <a href="/demo/" target="_blank" rel="noreferrer">Live demo ↗</a>
    </nav>
    <div className="aqx-nav-right"><span className="aqx-user" title={user?.email || "Organizer"}>{(user?.firstName || user?.email || "O").slice(0,1).toUpperCase()}</span><button type="button" onClick={async () => { try { await logout(); } finally { navigate("/login", {replace:true}); } }}>Sign out</button></div>
  </header>;
}
