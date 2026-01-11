import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Brain, Archive, HelpCircle, Settings, Menu, X } from "lucide-react";
import ProjectSelector from "./ProjectSelector";
import "./Layout.css";

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: "/", icon: Archive, label: "Dashboard" },
    { path: "/store", icon: Brain, label: "Store Decision" },
    { path: "/query", icon: HelpCircle, label: "Query Code" },
    { path: "/settings", icon: Settings, label: "Settings" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside
        className={`sidebar ${sidebarOpen ? "open" : "closed"} ${
          mobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <div className="sidebar-header">
          <div className="logo">
            <Brain className="logo-icon" />
            {sidebarOpen && <span className="logo-text">DevTime Capsule</span>}
          </div>
          <button
            className="sidebar-toggle desktop-only"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {sidebarOpen && (
          <div className="sidebar-content">
            <ProjectSelector />

            <nav className="nav">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-item ${isActive(item.path) ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        )}

        <div className="sidebar-footer">
          {sidebarOpen && (
            <div className="footer-info">
              <p className="footer-tagline">Code That Remembers Why</p>
              <p className="footer-powered">Powered by Backboard.io</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <div className="mobile-header">
          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <Menu size={24} />
          </button>
          <div className="mobile-logo">
            <Brain size={24} />
            <span>DevTime Capsule</span>
          </div>
        </div>

        <div className="content-wrapper">{children}</div>
      </main>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}

export default Layout;
