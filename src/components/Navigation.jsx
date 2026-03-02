import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './Navigation.css';

const Navigation = () => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => setIsOpen(!isOpen);
    const closeMenu = () => setIsOpen(false);

    return (
        <nav className="top-bar">
            <div className="top-bar-content">
                <NavLink to="/" className="brand" onClick={closeMenu}>
                    Job Notification Tracker
                </NavLink>

                {/* Desktop Nav */}
                <div className="desktop-links">
                    <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Dashboard</NavLink>
                    <NavLink to="/saved" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Saved</NavLink>
                    <NavLink to="/digest" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Digest</NavLink>
                    <NavLink to="/settings" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Settings</NavLink>
                    <NavLink to="/proof" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Proof</NavLink>
                </div>

                {/* Mobile Toggle */}
                <button className="mobile-toggle" onClick={toggleMenu} aria-label="Toggle Menu">
                    <div className={`hamburger ${isOpen ? 'open' : ''}`}>
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </button>

                {/* Mobile Menu */}
                <div className={`mobile-menu ${isOpen ? 'show' : ''}`}>
                    <NavLink to="/dashboard" className="mobile-nav-link" onClick={closeMenu}>Dashboard</NavLink>
                    <NavLink to="/saved" className="mobile-nav-link" onClick={closeMenu}>Saved</NavLink>
                    <NavLink to="/digest" className="mobile-nav-link" onClick={closeMenu}>Digest</NavLink>
                    <NavLink to="/settings" className="mobile-nav-link" onClick={closeMenu}>Settings</NavLink>
                    <NavLink to="/proof" className="mobile-nav-link" onClick={closeMenu}>Proof</NavLink>
                </div>
            </div>
        </nav>
    );
};

export default Navigation;
