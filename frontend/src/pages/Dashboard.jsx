import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Brain, Clock, Tag, TrendingUp, Archive, FileCode } from "lucide-react";
import { useCurrentProject } from "../components/ProjectSelector";
import { capsuleAPI, projectAPI } from "../services/api";
import "./Dashboard.css";

function Dashboard() {
  const currentProject = useCurrentProject();
  const [capsules, setCapsules] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentProject) {
      loadData();
    }
  }, [currentProject]);

  const loadData = async () => {
    if (!currentProject) return;

    setLoading(true);
    try {
      const [capsulesRes, statsRes] = await Promise.all([
        capsuleAPI.getByProject(currentProject.id),
        projectAPI.getStats(currentProject.id),
      ]);

      setCapsules(capsulesRes.capsules);
      setStats(statsRes.stats);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!currentProject) {
    return (
      <div className="dashboard">
        <div className="empty-state">
          <Archive size={64} />
          <h3>No Project Selected</h3>
          <p>Create or select a project to get started</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loading">
        <Brain className="spin" size={32} />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p className="subtitle">{currentProject.name}</p>
        </div>
        <div className="header-actions">
          <Link to="/store" className="btn btn-primary">
            <Brain size={18} />
            Store Decision
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div
            className="stat-icon"
            style={{ background: "rgba(99, 102, 241, 0.1)" }}
          >
            <Archive size={24} style={{ color: "var(--color-primary)" }} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Total Capsules</p>
            <p className="stat-value">{stats?.totalCapsules || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{ background: "rgba(139, 92, 246, 0.1)" }}
          >
            <Tag size={24} style={{ color: "var(--color-accent)" }} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Unique Tags</p>
            <p className="stat-value">
              {Object.keys(stats?.tagCounts || {}).length}
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{ background: "rgba(16, 185, 129, 0.1)" }}
          >
            <TrendingUp size={24} style={{ color: "var(--color-success)" }} />
          </div>
          <div className="stat-info">
            <p className="stat-label">This Month</p>
            <p className="stat-value">
              {
                capsules.filter((c) => {
                  const date = new Date(c.timestamp);
                  const now = new Date();
                  return (
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear()
                  );
                }).length
              }
            </p>
          </div>
        </div>
      </div>

      {/* Tag Cloud */}
      {stats?.tagCounts && Object.keys(stats.tagCounts).length > 0 && (
        <div className="card">
          <h2 className="card-title">Popular Tags</h2>
          <div className="tag-cloud">
            {Object.entries(stats.tagCounts)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 10)
              .map(([tag, count]) => (
                <span key={tag} className="badge badge-primary">
                  {tag} <span className="tag-count">({count})</span>
                </span>
              ))}
          </div>
        </div>
      )}

      {/* Recent Capsules */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Decisions</h2>
          <Link to="/store" className="btn btn-ghost">
            View All
          </Link>
        </div>

        {capsules.length === 0 ? (
          <div className="empty-state">
            <FileCode size={48} />
            <h3>No Decision Capsules Yet</h3>
            <p>Start by storing your first code decision</p>
            <Link
              to="/store"
              className="btn btn-primary"
              style={{ marginTop: "16px" }}
            >
              <Brain size={18} />
              Store Your First Decision
            </Link>
          </div>
        ) : (
          <div className="capsule-list">
            {capsules.slice(0, 5).map((capsule) => (
              <Link
                key={capsule.id}
                to={`/capsule/${capsule.id}`}
                className="capsule-item"
              >
                <div className="capsule-header">
                  <div className="capsule-file">
                    <FileCode size={18} />
                    <span>{capsule.fileName}</span>
                  </div>
                  <div className="capsule-meta">
                    <Clock size={14} />
                    <span>{formatDate(capsule.timestamp)}</span>
                  </div>
                </div>
                <p className="capsule-description">
                  {capsule.reasoning?.problemContext || capsule.explanation}
                </p>
                {capsule.tags && capsule.tags.length > 0 && (
                  <div className="capsule-tags">
                    {capsule.tags.slice(0, 3).map((tag, idx) => (
                      <span key={idx} className="badge">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

export default Dashboard;
