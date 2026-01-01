import React, { useState, useEffect } from 'react';
import { Link, Routes, Route, useLocation } from 'react-router-dom';
import {
    FaTachometerAlt, FaDonate, FaUsers, FaBullhorn,
    FaChartBar, FaCog, FaMoneyBillWave, FaCheckCircle,
    FaClock, FaTimesCircle
} from 'react-icons/fa';
import { collection, getDocs, query, orderBy, doc, updateDoc, addDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

// Admin Dashboard Overview
function AdminOverview() {
    const [stats, setStats] = useState({
        totalDonations: 0,
        totalAmount: 0,
        pendingCount: 0,
        verifiedCount: 0,
        totalUsers: 0,
        activeCampaigns: 0,
        byType: { zakat: 0, sadqah: 0, fitra: 0, general: 0 }
    });
    const [recentDonations, setRecentDonations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch donations
            const donationsSnapshot = await getDocs(collection(db, 'donations'));
            let totalAmount = 0;
            let pendingCount = 0;
            let verifiedCount = 0;
            const byType = { zakat: 0, sadqah: 0, fitra: 0, general: 0 };

            const donationsList = donationsSnapshot.docs.map(doc => {
                const data = doc.data();
                totalAmount += data.amount || 0;
                if (data.status === 'pending') pendingCount++;
                if (data.status === 'verified') verifiedCount++;
                if (byType[data.type] !== undefined) byType[data.type] += data.amount || 0;
                return { id: doc.id, ...data, createdAt: data.createdAt?.toDate?.() || new Date() };
            });

            // Fetch users
            const usersSnapshot = await getDocs(collection(db, 'users'));

            // Fetch campaigns
            const campaignsSnapshot = await getDocs(collection(db, 'campaigns'));
            const activeCampaigns = campaignsSnapshot.docs.filter(d => d.data().isActive).length;

            setStats({
                totalDonations: donationsSnapshot.size,
                totalAmount,
                pendingCount,
                verifiedCount,
                totalUsers: usersSnapshot.size,
                activeCampaigns,
                byType
            });

            setRecentDonations(donationsList.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5));
        } catch (error) {
            console.error('Error fetching data:', error);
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

    if (loading) {
        return <div className="spinner" style={{ margin: '2rem auto' }}></div>;
    }

    return (
        <div className="animate-fadeIn">
            <h2 className="heading-2" style={{ marginBottom: 'var(--spacing-6)' }}>Dashboard Overview</h2>

            {/* Stats Grid */}
            <div className="dashboard-grid">
                <div className="stat-card">
                    <div className="stat-card-icon">
                        <FaMoneyBillWave />
                    </div>
                    <div className="stat-card-value">{formatAmount(stats.totalAmount)}</div>
                    <div className="stat-card-label">Total Collected</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
                        <FaDonate />
                    </div>
                    <div className="stat-card-value">{stats.totalDonations}</div>
                    <div className="stat-card-label">Total Donations</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                        <FaUsers />
                    </div>
                    <div className="stat-card-value">{stats.totalUsers}</div>
                    <div className="stat-card-label">Registered Users</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                        <FaBullhorn />
                    </div>
                    <div className="stat-card-value">{stats.activeCampaigns}</div>
                    <div className="stat-card-label">Active Campaigns</div>
                </div>
            </div>

            {/* Donation Status */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-6)', marginTop: 'var(--spacing-8)' }}>
                <div className="card">
                    <h3 className="heading-4" style={{ marginBottom: 'var(--spacing-4)' }}>Donation Status</h3>
                    <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
                        <div style={{
                            flex: 1,
                            padding: 'var(--spacing-4)',
                            background: 'rgba(34, 197, 94, 0.1)',
                            borderRadius: 'var(--radius-lg)',
                            textAlign: 'center'
                        }}>
                            <FaCheckCircle style={{ color: '#22c55e', fontSize: '1.5rem' }} />
                            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginTop: 'var(--spacing-2)' }}>
                                {stats.verifiedCount}
                            </div>
                            <div style={{ color: 'var(--neutral-500)', fontSize: 'var(--font-size-sm)' }}>Verified</div>
                        </div>
                        <div style={{
                            flex: 1,
                            padding: 'var(--spacing-4)',
                            background: 'rgba(234, 179, 8, 0.1)',
                            borderRadius: 'var(--radius-lg)',
                            textAlign: 'center'
                        }}>
                            <FaClock style={{ color: '#eab308', fontSize: '1.5rem' }} />
                            <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, marginTop: 'var(--spacing-2)' }}>
                                {stats.pendingCount}
                            </div>
                            <div style={{ color: 'var(--neutral-500)', fontSize: 'var(--font-size-sm)' }}>Pending</div>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <h3 className="heading-4" style={{ marginBottom: 'var(--spacing-4)' }}>By Donation Type</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-3)' }}>
                        {Object.entries(stats.byType).map(([type, amount]) => (
                            <div key={type} style={{
                                padding: 'var(--spacing-3)',
                                background: 'var(--neutral-50)',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                justifyContent: 'space-between'
                            }}>
                                <span style={{ textTransform: 'capitalize' }}>{type}</span>
                                <span style={{ fontWeight: 600, color: 'var(--primary-600)' }}>{formatAmount(amount)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Admin Donations Management
function AdminDonations() {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ status: '', type: '', search: '' });

    useEffect(() => {
        fetchDonations();
    }, []);

    const fetchDonations = async () => {
        try {
            const q = query(collection(db, 'donations'), orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);

            const donationsList = await Promise.all(
                snapshot.docs.map(async (docSnap) => {
                    const data = docSnap.data();
                    // Fetch user info
                    let userName = 'Unknown';
                    let userPhone = 'N/A';
                    try {
                        const userDoc = await getDocs(query(collection(db, 'users')));
                        const user = userDoc.docs.find(u => u.id === data.userId);
                        if (user) {
                            userName = user.data().name;
                            userPhone = user.data().phone;
                        }
                    } catch (e) { }

                    return {
                        id: docSnap.id,
                        ...data,
                        userName,
                        userPhone,
                        createdAt: data.createdAt?.toDate?.() || new Date()
                    };
                })
            );

            setDonations(donationsList);
        } catch (error) {
            console.error('Error fetching donations:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (donationId, newStatus) => {
        try {
            await updateDoc(doc(db, 'donations', donationId), {
                status: newStatus,
                verifiedAt: newStatus === 'verified' ? serverTimestamp() : null
            });

            setDonations(prev => prev.map(d =>
                d.id === donationId ? { ...d, status: newStatus } : d
            ));

            toast.success(`Status updated to ${newStatus}`);
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('Failed to update status');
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

    const filteredDonations = donations.filter(d => {
        if (filters.status && d.status !== filters.status) return false;
        if (filters.type && d.type !== filters.type) return false;
        if (filters.search) {
            const search = filters.search.toLowerCase();
            return d.userName?.toLowerCase().includes(search) ||
                d.userEmail?.toLowerCase().includes(search);
        }
        return true;
    });

    if (loading) {
        return <div className="spinner" style={{ margin: '2rem auto' }}></div>;
    }

    return (
        <div className="animate-fadeIn">
            <h2 className="heading-2" style={{ marginBottom: 'var(--spacing-6)' }}>Manage Donations</h2>

            {/* Filters */}
            <div className="filters">
                <div className="filter-group">
                    <label className="filter-label">Search</label>
                    <input
                        type="text"
                        className="filter-input"
                        placeholder="Search by name or email..."
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    />
                </div>
                <div className="filter-group">
                    <label className="filter-label">Status</label>
                    <select
                        className="filter-input"
                        value={filters.status}
                        onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                    >
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="verified">Verified</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>
                <div className="filter-group">
                    <label className="filter-label">Type</label>
                    <select
                        className="filter-input"
                        value={filters.type}
                        onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
                    >
                        <option value="">All Types</option>
                        <option value="zakat">Zakat</option>
                        <option value="sadqah">Sadqah</option>
                        <option value="fitra">Fitra</option>
                        <option value="general">General</option>
                    </select>
                </div>
            </div>

            {/* Donations Table */}
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Donor</th>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Payment</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDonations.map((donation) => (
                            <tr key={donation.id}>
                                <td>{formatDate(donation.createdAt)}</td>
                                <td>
                                    <div>
                                        <div style={{ fontWeight: 500 }}>{donation.userName}</div>
                                        <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--neutral-500)' }}>
                                            {donation.userEmail}
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span className={`badge badge-${donation.type}`}>{donation.type}</span>
                                </td>
                                <td style={{ fontWeight: 600, color: 'var(--primary-600)' }}>
                                    {formatAmount(donation.amount)}
                                </td>
                                <td style={{ textTransform: 'capitalize' }}>{donation.paymentMethod}</td>
                                <td>
                                    <span className={`badge badge-${donation.status}`}>
                                        {donation.status}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
                                        {donation.status !== 'verified' && (
                                            <button
                                                onClick={() => updateStatus(donation.id, 'verified')}
                                                className="btn btn-sm btn-primary"
                                                title="Verify"
                                            >
                                                <FaCheckCircle />
                                            </button>
                                        )}
                                        {donation.status !== 'rejected' && (
                                            <button
                                                onClick={() => updateStatus(donation.id, 'rejected')}
                                                className="btn btn-sm btn-danger"
                                                title="Reject"
                                            >
                                                <FaTimesCircle />
                                            </button>
                                        )}
                                        {donation.status !== 'pending' && (
                                            <button
                                                onClick={() => updateStatus(donation.id, 'pending')}
                                                className="btn btn-sm btn-secondary"
                                                title="Set Pending"
                                            >
                                                <FaClock />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {filteredDonations.length === 0 && (
                    <div className="empty-state">
                        <p>No donations found</p>
                    </div>
                )}
            </div>
        </div>
    );
}

// Admin Campaigns Management
function AdminCampaigns() {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCampaign, setEditingCampaign] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        goalAmount: '',
        deadline: '',
        category: 'food',
        isActive: true
    });

    useEffect(() => {
        fetchCampaigns();
    }, []);

    const fetchCampaigns = async () => {
        try {
            const q = query(collection(db, 'campaigns'), orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);
            const campaignsList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                deadline: doc.data().deadline?.toDate?.() || new Date()
            }));
            setCampaigns(campaignsList);
        } catch (error) {
            console.error('Error fetching campaigns:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const campaignData = {
                title: formData.title,
                description: formData.description,
                goalAmount: parseFloat(formData.goalAmount),
                deadline: new Date(formData.deadline),
                category: formData.category,
                isActive: formData.isActive
            };

            if (editingCampaign) {
                await updateDoc(doc(db, 'campaigns', editingCampaign.id), campaignData);
                toast.success('Campaign updated successfully');
            } else {
                await addDoc(collection(db, 'campaigns'), {
                    ...campaignData,
                    collectedAmount: 0,
                    createdAt: serverTimestamp()
                });
                toast.success('Campaign created successfully');
            }

            setShowModal(false);
            setEditingCampaign(null);
            setFormData({ title: '', description: '', goalAmount: '', deadline: '', category: 'food', isActive: true });
            fetchCampaigns();
        } catch (error) {
            console.error('Error saving campaign:', error);
            toast.error('Failed to save campaign');
        }
    };

    const handleEdit = (campaign) => {
        setEditingCampaign(campaign);
        setFormData({
            title: campaign.title,
            description: campaign.description,
            goalAmount: campaign.goalAmount.toString(),
            deadline: new Date(campaign.deadline).toISOString().split('T')[0],
            category: campaign.category,
            isActive: campaign.isActive
        });
        setShowModal(true);
    };

    const handleDelete = async (campaignId) => {
        if (!window.confirm('Are you sure you want to delete this campaign?')) return;

        try {
            await deleteDoc(doc(db, 'campaigns', campaignId));
            toast.success('Campaign deleted');
            setCampaigns(prev => prev.filter(c => c.id !== campaignId));
        } catch (error) {
            console.error('Error deleting campaign:', error);
            toast.error('Failed to delete campaign');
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

    if (loading) {
        return <div className="spinner" style={{ margin: '2rem auto' }}></div>;
    }

    return (
        <div className="animate-fadeIn">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-6)' }}>
                <h2 className="heading-2">Manage Campaigns</h2>
                <button
                    onClick={() => { setEditingCampaign(null); setShowModal(true); }}
                    className="btn btn-primary"
                >
                    + New Campaign
                </button>
            </div>

            {/* Campaigns Table */}
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Campaign</th>
                            <th>Category</th>
                            <th>Goal</th>
                            <th>Collected</th>
                            <th>Progress</th>
                            <th>Deadline</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {campaigns.map((campaign) => {
                            const progress = campaign.goalAmount
                                ? ((campaign.collectedAmount || 0) / campaign.goalAmount) * 100
                                : 0;

                            return (
                                <tr key={campaign.id}>
                                    <td>
                                        <div style={{ fontWeight: 500 }}>{campaign.title}</div>
                                    </td>
                                    <td style={{ textTransform: 'capitalize' }}>{campaign.category}</td>
                                    <td>{formatAmount(campaign.goalAmount)}</td>
                                    <td style={{ color: 'var(--primary-600)', fontWeight: 600 }}>
                                        {formatAmount(campaign.collectedAmount || 0)}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
                                            <div style={{
                                                width: '60px',
                                                height: '6px',
                                                background: 'var(--neutral-200)',
                                                borderRadius: 'var(--radius-full)',
                                                overflow: 'hidden'
                                            }}>
                                                <div style={{
                                                    width: `${Math.min(progress, 100)}%`,
                                                    height: '100%',
                                                    background: 'var(--primary-500)'
                                                }}></div>
                                            </div>
                                            <span style={{ fontSize: 'var(--font-size-sm)' }}>{Math.round(progress)}%</span>
                                        </div>
                                    </td>
                                    <td>{formatDate(campaign.deadline)}</td>
                                    <td>
                                        <span className={`badge ${campaign.isActive ? 'badge-verified' : 'badge-rejected'}`}>
                                            {campaign.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
                                            <button
                                                onClick={() => handleEdit(campaign)}
                                                className="btn btn-sm btn-secondary"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(campaign.id)}
                                                className="btn btn-sm btn-danger"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {campaigns.length === 0 && (
                    <div className="empty-state">
                        <p>No campaigns found. Create your first campaign!</p>
                    </div>
                )}
            </div>

            {/* Campaign Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {editingCampaign ? 'Edit Campaign' : 'Create New Campaign'}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Title</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.title}
                                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-input"
                                        rows="3"
                                        value={formData.description}
                                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Goal Amount (PKR)</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.goalAmount}
                                        onChange={(e) => setFormData(prev => ({ ...prev, goalAmount: e.target.value }))}
                                        required
                                        min="1"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Deadline</label>
                                    <input
                                        type="date"
                                        className="form-input"
                                        value={formData.deadline}
                                        onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Category</label>
                                    <select
                                        className="form-input form-select"
                                        value={formData.category}
                                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                                    >
                                        <option value="food">Food</option>
                                        <option value="education">Education</option>
                                        <option value="medical">Medical</option>
                                        <option value="emergency">Emergency</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={formData.isActive}
                                            onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                                        />
                                        <span>Active Campaign</span>
                                    </label>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingCampaign ? 'Update' : 'Create'} Campaign
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

// Admin Users Management
function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
            const snapshot = await getDocs(q);

            const usersList = await Promise.all(
                snapshot.docs.map(async (docSnap) => {
                    const userData = { id: docSnap.id, ...docSnap.data() };

                    // Get donation count for user
                    const donationsQ = query(collection(db, 'donations'));
                    const donationsSnapshot = await getDocs(donationsQ);
                    const userDonations = donationsSnapshot.docs.filter(d => d.data().userId === docSnap.id);
                    const totalDonated = userDonations.reduce((sum, d) => sum + (d.data().amount || 0), 0);

                    return {
                        ...userData,
                        donationCount: userDonations.length,
                        totalDonated
                    };
                })
            );

            setUsers(usersList);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleAdmin = async (userId, currentRole) => {
        try {
            const newRole = currentRole === 'admin' ? 'user' : 'admin';
            await updateDoc(doc(db, 'users', userId), { role: newRole });
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
            toast.success(`User role updated to ${newRole}`);
        } catch (error) {
            console.error('Error updating role:', error);
            toast.error('Failed to update role');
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

    if (loading) {
        return <div className="spinner" style={{ margin: '2rem auto' }}></div>;
    }

    return (
        <div className="animate-fadeIn">
            <h2 className="heading-2" style={{ marginBottom: 'var(--spacing-6)' }}>Manage Users</h2>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Phone</th>
                            <th>Role</th>
                            <th>Donations</th>
                            <th>Total Donated</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td>
                                    <div>
                                        <div style={{ fontWeight: 500 }}>{user.name}</div>
                                        <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--neutral-500)' }}>
                                            {user.email}
                                        </div>
                                    </div>
                                </td>
                                <td>{user.phone || 'N/A'}</td>
                                <td>
                                    <span className={`badge ${user.role === 'admin' ? 'badge-zakat' : 'badge-general'}`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td>{user.donationCount}</td>
                                <td style={{ color: 'var(--primary-600)', fontWeight: 600 }}>
                                    {formatAmount(user.totalDonated)}
                                </td>
                                <td>
                                    <button
                                        onClick={() => toggleAdmin(user.id, user.role)}
                                        className={`btn btn-sm ${user.role === 'admin' ? 'btn-secondary' : 'btn-primary'}`}
                                    >
                                        {user.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// Main Admin Dashboard Component
export default function AdminDashboard() {
    const location = useLocation();
    const { userProfile } = useAuth();

    const sidebarLinks = [
        { path: '/admin', icon: <FaTachometerAlt />, label: 'Overview', exact: true },
        { path: '/admin/donations', icon: <FaDonate />, label: 'Donations' },
        { path: '/admin/campaigns', icon: <FaBullhorn />, label: 'Campaigns' },
        { path: '/admin/users', icon: <FaUsers />, label: 'Users' }
    ];

    const isActive = (path, exact = false) => {
        if (exact) return location.pathname === path;
        return location.pathname.startsWith(path);
    };

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className="sidebar">
                <div style={{
                    padding: 'var(--spacing-4)',
                    marginBottom: 'var(--spacing-4)',
                    background: 'var(--primary-50)',
                    borderRadius: 'var(--radius-lg)'
                }}>
                    <div style={{ fontWeight: 600, color: 'var(--primary-700)' }}>Admin Panel</div>
                    <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--neutral-500)' }}>
                        {userProfile?.name || 'Administrator'}
                    </div>
                </div>

                {sidebarLinks.map((link) => (
                    <Link
                        key={link.path}
                        to={link.path}
                        className={`sidebar-link ${isActive(link.path, link.exact) ? 'active' : ''}`}
                    >
                        {link.icon}
                        {link.label}
                    </Link>
                ))}
            </aside>

            {/* Main Content */}
            <main className="admin-content">
                <Routes>
                    <Route index element={<AdminOverview />} />
                    <Route path="donations" element={<AdminDonations />} />
                    <Route path="campaigns" element={<AdminCampaigns />} />
                    <Route path="users" element={<AdminUsers />} />
                </Routes>
            </main>
        </div>
    );
}
