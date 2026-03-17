import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles.css";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CelebrationProvider } from "./context/CelebrationContext.jsx";
import CelebrationToaster from "./components/CelebrationToaster.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CelebrationProvider>
          <App />
          <CelebrationToaster />
        </CelebrationProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);

