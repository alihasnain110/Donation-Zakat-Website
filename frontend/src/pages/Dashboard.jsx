import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FaDonate, FaMoneyBillWave, FaCheckCircle, FaClock,
    FaDownload, FaEye, FaChartLine
} from 'react-icons/fa';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
    const { currentUser, userProfile } = useAuth();
    const [donations, setDonations] = useState([]);
    const [stats, setStats] = useState({
        totalAmount: 0,
        totalDonations: 0,
        pendingCount: 0,
        verifiedCount: 0
    });
    const [loading, setLoading] = useState(true);
    const [selectedDonation, setSelectedDonation] = useState(null);

    useEffect(() => {
        if (currentUser) {
            fetchDonations();
        }
    }, [currentUser]);

    const fetchDonations = async () => {
        try {
            // Simple query - filter by userId only
            const q = query(
                collection(db, 'donations'),
                where('userId', '==', currentUser.uid)
            );

            const snapshot = await getDocs(q);
            let donationsList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate?.() || new Date()
            }));

            // Sort by date (newest first) on client side
            donationsList = donationsList.sort((a, b) => b.createdAt - a.createdAt);

            setDonations(donationsList);

            // Calculate stats
            let totalAmount = 0;
            let pendingCount = 0;
            let verifiedCount = 0;

            donationsList.forEach(d => {
                totalAmount += d.amount || 0;
                if (d.status === 'pending') pendingCount++;
                if (d.status === 'verified') verifiedCount++;
            });

            setStats({
                totalAmount,
                totalDonations: donationsList.length,
                pendingCount,
                verifiedCount
            });
        } catch (error) {
            console.error('Error fetching donations:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatAmount = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'PKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'verified':
                return <span className="badge badge-verified"><FaCheckCircle /> Verified</span>;
            case 'pending':
                return <span className="badge badge-pending"><FaClock /> Pending</span>;
            case 'rejected':
                return <span className="badge badge-rejected">Rejected</span>;
            default:
                return <span className="badge">{status}</span>;
        }
    };

    const getTypeBadge = (type) => {
        const badges = {
            zakat: 'badge-zakat',
            sadqah: 'badge-sadqah',
            fitra: 'badge-fitra',
            general: 'badge-general'
        };
        return <span className={`badge ${badges[type] || ''}`}>{type}</span>;
    };

    if (loading) {
        return (
            <div className="loading-overlay">
                <div className="spinner spinner-lg"></div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="container">
                {/* Welcome Header */}
                <div style={{ marginBottom: 'var(--spacing-8)' }}>
                    <h1 className="heading-1" style={{ marginBottom: 'var(--spacing-2)' }}>
                        Welcome back, {userProfile?.name || 'Donor'}!
                    </h1>
                    <p style={{ color: 'var(--neutral-500)' }}>
                        Track your donations and see the impact you're making
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="dashboard-grid">
                    <div className="stat-card">
                        <div className="stat-card-icon">
                            <FaMoneyBillWave />
                        </div>
                        <div className="stat-card-value">{formatAmount(stats.totalAmount)}</div>
                        <div className="stat-card-label">Total Donated</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
                            <FaDonate />
                        </div>
                        <div className="stat-card-value">{stats.totalDonations}</div>
                        <div className="stat-card-label">Total Donations</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }}>
                            <FaCheckCircle />
                        </div>
                        <div className="stat-card-value">{stats.verifiedCount}</div>
                        <div className="stat-card-label">Verified</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-icon" style={{ background: 'rgba(234, 179, 8, 0.1)', color: '#eab308' }}>
                            <FaClock />
                        </div>
                        <div className="stat-card-value">{stats.pendingCount}</div>
                        <div className="stat-card-label">Pending</div>
                    </div>
                </div>

                {/* Quick Action */}
                <div style={{
                    background: 'var(--gradient-hero)',
                    borderRadius: 'var(--radius-xl)',
                    padding: 'var(--spacing-8)',
                    marginBottom: 'var(--spacing-8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 'var(--spacing-4)'
                }}>
                    <div>
                        <h2 style={{ color: 'white', fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--spacing-2)' }}>
                            Ready to make another donation?
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.8)' }}>
                            Your generosity helps transform lives every day
                        </p>
                    </div>
                    <Link to="/donate" className="btn btn-gold btn-lg">
                        <FaDonate /> Donate Now
                    </Link>
                </div>

                {/* Donations Table */}
                <div className="table-container">
                    <div className="table-header">
                        <h2 className="table-title">
                            <FaChartLine style={{ marginRight: 'var(--spacing-2)' }} />
                            Your Donations
                        </h2>
                    </div>

                    {donations.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">💝</div>
                            <h3 className="empty-state-title">No donations yet</h3>
                            <p className="empty-state-text">
                                Start your journey of giving by making your first donation
                            </p>
                            <Link to="/donate" className="btn btn-primary">
                                Make First Donation
                            </Link>
                        </div>
                    ) : (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Category</th>
                                    <th>Amount</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {donations.map((donation) => (
                                    <tr key={donation.id}>
                                        <td>{formatDate(donation.createdAt)}</td>
                                        <td>{getTypeBadge(donation.type)}</td>
                                        <td style={{ textTransform: 'capitalize' }}>{donation.category}</td>
                                        <td style={{ fontWeight: 600, color: 'var(--primary-600)' }}>
                                            {formatAmount(donation.amount)}
                                        </td>
                                        <td style={{ textTransform: 'capitalize' }}>{donation.paymentMethod}</td>
                                        <td>{getStatusBadge(donation.status)}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
                                                <Link
                                                    to={`/receipt/${donation.id}`}
                                                    className="btn btn-sm btn-secondary"
                                                    title="View Receipt"
                                                >
                                                    <FaEye />
                                                </Link>
                                                <Link
                                                    to={`/receipt/${donation.id}`}
                                                    className="btn btn-sm btn-outline"
                                                    title="Download Receipt"
                                                >
                                                    <FaDownload />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
