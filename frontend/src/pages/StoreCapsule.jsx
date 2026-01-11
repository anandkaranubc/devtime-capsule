import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Brain, Save, Sparkles, FileCode, Tag } from "lucide-react";
import { useCurrentProject } from "../components/ProjectSelector";
import { capsuleAPI } from "../services/api";
import CodeEditor from "../components/CodeEditor";
import "./StoreCapsule.css";

function StoreCapsule() {
  const currentProject = useCurrentProject();
  const navigate = useNavigate();

  const [fileName, setFileName] = useState("");
  const [code, setCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [tags, setTags] = useState("");
  const [decisionType, setDecisionType] = useState("general");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentProject) {
      setError("Please select a project first");
      return;
    }

    if (!fileName || !code || !explanation) {
      setError("Please fill in all required fields");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const tagArray = tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      const response = await capsuleAPI.create({
        projectId: currentProject.id,
        fileName,
        code,
        explanation,
        tags: tagArray,
        decisionType,
      });

      // Success - navigate to the capsule detail
      navigate(`/capsule/${response.capsule.id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save decision capsule"
      );
      setSaving(false);
    }
  };

  if (!currentProject) {
    return (
      <div className="store-capsule">
        <div className="empty-state">
          <Brain size={64} />
          <h3>No Project Selected</h3>
          <p>Please select or create a project to store decisions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="store-capsule fade-in">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <Brain size={32} />
          </div>
          <div>
            <h1>Store Code Decision</h1>
            <p className="subtitle">
              Capture the reasoning behind your code for future reference
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="capsule-form">
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-section">
          <div className="form-grid">
            <div className="form-group">
              <label className="label">
                <FileCode size={16} />
                File Name
              </label>
              <input
                type="text"
                className="input"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="auth.middleware.ts"
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Decision Type</label>
              <select
                className="input"
                value={decisionType}
                onChange={(e) => setDecisionType(e.target.value)}
              >
                <option value="general">General</option>
                <option value="architecture">Architecture</option>
                <option value="performance">Performance</option>
                <option value="security">Security</option>
                <option value="hack">Temporary Hack</option>
                <option value="experiment">Experiment</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <label className="label">Code</label>
          <CodeEditor
            value={code}
            onChange={setCode}
            placeholder="Paste your code here..."
          />
        </div>

        <div className="form-section">
          <label className="label">
            <Sparkles size={16} />
            Explanation - Why did you write it this way?
          </label>
          <textarea
            className="textarea"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Explain the reasoning behind this code:&#10;- What problem does it solve?&#10;- What alternatives did you consider?&#10;- What constraints influenced your decision?&#10;- Is this temporary or permanent?"
            rows={8}
            required
          />
          <p className="help-text">
            Be specific about your reasoning. Future you (or your teammates)
            will thank you!
          </p>
        </div>

        <div className="form-section">
          <label className="label">
            <Tag size={16} />
            Tags (optional)
          </label>
          <input
            type="text"
            className="input"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="performance, temporary, legacy, refactor-later"
          />
          <p className="help-text">
            Comma-separated tags to help categorize and find this decision later
          </p>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/")}
            disabled={saving}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? (
              <>
                <Brain className="spin" size={18} />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Decision Capsule
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default StoreCapsule;
