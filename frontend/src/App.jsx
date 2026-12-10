import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import PropTypes from "prop-types";
import { useAuth } from "./hooks/useAuth";
import { Toast } from "./components/ui/Toast";
import { LoginView } from "./components/views/LoginView";
import { RegisterView } from "./components/views/RegisterView";
import { HomeView } from "./components/views/HomeView";
import { GameView } from "./components/views/GameView";
import { ResultsView } from "./components/views/ResultsView";
import { StatsView } from "./components/views/StatsView";
import { AdminQuestionsView } from "./components/views/AdminQuestionsView";
import "./App.css";

function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  requireAdmin: PropTypes.bool,
};

export default function App() {
  const [toast, setToast] = useState({ message: "", type: "info" });

  const notify = (message, type = "info") => {
    setToast({ message, type });
  };

  const clearToast = () => {
    setToast((prev) => ({ ...prev, message: "" }));
  };

  return (
    <>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={clearToast}
      />

      <Routes>
        <Route path="/" element={<HomeView onNotify={notify} />} />
        <Route path="/login" element={<LoginView onNotify={notify} />} />
        <Route path="/register" element={<RegisterView onNotify={notify} />} />
        <Route
          path="/game"
          element={
            <ProtectedRoute>
              <GameView onNotify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/results"
          element={
            <ProtectedRoute>
              <ResultsView onNotify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stats"
          element={
            <ProtectedRoute>
              <StatsView onNotify={notify} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/preguntas"
          element={
            <ProtectedRoute requireAdmin>
              <AdminQuestionsView onNotify={notify} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}