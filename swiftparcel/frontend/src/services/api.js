const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const Hub = {
  list: () => fetch(`${API_BASE}/api/v1/hubs`).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch hubs");
    return res.json().then((data) => data.data);
  }),
};

export const Auth = {
  login: (credentials) =>
    fetch(`${API_BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    }).then((res) => {
      if (!res.ok) throw new Error("Login failed");
      return res.json().then((data) => data.data);
    }),

  register: (userData) =>
    fetch(`${API_BASE}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    }).then((res) => {
      if (!res.ok) throw new Error("Registration failed");
      return res.json().then((data) => data.data);
    }),
};

export const Parcel = {
  book: (parcelData) =>
    fetch(`${API_BASE}/api/v1/parcels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(parcelData),
    }).then((res) => {
      if (!res.ok) {
        return res.json().then((errData) => {
          throw new Error(errData.message || "Failed to book parcel");
        });
      }
      return res.json().then((data) => data.data);
    }),

  my: () =>
    fetch(`${API_BASE}/api/v1/parcels/my`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }).then((res) => {
      if (res.status === 401) {
        localStorage.removeItem("token");
        throw new Error("Unauthorized");
      }
      if (!res.ok) throw new Error("Failed to fetch parcels");
      return res.json().then((data) => data.data);
    }),

  cancel: (trackingId) =>
    fetch(`${API_BASE}/api/v1/parcels/${trackingId}/cancel`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }).then((res) => {
      if (!res.ok) {
        return res.json().then((errData) => {
          throw new Error(errData.message || "Failed to cancel");
        });
      }
      return res.json().then((data) => data.data);
    }),
};