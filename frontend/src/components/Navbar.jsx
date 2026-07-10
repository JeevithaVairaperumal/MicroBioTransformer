import { Link, useLocation } from "react-router-dom";

export default function Navbar({ theme, toggleTheme }) {
  const { pathname } = useLocation();
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <div className="navbar-logo-icon">🧬</div>
        <p>MicroBio</p><br></br><p>Transform</p>
      </Link>
      <div className="navbar-right">
        {[["Home","/"],["Graph Explorer","/explorer"],["About","/about"]].map(([label,path]) => (
          <Link key={path} to={path} className={`navbar-link ${pathname===path?"active":""}`}>{label}</Link>
        ))}
        <Link to="/predict" className="navbar-cta">Predict →</Link>
        <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </div>
    </nav>
  );
}