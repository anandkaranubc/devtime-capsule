import React, { useState, useEffect } from "react";
import { ChevronDown, Plus, FolderOpen } from "lucide-react";
import { projectAPI } from "../services/api";
import "./ProjectSelector.css";

function ProjectSelector() {
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await projectAPI.getAll();
      setProjects(response.projects);

      // Set first project as current if none selected
      if (!currentProject && response.projects.length > 0) {
        const stored = localStorage.getItem("currentProjectId");
        const project =
          response.projects.find((p) => p.id === stored) ||
          response.projects[0];
        setCurrentProject(project);
        localStorage.setItem("currentProjectId", project.id);
      }
    } catch (error) {
      console.error("Failed to load projects:", error);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();

    if (!newProjectName.trim()) return;

    try {
      const response = await projectAPI.create({
        name: newProjectName,
        description: newProjectDesc,
      });

      setProjects([response.project, ...projects]);
      setCurrentProject(response.project);
      localStorage.setItem("currentProjectId", response.project.id);

      setShowCreateModal(false);
      setNewProjectName("");
      setNewProjectDesc("");
    } catch (error) {
      console.error("Failed to create project:", error);
    }
  };

  const handleSelectProject = (project) => {
    setCurrentProject(project);
    localStorage.setItem("currentProjectId", project.id);
    setShowDropdown(false);
    window.location.reload(); // Reload to update project context
  };

  return (
    <div className="project-selector">
      <button
        className="project-current"
        onClick={() => setShowDropdown(!showDropdown)}
      >
        <div className="project-info">
          <FolderOpen size={18} />
          <span className="project-name">
            {currentProject?.name || "Select Project"}
          </span>
        </div>
        <ChevronDown size={18} />
      </button>

      {showDropdown && (
        <div className="project-dropdown">
          <div className="project-list">
            {projects.map((project) => (
              <button
                key={project.id}
                className={`project-item ${
                  project.id === currentProject?.id ? "active" : ""
                }`}
                onClick={() => handleSelectProject(project)}
              >
                <FolderOpen size={16} />
                <span>{project.name}</span>
              </button>
            ))}
          </div>

          <button
            className="project-create-btn"
            onClick={() => {
              setShowDropdown(false);
              setShowCreateModal(true);
            }}
          >
            <Plus size={16} />
            <span>New Project</span>
          </button>
        </div>
      )}

      {showCreateModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowCreateModal(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Project</h2>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label className="label">Project Name</label>
                <input
                  type="text"
                  className="input"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="My Awesome Project"
                  autoFocus
                  required
                />
              </div>

              <div className="form-group">
                <label className="label">Description (optional)</label>
                <textarea
                  className="textarea"
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="What's this project about?"
                  rows={3}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectSelector;

// Export current project hook
export function useCurrentProject() {
  const [currentProject, setCurrentProject] = useState(null);

  useEffect(() => {
    const projectId = localStorage.getItem("currentProjectId");
    if (projectId) {
      projectAPI
        .getById(projectId)
        .then((response) => setCurrentProject(response.project))
        .catch(console.error);
    }
  }, []);

  return currentProject;
}
