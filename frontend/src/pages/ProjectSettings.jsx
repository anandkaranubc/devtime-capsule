import React, { useState, useEffect } from "react";
import { Settings, Trash2, Info } from "lucide-react";
import { useCurrentProject } from "../components/ProjectSelector";
import { projectAPI } from "../services/api";
import { useNavigate } from "react-router-dom";
import "./ProjectSettings.css";

function ProjectSettings() {
  const currentProject = useCurrentProject();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentProject) {
      loadStats();
    }
  }, [currentProject]);

  const loadStats = async () => {
    if (!currentProject) return;

    try {
      const response = await projectAPI.getStats(currentProject.id);
      setStats(response.stats);
    } catch (error) {
      console.error("Failed to load stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!currentProject) return;

    const confirmed = confirm(
      `Are you sure you want to delete "${
        currentProject.name
      }"?\n\nThis will delete all ${
        stats?.totalCapsules || 0
      } decision capsules. This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await projectAPI.delete(currentProject.id);
      localStorage.removeItem("currentProjectId");
      window.location.href = "/";
    } catch (error) {
      console.error("Failed to delete project:", error);
      alert("Failed to delete project");
    }
  };

  if (!currentProject) {
    return (
      <div className="project-settings">
        <div className="empty-state">
          <Settings size={64} />
          <h3>No Project Selected</h3>
          <p>Select a project to view its settings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="project-settings fade-in">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <Settings size={32} />
          </div>
          <div>
            <h1>Project Settings</h1>
            <p className="subtitle">{currentProject.name}</p>
          </div>
        </div>
      </div>

      <div className="settings-content">
        <section className="settings-section">
          <h2>Project Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <label>Project Name</label>
              <p>{currentProject.name}</p>
            </div>
            <div className="info-item">
              <label>Created</label>
              <p>{new Date(currentProject.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="info-item">
              <label>Last Updated</label>
              <p>{new Date(currentProject.updatedAt).toLocaleDateString()}</p>
            </div>
            <div className="info-item">
              <label>Total Capsules</label>
              <p>{stats?.totalCapsules || 0}</p>
            </div>
          </div>
          {currentProject.description && (
            <div className="info-item full-width">
              <label>Description</label>
              <p>{currentProject.description}</p>
            </div>
          )}
        </section>

        <section className="settings-section">
          <h2>About DevTime Capsule</h2>
          <div className="about-card">
            <div className="about-item">
              <Info size={20} />
              <div>
                <h3>What is DevTime Capsule?</h3>
                <p>
                  DevTime Capsule is an AI-powered system that captures and
                  preserves the reasoning, tradeoffs, and intent behind your
                  code decisions. It uses Backboard.io's stateful AI and RAG
                  capabilities to help future developers (including future-you)
                  understand
                  <strong> why</strong> code was written a certain way, not just{" "}
                  <strong>what</strong> it does.
                </p>
              </div>
            </div>

            <div className="about-item">
              <Info size={20} />
              <div>
                <h3>Powered by Backboard.io</h3>
                <p>
                  This project leverages Backboard.io's memory orchestration,
                  model routing, and RAG capabilities to provide intelligent,
                  contextual answers about your code decisions.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="settings-section danger-zone">
          <h2>Danger Zone</h2>
          <div className="danger-card">
            <div>
              <h3>Delete Project</h3>
              <p>
                Once you delete a project, there is no going back. This will
                permanently delete all {stats?.totalCapsules || 0} decision
                capsules in this project.
              </p>
            </div>
            <button className="btn btn-danger" onClick={handleDeleteProject}>
              <Trash2 size={18} />
              Delete Project
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ProjectSettings;
