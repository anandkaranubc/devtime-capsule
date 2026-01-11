import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  FileCode,
  Clock,
  Tag,
  Trash2,
  Code,
  Brain,
} from "lucide-react";
import { capsuleAPI } from "../services/api";
import CodeEditor from "../components/CodeEditor";
import "./CapsuleDetail.css";

function CapsuleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [capsule, setCapsule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadCapsule();
  }, [id]);

  const loadCapsule = async () => {
    try {
      const response = await capsuleAPI.getById(id);
      setCapsule(response.capsule);
    } catch (error) {
      console.error("Failed to load capsule:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this capsule?")) {
      return;
    }

    setDeleting(true);
    try {
      await capsuleAPI.delete(id);
      navigate("/");
    } catch (error) {
      console.error("Failed to delete capsule:", error);
      alert("Failed to delete capsule");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <Brain className="spin" size={32} />
        <p>Loading capsule...</p>
      </div>
    );
  }

  if (!capsule) {
    return (
      <div className="empty-state">
        <FileCode size={64} />
        <h3>Capsule Not Found</h3>
        <Link to="/" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="capsule-detail fade-in">
      <div className="detail-header">
        <Link to="/" className="back-button">
          <ArrowLeft size={20} />
          Back
        </Link>

        <button
          className="btn btn-secondary"
          onClick={handleDelete}
          disabled={deleting}
        >
          <Trash2 size={18} />
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>

      <div className="detail-title-section">
        <div className="title-icon">
          <FileCode size={32} />
        </div>
        <div>
          <h1>{capsule.fileName}</h1>
          <div className="capsule-metadata">
            <span className="meta-item">
              <Clock size={14} />
              {new Date(capsule.timestamp).toLocaleString()}
            </span>
            {capsule.decisionType && (
              <span className="badge badge-primary">
                {capsule.decisionType}
              </span>
            )}
          </div>
        </div>
      </div>

      {capsule.tags && capsule.tags.length > 0 && (
        <div className="tags-section">
          {capsule.tags.map((tag, idx) => (
            <span key={idx} className="badge">
              <Tag size={12} />
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="detail-content">
        <section className="content-section">
          <h2>
            <Code size={20} />
            Code
          </h2>
          <CodeEditor
            value={capsule.code}
            onChange={() => {}}
            readOnly={true}
          />
        </section>

        <section className="content-section">
          <h2>
            <Brain size={20} />
            Original Explanation
          </h2>
          <div className="explanation-box">{capsule.explanation}</div>
        </section>

        {capsule.reasoning && (
          <section className="content-section">
            <h2>Extracted Reasoning</h2>
            <div className="reasoning-grid">
              {capsule.reasoning.problemContext && (
                <div className="reasoning-card">
                  <h3>Problem Context</h3>
                  <p>{capsule.reasoning.problemContext}</p>
                </div>
              )}

              {capsule.reasoning.chosenApproach && (
                <div className="reasoning-card">
                  <h3>Chosen Approach</h3>
                  <p>{capsule.reasoning.chosenApproach}</p>
                </div>
              )}

              {capsule.reasoning.constraints &&
                capsule.reasoning.constraints.length > 0 && (
                  <div className="reasoning-card">
                    <h3>Constraints</h3>
                    <ul>
                      {capsule.reasoning.constraints.map((constraint, idx) => (
                        <li key={idx}>{constraint}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {capsule.reasoning.rejectedAlternatives &&
                capsule.reasoning.rejectedAlternatives.length > 0 && (
                  <div className="reasoning-card">
                    <h3>Rejected Alternatives</h3>
                    <ul>
                      {capsule.reasoning.rejectedAlternatives.map(
                        (alt, idx) => (
                          <li key={idx}>{alt}</li>
                        )
                      )}
                    </ul>
                  </div>
                )}

              {capsule.reasoning.confidenceLevel && (
                <div className="reasoning-card">
                  <h3>Confidence Level</h3>
                  <p>
                    <span
                      className={`confidence-badge confidence-${capsule.reasoning.confidenceLevel}`}
                    >
                      {capsule.reasoning.confidenceLevel}
                    </span>
                  </p>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default CapsuleDetail;
