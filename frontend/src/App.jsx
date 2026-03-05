import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import About from "./pages/About";
import GraphExplorer from "./pages/GraphExplorer";
import Home from "./pages/Home";
import Predict from "./pages/Predict";
import "./App.css";

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === "dark" ? "light" : "dark");

  return (
    <BrowserRouter>
      <Navbar theme={theme} toggleTheme={toggleTheme} />
      <Routes>
        <Route path="/"  element={<Home />} />
        <Route path="/predict"  element={<Predict />} />
        <Route path="/explorer" element={<GraphExplorer />} />
        <Route path="/about"    element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}