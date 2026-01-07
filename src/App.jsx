import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AppShell } from "@mantine/core";
import { AuthProvider } from "./contexts/AuthContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Destinations from "./pages/Destinations";
import Flights from "./pages/Flights";
import Hotels from "./pages/Hotels";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ResetPassword from "./pages/ResetPassword";
import HotelDetails from "./pages/HotelDetails.jsx";
import Trips from "./pages/Trips";   // ✅ ADD THIS

import "leaflet/dist/leaflet.css";

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppShell header={{ height: 70 }} padding="md">
          <AppShell.Header>
            <Navbar />
          </AppShell.Header>

          <AppShell.Main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/destinations" element={<Destinations />} />
              <Route path="/flights" element={<Flights />} />
              <Route path="/hotels" element={<Hotels />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/hotels/:id" element={<HotelDetails />} />

              <Route path="/trips" element={<Trips />} /> {/* ✅ FIXED */}
            </Routes>
          </AppShell.Main>
        </AppShell>
      </Router>
    </AuthProvider>
  );
}

export default App;
