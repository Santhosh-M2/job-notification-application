import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import { Home, Dashboard, Saved, Digest, Settings, Proof, NotFound, TestChecklist, ShipPage } from './pages/Placeholders';
import './App.css';

const ProofFooter = () => (
  <footer className="proof-footer">
    <div className="container">
      <div className="checklist">
        <div className="checklist-item">
          <input type="checkbox" checked readOnly />
          <span>Persistent Job Status Tracking</span>
        </div>
        <div className="checklist-item">
          <input type="checkbox" checked readOnly />
          <span>Multi-Filter (Status + Match + Prefs)</span>
        </div>
        <div className="checklist-item">
          <input type="checkbox" checked readOnly />
          <span>Toast Notifications & History View</span>
        </div>
        <div className="checklist-item">
          <input type="checkbox" disabled />
          <span>Direct-to-Employer Auto-Apply</span>
        </div>
      </div>
    </div>
  </footer>
);

function App() {
  return (
    <Router>
      <div className="app-root">
        <Navigation />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/digest" element={<Digest />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/proof" element={<Proof />} />
            <Route path="/jt/07-test" element={<TestChecklist />} />
            <Route path="/jt/08-ship" element={<ShipPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <ProofFooter />
      </div>
    </Router>
  );
}

export default App;
