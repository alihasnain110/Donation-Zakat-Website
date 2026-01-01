import React, { useState } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function SetupAdmin() {
    const { currentUser, userProfile } = useAuth();
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const makeAdmin = async () => {
        if (!currentUser) {
            toast.error('Please login first');
            return;
        }

        setLoading(true);
        try {
            // Update user role to admin
            await setDoc(doc(db, 'users', currentUser.uid), {
                ...userProfile,
                role: 'admin'
            }, { merge: true });

            toast.success('🎉 You are now an Admin! Please logout and login again.');

            // Redirect to home after 2 seconds
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        } catch (error) {
            console.error('Error:', error);
            toast.error('Failed to set admin. Try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!currentUser) {
        return (
            <div style={{
                minHeight: '80vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem'
            }}>
                <div style={{
                    textAlign: 'center',
                    background: 'white',
                    padding: '3rem',
                    borderRadius: '1rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                }}>
                    <h1 style={{ marginBottom: '1rem' }}>⚠️ Not Logged In</h1>
                    <p>Please login first to become an admin.</p>
                </div>
            </div>
        );
    }

    if (userProfile?.role === 'admin') {
        return (
            <div style={{
                minHeight: '80vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2rem'
            }}>
                <div style={{
                    textAlign: 'center',
                    background: 'white',
                    padding: '3rem',
                    borderRadius: '1rem',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                }}>
                    <h1 style={{ marginBottom: '1rem', color: '#22c55e' }}>✅ You Are Already Admin!</h1>
                    <p style={{ marginBottom: '1.5rem' }}>You can now access the Admin Panel.</p>
                    <button
                        onClick={() => navigate('/admin')}
                        style={{
                            background: 'linear-gradient(135deg, #059669, #10b981)',
                            color: 'white',
                            border: 'none',
                            padding: '1rem 2rem',
                            borderRadius: '0.5rem',
                            fontSize: '1rem',
                            cursor: 'pointer'
                        }}
                    >
                        Go to Admin Panel →
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: '80vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem'
        }}>
            <div style={{
                textAlign: 'center',
                background: 'white',
                padding: '3rem',
                borderRadius: '1rem',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                maxWidth: '500px'
            }}>
                <h1 style={{ marginBottom: '1rem', fontSize: '2rem' }}>🔐 Admin Setup</h1>
                <p style={{ color: '#666', marginBottom: '0.5rem' }}>
                    Logged in as: <strong>{currentUser.email}</strong>
                </p>
                <p style={{ color: '#666', marginBottom: '2rem' }}>
                    Current role: <strong>{userProfile?.role || 'user'}</strong>
                </p>

                <p style={{ marginBottom: '1.5rem', color: '#444' }}>
                    Click the button below to become an Admin and access the Admin Panel.
                </p>

                <button
                    onClick={makeAdmin}
                    disabled={loading}
                    style={{
                        background: 'linear-gradient(135deg, #059669, #10b981)',
                        color: 'white',
                        border: 'none',
                        padding: '1rem 2rem',
                        borderRadius: '0.5rem',
                        fontSize: '1.1rem',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        margin: '0 auto'
                    }}
                >
                    {loading ? 'Setting up...' : '👑 Make Me Admin'}
                </button>

                <p style={{
                    marginTop: '2rem',
                    fontSize: '0.85rem',
                    color: '#999',
                    background: '#f5f5f5',
                    padding: '1rem',
                    borderRadius: '0.5rem'
                }}>
                    <strong>Note:</strong> After becoming admin, you will be able to:
                    <br />• View all donations
                    <br />• Verify or reject donations
                    <br />• Create and manage campaigns
                    <br />• Manage users
                </p>
            </div>
        </div>
    );
}
