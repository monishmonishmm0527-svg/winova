import React, { useState, useEffect } from "react";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import ChemiStock from "./pages/ChemiStock";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  console.log("CURRENT USER:", user);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("winova_user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error("Session Restore Error:", err);
      localStorage.removeItem("winova_user");
      localStorage.removeItem("winova_token");
    }

    setChecking(false);
  }, []);

  const handleLoginSuccess = (loggedInUser) => {
    console.log("APP RECEIVED USER:", loggedInUser);

    localStorage.setItem(
      "winova_user",
      JSON.stringify(loggedInUser)
    );

    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("winova_user");
    localStorage.removeItem("winova_token");
    setUser(null);
    console.log("APP USER STATE:", user);
  };

  // If the user navigated to /chemstock, render the ChemiStock app in this SPA
  if (typeof window !== "undefined" && window.location.pathname === "/chemstock") {
    return <ChemiStock />;
  }

  if (checking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "20px",
          color: "#1a6b4a",
        }}
      >
        Loading...
      </div>
    );
  }

  return user ? (
    <Dashboard
      user={user}
      onLogout={handleLogout}
    />
  ) : (
    <LandingPage
      onLoginSuccess={(userData) => {
        console.log("APP RECEIVED USER:", userData);

        localStorage.setItem(
          "winova_user",
          JSON.stringify(userData)
        );

        setUser(userData);
      }}
    />
  );
}