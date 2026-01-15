import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import SecurityPage from './pages/SecurityPage';
import ServicesPage from './pages/ServicesPage';
import ThreatMap from './pages/ThreatMap';
import TeamPage from './pages/TeamPage';
import './App.css'; // Ensure utilities are loaded

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/threat-map" element={<ThreatMap />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/security" element={<SecurityPage />} />
        {/* Redirect /home to / just in case */}
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
