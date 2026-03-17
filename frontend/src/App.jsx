import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Shell from "./components/Shell.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Profile from "./pages/Profile.jsx";
import WorkoutTracker from "./pages/WorkoutTracker.jsx";
import DietTracker from "./pages/DietTracker.jsx";
import ProgressAnalytics from "./pages/ProgressAnalytics.jsx";
import Missions from "./pages/Missions.jsx";

function AppShell({ children }) {
  return <Shell>{children}</Shell>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppShell>
              <Dashboard />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/profile"
        element={
          <ProtectedRoute>
            <AppShell>
              <Profile />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/workouts"
        element={
          <ProtectedRoute>
            <AppShell>
              <WorkoutTracker />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/diet"
        element={
          <ProtectedRoute>
            <AppShell>
              <DietTracker />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/analytics"
        element={
          <ProtectedRoute>
            <AppShell>
              <ProgressAnalytics />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/missions"
        element={
          <ProtectedRoute>
            <AppShell>
              <Missions />
            </AppShell>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  );
}

