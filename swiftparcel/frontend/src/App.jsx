import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { NavBar } from "./components/NavBar";
import { LoginPage } from "./pages/LoginPage";
import { BookParcelPage } from "./pages/BookParcelPage";
import { MyParcelsPage } from "./pages/MyParcelsPage";
import { AgentPanel } from "./pages/AgentPanel";
import { ProtectedRoute } from "./components/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <Router>
        <nav>
          <ul>
            <li><Link to="/">Login</Link></li>
            <li><Link to="/book">Book Parcel</Link></li>
            <li><Link to="/my-parcels">My Parcels</Link></li>
          </ul>
        </nav>

        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<BookParcelPage />} />
          <Route path="/my-parcels" element={<MyParcelsPage />} />
          <Route path="/agent" element={<AgentPanel />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;