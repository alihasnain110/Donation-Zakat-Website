import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaHandHoldingHeart, FaUser, FaSignOutAlt, FaTachometerAlt, FaDonate, FaBullhorn } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { currentUser, userProfile, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <div className="navbar-logo">
                        <FaHandHoldingHeart />
                    </div>
                    <span className="navbar-title">Zakat Foundation</span>
                </Link>

                <div className="navbar-nav">
                    <Link to="/" className="nav-link">
                        Home
                    </Link>
                    <Link to="/campaigns" className="nav-link">
                        <FaBullhorn />
                        Campaigns
                    </Link>
                    {currentUser && (
                        <>
                            <Link to="/donate" className="nav-link">
                                <FaDonate />
                                Donate
                            </Link>
                            <Link to="/dashboard" className="nav-link">
                                <FaTachometerAlt />
                                Dashboard
                            </Link>
                            {isAdmin && (
                                <Link to="/admin" className="nav-link">
                                    Admin Panel
                                </Link>
                            )}
                        </>
                    )}
                </div>

                <div className="navbar-user">
                    {currentUser ? (
                        <>
                            <div className="user-avatar">
                                {userProfile?.name?.charAt(0)?.toUpperCase() || <FaUser />}
                            </div>
                            <span style={{ fontWeight: 500, color: 'var(--neutral-700)' }}>
                                {userProfile?.name || 'User'}
                            </span>
                            <button onClick={handleLogout} className="btn btn-outline btn-sm">
                                <FaSignOutAlt />
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary btn-sm">
                                Login
                            </Link>
                            <Link to="/signup" className="btn btn-primary btn-sm">
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
