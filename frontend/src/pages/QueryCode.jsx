import React, { useState } from "react";
import { HelpCircle, Send, Lightbulb, Code, FileSearch } from "lucide-react";
import { useCurrentProject } from "../components/ProjectSelector";
import { queryAPI } from "../services/api";
import "./QueryCode.css";

function QueryCode() {
  const currentProject = useCurrentProject();
  const [question, setQuestion] = useState("");
  const [codeContext, setCodeContext] = useState("");
  const [answer, setAnswer] = useState(null);
  const [relevantCapsules, setRelevantCapsules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const exampleQuestions = [
    "Why did we use polling instead of webhooks?",
    "Is it safe to refactor the auth middleware?",
    "What were the alternatives we considered for this approach?",
    "Why is this function async?",
    "Can we add caching here?",
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentProject) {
      setError("Please select a project first");
      return;
    }

    if (!question.trim()) {
      setError("Please enter a question");
      return;
    }

    setLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const response = await queryAPI.ask({
        projectId: currentProject.id,
        question: question.trim(),
        codeContext: codeContext.trim() || undefined,
      });

      setAnswer(response.answer);
      setRelevantCapsules(response.relevantCapsules || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to get answer");
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (example) => {
    setQuestion(example);
  };

  if (!currentProject) {
    return (
      <div className="query-code">
        <div className="empty-state">
          <HelpCircle size={64} />
          <h3>No Project Selected</h3>
          <p>Please select or create a project to query your code</p>
        </div>
      </div>
    );
  }

  return (
    <div className="query-code fade-in">
      <div className="page-header">
        <div className="header-content">
          <div
            className="header-icon"
            style={{
              background:
                "linear-gradient(135deg, var(--color-success), var(--color-primary))",
            }}
          >
            <HelpCircle size={32} />
          </div>
          <div>
            <h1>Query Your Code</h1>
            <p className="subtitle">
              Ask questions about your code decisions and get contextual answers
            </p>
          </div>
        </div>
      </div>

      <div className="query-layout">
        <div className="query-main">
          <form onSubmit={handleSubmit} className="query-form">
            <div className="form-section">
              <label className="label">
                <HelpCircle size={16} />
                Your Question
              </label>
              <textarea
                className="textarea"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Why did we implement it this way? What were the tradeoffs?"
                rows={4}
                required
              />
            </div>

            <div className="form-section">
              <label className="label">
                <Code size={16} />
                Code Context (optional)
              </label>
              <textarea
                className="textarea code-input"
                value={codeContext}
                onChange={(e) => setCodeContext(e.target.value)}
                placeholder="Paste relevant code snippet to provide context..."
                rows={6}
              />
              <p className="help-text">
                Adding code context helps provide more accurate answers
              </p>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={loading}
            >
              {loading ? (
                <>
                  <HelpCircle className="spin" size={20} />
                  Thinking...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Ask Question
                </>
              )}
            </button>
          </form>

          {error && <div className="alert alert-error">{error}</div>}

          {answer && (
            <div className="answer-section fade-in">
              <div className="answer-header">
                <Lightbulb size={24} />
                <h2>Answer</h2>
              </div>
              <div className="answer-content">{answer}</div>

              {relevantCapsules.length > 0 && (
                <div className="relevant-capsules">
                  <h3>
                    <FileSearch size={18} />
                    Based on {relevantCapsules.length} relevant decision
                    {relevantCapsules.length > 1 ? "s" : ""}
                  </h3>
                  <div className="capsule-references">
                    {relevantCapsules.map((capsule, idx) => (
                      <a
                        key={capsule.id}
                        href={`/capsule/${capsule.id}`}
                        className="capsule-reference"
                      >
                        <span className="ref-number">{idx + 1}</span>
                        <div className="ref-info">
                          <span className="ref-file">{capsule.fileName}</span>
                          <span className="ref-date">
                            {new Date(capsule.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="query-sidebar">
          <div className="sidebar-card">
            <h3>
              <Lightbulb size={18} />
              Example Questions
            </h3>
            <div className="example-questions">
              {exampleQuestions.map((example, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="example-question"
                  onClick={() => handleExampleClick(example)}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-card">
            <h3>Tips</h3>
            <ul className="tips-list">
              <li>Be specific about what you want to know</li>
              <li>Reference file names when relevant</li>
              <li>Include code context for better answers</li>
              <li>Ask about tradeoffs and alternatives</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QueryCode;
