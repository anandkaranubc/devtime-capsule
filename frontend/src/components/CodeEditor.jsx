import React from "react";
import "./CodeEditor.css";

function CodeEditor({
  value,
  onChange,
  placeholder,
  language = "javascript",
  readOnly = false,
}) {
  return (
    <div className="code-editor-wrapper">
      <textarea
        className="code-editor"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        spellCheck={false}
      />
    </div>
  );
}

export default CodeEditor;
