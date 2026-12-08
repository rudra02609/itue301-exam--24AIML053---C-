import React from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export const NavBar = () => {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav style={{ padding: "1rem 2rem", background: "#0a0a2e", color: "white" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
        <Link to="/" style={{ textDecoration: "none", color: "white", fontWeight: "bold" }}>
          SwiftParcel
        </Link>
        {token ? (
          <div>
            <span style={{ marginRight: "1rem" }}>Welcome, {role}</span>
            <button
              onClick={handleLogout}
              style={{ padding: "0.5rem 1rem", background: "#e8112d", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
            >
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login" style={{ marginLeft: "1rem", textDecoration: "none", color: "white" }}>
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};