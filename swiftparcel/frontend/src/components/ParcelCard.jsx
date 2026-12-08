import React from "react";

const statusColors = {
  booked: "bg-blue-100 text-blue-800",
  "in-transit": "bg-orange-100 text-orange-800",
  "out-for-delivery": "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-800",
};

export const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const colorClass = statusColors[status] || "bg-gray-100 text-gray-800";

  return (
    <div style={{
      border: "1px solid #ddd",
      borderRadius: "8px",
      padding: "1rem",
      background: "#fafafa",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span>
          <strong>Tracking ID:</strong> {trackingId}
        </span>
        <span
          style={{
            padding: "0.2rem 0.6rem",
            borderRadius: "4px",
            background: colorClass,
            fontSize: "0.7rem",
            fontWeight: "bold",
            color: "#fff",
          }}
        >
          {status}
        </span>
      </div>

      <p>
        <strong>Destination:</strong> {destinationCity}
      </p>
      <p>
        <strong>Weight:</strong> {weightKg} kg
      </p>
      {serviceType === "express" && (
        <span style={{ color: "#0a0a2e", background: "#e8d4f0", padding: "0.2rem 0.5rem", borderRadius: "4px", fontSize: "0.7rem", marginLeft: "0.5rem" }}>
          EXPRESS
        </span>
      )}
      <p>
        <strong>Charge:</strong> ₹{charge}
      </p>
      {status === "booked" && (
        <button
          onClick={() => onCancel(trackingId)}
          style={{
            marginTop: "0.5rem",
            padding: "0.5rem 1rem",
            background: "#dc3545",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      )}
    </div>
  );
};