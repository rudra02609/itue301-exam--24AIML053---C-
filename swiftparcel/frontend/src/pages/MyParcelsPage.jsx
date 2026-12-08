import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ParcelCard } from "../components/ParcelCard.jsx";

export const MyParcelsPage = () => {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/api/v1/parcels/my", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          logout();
          navigate("/");
        }
        if (!res.ok) throw new Error("Failed");
        return res.json();
      })
      .then((data) => {
        setParcels(data.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Unable to load your parcels. Please try again.");
        setLoading(false);
      });
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
  };

  const filteredParcels = parcels.filter((parcel) => {
    if (filter === "All") return true;
    return parcel.status === filter;
  });

  return (
    <div style={{ padding: "2rem" }}>
      <h2 style={{ marginBottom: "1.5rem" }}>My Parcels</h2>

      <div style={{ marginBottom: "1.5rem" }}>
        <select
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: "0.5rem" }}
        >
          <option value="All">All</option>
          <option value="booked">Booked</option>
          <option value="in-transit">In-Transit</option>
          <option value="out-for-delivery">Out-for-Delivery</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <p>Loading parcels...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : parcels.length === 0 ? (
        <p>No parcels found.</p>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={() => handleCancel(parcel.trackingId)}
            />
          ))}
        </div>
      )}
    </div>
  );

  const handleCancel = async (trackingId) => {
    if (!window.confirm(`Cancel parcel with tracking ID ${trackingId}?`)) return;

    try {
      const response = await fetch(`/api/v1/parcels/${trackingId}/cancel`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        // Update the parcel in state
        setParcels((prev) =>
          prev.map((p) =>
            p.trackingId === trackingId ? { ...p, status: data.data.status } : p
          )
        );
        alert("Parcel cancelled successfully");
      } else {
        alert(data.message || "Failed to cancel parcel");
      }
    } catch (err) {
      alert("Failed to cancel parcel");
    }
  };
};