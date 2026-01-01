import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaHandHoldingHeart, FaCalendarAlt, FaArrowRight } from 'react-icons/fa';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

export default function Campaigns() {
    const { currentUser } = useAuth();
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchCampaigns();
    }, []);

    const fetchCampaigns = async () => {
        try {
            // Simple query - filter only
            const q = query(
                collection(db, 'campaigns'),
                where('isActive', '==', true)
            );

            const snapshot = await getDocs(q);
            let campaignsList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                deadline: doc.data().deadline?.toDate?.() || new Date()
            }));

            // Sort on client side
            campaignsList = campaignsList.sort((a, b) => {
                const dateA = a.createdAt?.toDate?.() || new Date();
                const dateB = b.createdAt?.toDate?.() || new Date();
                return dateB - dateA;
            });

            setCampaigns(campaignsList);
        } catch (error) {
            console.error('Error fetching campaigns:', error);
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

    const filteredCampaigns = filter === 'all'
        ? campaigns
        : campaigns.filter(c => c.category === filter);

    const categories = ['all', 'food', 'education', 'medical', 'emergency'];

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
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-10)' }}>
                    <h1 className="heading-1" style={{ marginBottom: 'var(--spacing-4)' }}>
                        Active Campaigns
                    </h1>
                    <p style={{ color: 'var(--neutral-500)', maxWidth: '600px', margin: '0 auto' }}>
                        Support our ongoing initiatives and help us reach our goals. Every donation counts!
                    </p>
                </div>

                {/* Category Filter */}
                <div className="tabs" style={{ maxWidth: '600px', margin: '0 auto var(--spacing-10)' }}>
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            className={`tab ${filter === cat ? 'active' : ''}`}
                            onClick={() => setFilter(cat)}
                        >
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Campaigns Grid */}
                {filteredCampaigns.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📢</div>
                        <h3 className="empty-state-title">No Campaigns Found</h3>
                        <p className="empty-state-text">
                            {filter === 'all'
                                ? 'There are no active campaigns at the moment. Check back later!'
                                : `No ${filter} campaigns available right now.`}
                        </p>
                    </div>
                ) : (
                    <div className="campaign-grid">
                        {filteredCampaigns.map((campaign) => {
                            const progress = campaign.goalAmount
                                ? ((campaign.collectedAmount || 0) / campaign.goalAmount) * 100
                                : 0;
                            const isExpired = new Date(campaign.deadline) < new Date();

                            return (
                                <div key={campaign.id} className="campaign-card">
                                    <div className="campaign-image">
                                        <FaHandHoldingHeart style={{
                                            fontSize: '4rem',
                                            color: 'white',
                                            opacity: 0.8,
                                            zIndex: 1,
                                            position: 'relative'
                                        }} />
                                        <span className="campaign-category">{campaign.category}</span>
                                    </div>

                                    <div className="campaign-body">
                                        <h3 className="campaign-title">{campaign.title}</h3>
                                        <p className="campaign-description">{campaign.description}</p>

                                        <div className="campaign-deadline">
                                            <FaCalendarAlt />
                                            <span>
                                                {isExpired
                                                    ? <span style={{ color: 'var(--error)' }}>Campaign ended</span>
                                                    : `Ends ${formatDate(campaign.deadline)}`
                                                }
                                            </span>
                                        </div>

                                        <div className="campaign-progress">
                                            <div className="progress-bar">
                                                <div
                                                    className="progress-fill"
                                                    style={{ width: `${Math.min(progress, 100)}%` }}
                                                ></div>
                                            </div>
                                            <div className="campaign-stats">
                                                <span>
                                                    <strong>{formatAmount(campaign.collectedAmount || 0)}</strong> raised
                                                </span>
                                                <span>
                                                    {Math.round(progress)}% of <strong>{formatAmount(campaign.goalAmount)}</strong>
                                                </span>
                                            </div>
                                        </div>

                                        {!isExpired && (
                                            <Link
                                                to={currentUser ? `/donate?campaign=${campaign.id}` : '/login'}
                                                className="btn btn-primary"
                                                style={{ width: '100%' }}
                                            >
                                                Donate Now <FaArrowRight />
                                            </Link>
                                        )}

                                        {progress >= 100 && (
                                            <div style={{
                                                textAlign: 'center',
                                                padding: 'var(--spacing-3)',
                                                background: 'var(--primary-50)',
                                                borderRadius: 'var(--radius-md)',
                                                color: 'var(--primary-700)',
                                                fontWeight: 600
                                            }}>
                                                🎉 Goal Reached! Thank you!
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
