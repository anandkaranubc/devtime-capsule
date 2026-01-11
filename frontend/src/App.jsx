import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import StoreCapsule from "./pages/StoreCapsule";
import QueryCode from "./pages/QueryCode";
import CapsuleDetail from "./pages/CapsuleDetail";
import ProjectSettings from "./pages/ProjectSettings";

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/store" element={<StoreCapsule />} />
          <Route path="/query" element={<QueryCode />} />
          <Route path="/capsule/:id" element={<CapsuleDetail />} />
          <Route path="/settings" element={<ProjectSettings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
