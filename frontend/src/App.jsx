// import { useState, useEffect } from "react";
// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import Navbar from "./components/Navbar";
// import About from "./pages/About";
// import GraphExplorer from "./pages/GraphExplorer";
// import Home from "./pages/Home";
// import Predict from "./pages/Predict";
// import "./App.css";

// export default function App() {
//   const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

//   useEffect(() => {
//     document.documentElement.setAttribute("data-theme", theme);
//     localStorage.setItem("theme", theme);
//   }, [theme]);

//   const toggleTheme = () => setTheme(t => t === "dark" ? "light" : "dark");

//   return (
//     <BrowserRouter>
//       <Navbar theme={theme} toggleTheme={toggleTheme} />
//       <Routes>
//         <Route path="/"  element={<Home />} />
//         <Route path="/predict"  element={<Predict />} />
//         <Route path="/explorer" element={<GraphExplorer />} />
//         <Route path="/about"    element={<About />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }



// src/App.jsx
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import About from "./pages/About";
import GraphExplorer from "./pages/GraphExplorer";
import Home from "./pages/Home";
import Predict from "./pages/Predict";
import Login from "./pages/Login";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";

// Pages that should NOT show the sidebar
const NO_SIDEBAR = ["/login", "/signup"];

function Layout({ theme, toggleTheme }) {
  const { pathname } = useLocation();
  const showSidebar  = !NO_SIDEBAR.includes(pathname);

  return (
    <div style={{ display:"flex", minHeight:"100vh" }}>
      {showSidebar && <Sidebar theme={theme} toggleTheme={toggleTheme} />}
      <main style={{
        flex: 1,
        marginLeft: showSidebar ? "220px" : "0",
        background: theme === "dark" ? "#0f172a" : "#f8fafc",
        minHeight: "100vh",
        transition: "margin-left 0.3s ease",
      }}>
        <Routes>
          <Route path="/"         element={<Home />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/predict"  element={
            <ProtectedRoute><Predict /></ProtectedRoute>
          } />
          <Route path="/explorer" element={
            <ProtectedRoute><GraphExplorer /></ProtectedRoute>
          } />
          <Route path="/about"    element={<About />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === "dark" ? "light" : "dark");

  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout theme={theme} toggleTheme={toggleTheme} />
      </BrowserRouter>
    </AuthProvider>
  );
}