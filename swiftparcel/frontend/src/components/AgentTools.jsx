import React, { useState, useEffect } from "react";
import { Parcel } from "../services/api.js";

const AgentTools = () => {
  const [parcels, setParcels] = useState([]);
  const [statusUpdate, setStatusUpdate] = useState({ trackingId: "", status: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Parcel.my().then((data) => {
      setParcels(data);
      setLoading(false);
    }).catch((err) => {
      setError(err.message);
      setLoading(false);
    });
  }, []);

  const handleStatusChange = async (e) => {
    const { value, dataset } = e.target;
    if (dataset && dataset.trackingId) {
      setStatusUpdate({
        trackingId: dataset.trackingId,
        status: value,
      });
    }
  };

  const updateStatus = async () => {
    if (!statusUpdate.trackingId || !statusUpdate.status) {
      return;
    }

    try {
      const response = await fetch(`/api/v1/parcels/${statusUpdate.trackingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: statusUpdate.status }),
      });

      const data = await response.json();

      if (response.ok) {
        setParcels((prev) =>
          prev.map((p) =>
            p.trackingId === statusUpdate.trackingId ? { ...p, status: data.data.status } : p
          )
        );
        setError("");
        setStatusUpdate({ trackingId: "", status: "" });
      } else {
        setError(data.message || "Failed to update status");
      }
    } catch (err) {
      setError("Failed to connect to server");
    }
  };

  if (loading) {
    return <p>Loading parcels...</p>;
  }

  if (error) {
    return <p style={{ color: "red" }}>{error}</p>;
  }

  return (
    <div style={{ padding: "2rem", maxWidth: "800px" }}>
      <h2>Agent Panel</h2>

      <div style={{ marginBottom: "1.5rem" }}>
        <p>Total Parcels: {parcels.length}</p>
      </div>

      <div style={{ marginBottom: "1.5rem", border: "1px solid #ddd", borderRadius: "4px", overflow: "hidden" }}>
        <div style={{ background: "#0a0a2e", color: "white", padding: "0.5rem" }}>
          <strong>Tracking ID</strong> &nbsp; <strong>Destination</strong> &nbsp; <strong>Current Status</strong> &nbsp; <strong>Update To</strong>
        </div>
        {parcels.map((parcel) => (
          <div
            key={parcel.trackingId}
            style={{
              borderTop: "1px solid #ddd",
              padding: "0.5rem",
              background: "#fafafa",
            }}
          >
            <span
              data-tracking-id={parcel.trackingId}
              onClick={handleStatusChange}
              style={{ cursor: "pointer", color: "#0a0a2e" }}
            >
              {parcel.trackingId}
            </span>
            &nbsp;
            <span>{parcel.destinationCity}</span>
            &nbsp;
            <span style={{ color: "#666" }}>{parcel.status}</span>
            &nbsp;
            <span>
              <select
                onChange={handleStatusChange}
                style={{ padding: "0.2rem", marginLeft: "0.5rem" }}
              >
                <option value="booked" disabled={parcel.status === "booked"}>
                  booked
                </option>
                <option value="in-transit" disabled={parcel.status === "in-transit"}>
                  in-transit
                </option>
                <option value="out-for-delivery" disabled={parcel.status === "out-for-delivery"}>
                  out-for-delivery
                </option>
                <option value="delivered" disabled={parcel.status === "delivered"}>
                  delivered
                </option>
                <option value="cancelled" disabled={parcel.status === "cancelled"}>
                  cancelled
                </option>
              </select>
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "1.5rem", padding: "1rem", background: "#f0f0f0", borderRadius: "4px" }}>
        <strong>Quick Status Update</strong>
        <select
          style={{ marginRight: "0.5rem", padding: "0.3rem" }}
          onChange={handleStatusChange}
        >
          <option value="">Select status</option>
          <option value="in-transit">in-transit</option>
          <option value="out-for-delivery">out-for-delivery</option>
          <option value="delivered">delivered</option>
          <option value="cancelled">cancelled</option>
        </select>
        <button
          onClick={updateStatus}
          style={{
            background: "#0a0a2e",
            color: "white",
            border: "none",
            padding: "0.5rem 1rem",
            borderRadius: "4px",
            cursor: "pointer",
          }}
          disabled={!statusUpdate.trackingId}
        >
          Update
        </button>
      </div>
    </div>
  );
};

export default AgentTools;