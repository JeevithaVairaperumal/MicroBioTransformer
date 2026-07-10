// src/components/Sidebar.jsx
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { icon: "⌂",  label: "Home",           path: "/" },
  { icon: "🔬", label: "Predict",         path: "/predict" },
  { icon: "◈",  label: "Graph Explorer",  path: "/explorer" },
  { icon: "ℹ",  label: "About",           path: "/about" },
];

export default function Sidebar({ theme, toggleTheme }) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const initial = user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&family=DM+Mono:wght@400;500&display=swap');

        .sidebar {
          width: 220px;
          min-height: 100vh;
          background: #0c1a2e;
          display: flex;
          flex-direction: column;
          padding: 24px 16px;
          position: fixed;
          left: 0; top: 0; bottom: 0;
          z-index: 100;
          border-right: 1px solid #1e3a5f22;
        }
        .sidebar-logo {
          display: flex; align-items: center; gap: 10px;
          text-decoration: none; margin-bottom: 36px; padding: 0 6px;
        }
        .sidebar-logo-icon {
          width: 34px; height: 34px; border-radius: 9px;
          background: linear-gradient(135deg, #0ea5e9, #06b6d4);
          display: flex; align-items: center; justify-content: center;
          font-size: 16px; flex-shrink: 0;
        }
        .sidebar-logo-text {
          font-family: 'Syne', sans-serif;
          font-size: 15px; font-weight: 800;
          color: #f1f5f9; letter-spacing: -0.02em;
          line-height: 1.2;
        }
        .sidebar-logo-text span { color: #0ea5e9; }

        .sidebar-section-label {
          font-size: 10px; font-family: 'DM Mono', monospace;
          color: #334155; text-transform: uppercase;
          letter-spacing: 0.12em; padding: 0 10px;
          margin-bottom: 6px; margin-top: 8px;
        }
        .sidebar-link {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px; border-radius: 9px;
          text-decoration: none; color: #64748b;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px; font-weight: 500;
          transition: all 0.18s; margin-bottom: 2px;
          cursor: pointer; border: none; background: none;
          width: 100%; text-align: left;
        }
        .sidebar-link:hover { background: #1e3a5f; color: #e2e8f0; }
        .sidebar-link.active {
          background: linear-gradient(135deg, #0ea5e922, #06b6d411);
          color: #38bdf8;
          border: 1px solid #0ea5e933;
        }
        .sidebar-link .nav-icon {
          width: 28px; height: 28px; border-radius: 7px;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; background: #0ea5e911; flex-shrink: 0;
        }
        .sidebar-link.active .nav-icon { background: #0ea5e922; }

        .sidebar-divider {
          height: 1px; background: #1e3a5f;
          margin: 16px 0;
        }

        .sidebar-user {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px; border-radius: 9px;
          background: #1e3a5f22;
          border: 1px solid #1e3a5f44;
          margin-bottom: 8px;
        }
        .user-avatar {
          width: 32px; height: 32px; border-radius: 50%;
          background: linear-gradient(135deg, #0ea5e9, #06b6d4);
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700; color: #fff;
          flex-shrink: 0; overflow: hidden;
        }
        .user-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .user-name {
          font-size: 13px; font-weight: 600; color: #e2e8f0;
          font-family: 'DM Sans', sans-serif;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .user-email {
          font-size: 11px; color: #475569;
          font-family: 'DM Mono', monospace;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }

        .theme-toggle-btn {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 12px; border-radius: 9px;
          background: none; border: none; cursor: pointer;
          color: #475569; font-family: 'DM Sans', sans-serif;
          font-size: 13px; font-weight: 500; width: 100%;
          transition: all 0.18s;
        }
        .theme-toggle-btn:hover { background: #1e3a5f; color: #94a3b8; }
      `}</style>

      <aside className="sidebar">
        {/* Logo */}
        <Link to="/" className="sidebar-logo">
          <div className="sidebar-logo-icon">🧬</div>
          <div className="sidebar-logo-text">
            MicroBio<br></br><span>Transform</span>
          </div>
        </Link>

        {/* Nav */}
        <div className="sidebar-section-label">Navigation</div>
        {NAV.map(item => (
          <Link key={item.path} to={item.path}
            className={`sidebar-link ${pathname === item.path ? "active" : ""}`}>
            <div className="nav-icon">{item.icon}</div>
            {item.label}
          </Link>
        ))}

        <div style={{ flex: 1 }} />

        <div className="sidebar-divider" />

        {/* Theme toggle */}
        <button className="theme-toggle-btn" onClick={toggleTheme}>
          <div className="nav-icon" style={{ background:"#1e3a5f" }}>
            {theme === "dark" ? "☀️" : "🌙"}
          </div>
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>

        {/* User */}
        {user ? (
          <>
            <div className="sidebar-user" style={{ marginTop: 8 }}>
              <div className="user-avatar">
                {user.photoURL
                  ? <img src={user.photoURL} alt="avatar" />
                  : initial
                }
              </div>
              <div style={{ overflow:"hidden", flex:1 }}>
                <div className="user-name">{user.displayName || "User"}</div>
                <div className="user-email">{user.email}</div>
              </div>
            </div>
            <button className="sidebar-link" onClick={handleLogout} style={{ color:"#ef4444", marginBottom:0 }}>
              <div className="nav-icon" style={{ background:"#ef444411" }}>⇥</div>
              Sign Out
            </button>
          </>
        ) : (
          <Link to="/login" className="sidebar-link" style={{ color:"#0ea5e9", marginTop:8 }}>
            <div className="nav-icon" style={{ background:"#0ea5e911" }}>⇥</div>
            Sign In
          </Link>
        )}
      </aside>
    </>
  );
}