import React, { lazy, Suspense } from "react";
import { useAuth } from "../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";

const AgentTools = lazy(() => import("../components/AgentTools.jsx"));

export const AgentPanel = () => {
  const { role } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Check if user has agent role
  if (role !== "agent") {
    navigate("/my-parcels");
    return null;
  }

  return (
    <Suspense fallback="Loading agent tools...">
      <AgentTools />
    </Suspense>
  );
};