import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Hub } from "../services/api.js";
import { ParcelCard } from "../components/ParcelCard.jsx";

export const BookParcelPage = () => {
  const [hubs, setHubs] = useState([]);
  const [originHub, setOriginHub] = useState(null);
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState(1);
  const [serviceType, setServiceType] = useState("standard");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    Hub.list().then((data) => setHubs(data)).catch(() => setError("Failed to load hubs"));
  }, []);

  const estimatedCharge = Math.round(50 + 20 * weightKg * (serviceType === "express" ? 1.5 : 1));

  return (
    <div style={{ padding: "2rem" }}>
      <h2 style={{ marginBottom: "1.5rem" }}>Book a Parcel</h2>

      <div style={{ marginBottom: "1.5rem" }}>
        <label htmlFor="originHub" style={{ display: "block", marginBottom: "0.5rem" }}>
          Origin Hub
        </label>
        <select
          id="originHub"
          value={originHub || ""}
          onChange={(e) => setOriginHub(e.target.value || null)}
          style={{ width: "100%", padding: "0.5rem" }}
          disabled={!hubs.length}
        >
          <option value="">Select a hub</option>
          {hubs.map((hub) => (
            <option key={hub._id} value={hub._id}>
              {hub.name} ({hub.city})
            </option>
          ))}
        </select>
        {hubs.length === 0 && <p>Loading hubs...</p>}
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <label htmlFor="destinationCity" style={{ display: "block", marginBottom: "0.5rem" }}>
          Destination City
        </label>
        <input
          id="destinationCity"
          type="text"
          value={destinationCity}
          onChange={(e) => setDestinationCity(e.target.value)}
          required
          style={{ width: "100%", padding: "0.5rem" }}
        />
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <label htmlFor="weightKg" style={{ display: "block", marginBottom: "0.5rem" }}>
          Weight (kg)
        </label>
        <input
          id="weightKg"
          type="number"
          value={weightKg}
          onChange={(e) => setWeightKg(parseFloat(e.target.value) || 1)}
          min="0.1"
          required
          style={{ width: "100%", padding: "0.5rem" }}
        />
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <label>
          <input
            type="radio"
            name="serviceType"
            value="standard"
            checked={serviceType === "standard"}
            onChange={() => setServiceType("standard")}
          />
          Standard (₹{Math.round(50 + 20 * weightKg)})
        </label>
        <label style={{ marginLeft: "2rem" }}>
          <input
            type="radio"
            name="serviceType"
            value="express"
            checked={serviceType === "express"}
            onChange={() => setServiceType("express")}
          />
          Express (₹{estimatedCharge})
        </label>
      </div>

      <p style={{ fontSize: "1.2rem", margin: "1.5rem 0", fontWeight: "bold" }}>
        Estimated charge: ₹{estimatedCharge}{" "}
        <span style={{ color: "#666", fontSize: "0.8rem", marginLeft: "1rem" }}>
          (calculated on server too)
        </span>
      </p>

      <button
        onClick={() => handleBookParcel()}
        disabled={!originHub || !destinationCity || !weightKg}
        style={{
          width: "100%",
          padding: "0.75rem",
          background: "#0a0a2e",
          color: "white",
          border: "none",
          borderRadius: "4px",
          fontSize: "1rem",
        }}
      >
        Book Parcel
      </button>

      {error && <p style={{ color: "red", marginTop: "1rem" }}>{error}</p>}
    </div>
  );

  const handleBookParcel = async () => {
    if (!originHub || !destinationCity || !weightKg) {
      setError("Please fill in all fields");
      return;
    }

    try {
      const response = await fetch("/api/v1/parcels", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          originHubId: originHub,
          destinationCity,
          weightKg,
          serviceType,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`Parcel booked successfully!\nTracking ID: ${data.data.trackingId}\nStatus: ${data.data.status}`);
        navigate("/my-parcels");
      } else {
        setError(data.message || "Failed to book parcel");
      }
    } catch (err) {
      setError("Failed to connect to server");
    }
  };
};