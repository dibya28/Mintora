
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SplashScreen from "./components/SplashScreen";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import api from "./api/axios";

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [page, setPage] = useState("landing");
  const [authMode, setAuthMode] = useState("login");
  const [user, setUser] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  // Splash screen
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  // Restore authenticated session
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("mintora_token");

      if (!token) {
        setSessionChecked(true);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        const savedUser = JSON.parse(
          localStorage.getItem("mintora_user") || "{}"
        );

        const authenticatedUser = {
          id: response.data.id,
          name: response.data.name,
          email: response.data.email,
          avatar:
            savedUser.email === response.data.email
              ? savedUser.avatar || null
              : null,
        };

        setUser(authenticatedUser);
        setPage("dashboard");

        localStorage.setItem(
          "mintora_user",
          JSON.stringify(authenticatedUser)
        );
      } catch (error) {
        console.error("Session restoration failed:", error);

        localStorage.removeItem("mintora_token");
        localStorage.removeItem("mintora_user");

        setUser(null);
        setPage("landing");
      } finally {
        setSessionChecked(true);
      }
    };

    restoreSession();
  }, []);

  // Open login or registration
  const openAuth = (mode) => {
    setAuthMode(mode);
    setPage("auth");
    window.scrollTo(0, 0);
  };

  // Return home
  const goHome = () => {
    setPage("landing");
    window.scrollTo(0, 0);
  };

  // Successful login or registration
  const handleAuthSuccess = (authData) => {
    const savedUser = JSON.parse(
      localStorage.getItem("mintora_user") || "{}"
    );

    const authenticatedUser = {
      id: authData.userId,
      name: authData.name,
      email: authData.email,
      avatar:
        savedUser.email === authData.email
          ? savedUser.avatar || null
          : null,
    };

    setUser(authenticatedUser);
    setPage("dashboard");

    localStorage.setItem(
      "mintora_user",
      JSON.stringify(authenticatedUser)
    );
  };

  // Update user profile globally
  const handleProfileUpdate = (updatedUser) => {
    setUser(updatedUser);

    localStorage.setItem(
      "mintora_user",
      JSON.stringify(updatedUser)
    );
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("mintora_token");
    localStorage.removeItem("mintora_user");

    setUser(null);
    setPage("landing");
    setAuthMode("login");

    window.scrollTo(0, 0);
  };

  // Wait until session restoration is complete
  if (!sessionChecked) {
    return <SplashScreen />;
  }

  return (
    <AnimatePresence mode="wait">
      {showSplash ? (
        <SplashScreen key="splash" />
      ) : page === "auth" ? (
        <motion.div
          key="auth"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <AuthPage
            mode={authMode}
            onBack={goHome}
            onAuthSuccess={handleAuthSuccess}
          />
        </motion.div>
      ) : page === "dashboard" ? (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <DashboardPage
            user={user}
            onLogout={handleLogout}
            onProfileUpdate={handleProfileUpdate}
          />
        </motion.div>
      ) : (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <LandingPage onAuth={openAuth} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
