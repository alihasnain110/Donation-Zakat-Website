import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaHandHoldingHeart, FaUsers, FaDonate, FaGlobeAfrica, FaMosque, FaGraduationCap, FaHeart, FaArrowRight } from 'react-icons/fa';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

export default function Home() {
    const { currentUser } = useAuth();
    const [stats, setStats] = useState({
        totalDonations: 0,
        totalDonors: 0,
        activeCampaigns: 0,
        totalAmount: 0
    });
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch donations stats
            const donationsSnapshot = await getDocs(collection(db, 'donations'));
            let totalAmount = 0;
            const uniqueDonors = new Set();

            donationsSnapshot.docs.forEach(doc => {
                const data = doc.data();
                if (data.status === 'verified') {
                    totalAmount += data.amount || 0;
                }
                uniqueDonors.add(data.userId);
            });

            // Fetch active campaigns
            const campaignsQuery = query(
                collection(db, 'campaigns'),
                where('isActive', '==', true)
            );
            const campaignsSnapshot = await getDocs(campaignsQuery);
            const campaignsList = campaignsSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            setStats({
                totalDonations: donationsSnapshot.size,
                totalDonors: uniqueDonors.size,
                activeCampaigns: campaignsSnapshot.size,
                totalAmount
            });

            setCampaigns(campaignsList.slice(0, 3));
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

    return (
        <div>
            {/* Hero Section */}
            <section className="hero">
                {/* Animated wave overlay */}
                <div className="hero-wave"></div>

                <div className="container">
                    <div className="hero-content">
                        <h1 className="hero-title animate-slideUp">
                            Transform Lives Through<br />Your Generosity
                        </h1>
                        <p className="hero-subtitle">
                            Join thousands of donors in supporting those in need. Your Zakat, Sadqah, and donations
                            help build a better tomorrow for communities across the nation.
                        </p>
                        <div style={{ display: 'flex', gap: 'var(--spacing-4)', justifyContent: 'center', flexWrap: 'wrap' }}>
                            {currentUser ? (
                                <Link to="/donate" className="btn btn-gold btn-lg">
                                    <FaHandHoldingHeart />
                                    Donate Now
                                </Link>
                            ) : (
                                <>
                                    <Link to="/signup" className="btn btn-gold btn-lg">
                                        <FaHandHoldingHeart />
                                        Start Giving
                                    </Link>
                                    <Link to="/login" className="btn btn-secondary btn-lg" style={{ background: 'white' }}>
                                        Sign In
                                    </Link>
                                </>
                            )}
                        </div>

                        <div className="hero-stats">
                            <div className="hero-stat animate-fadeIn">
                                <div className="hero-stat-value">{formatAmount(stats.totalAmount)}</div>
                                <div className="hero-stat-label">Total Collected</div>
                            </div>
                            <div className="hero-stat animate-fadeIn" style={{ animationDelay: '0.1s' }}>
                                <div className="hero-stat-value">{stats.totalDonors}</div>
                                <div className="hero-stat-label">Generous Donors</div>
                            </div>
                            <div className="hero-stat animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                                <div className="hero-stat-value">{stats.activeCampaigns}</div>
                                <div className="hero-stat-label">Active Campaigns</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Donation Types Section */}
            <section className="page-container">
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-12)' }}>
                        <h2 className="heading-1" style={{ marginBottom: 'var(--spacing-4)' }}>
                            Types of Giving
                        </h2>
                        <p style={{ color: 'var(--neutral-500)', maxWidth: '600px', margin: '0 auto' }}>
                            Choose the type of donation that aligns with your intentions
                        </p>
                    </div>

                    <div className="dashboard-grid">
                        <div className="stat-card" style={{ textAlign: 'center' }}>
                            <div className="stat-card-icon" style={{ margin: '0 auto var(--spacing-4)', background: 'var(--primary-100)' }}>
                                <FaMosque />
                            </div>
                            <h3 className="heading-4">Zakat</h3>
                            <p style={{ color: 'var(--neutral-500)', marginTop: 'var(--spacing-2)' }}>
                                Obligatory charity for Muslims, calculated as 2.5% of savings
                            </p>
                        </div>

                        <div className="stat-card" style={{ textAlign: 'center' }}>
                            <div className="stat-card-icon" style={{ margin: '0 auto var(--spacing-4)', background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
                                <FaHeart />
                            </div>
                            <h3 className="heading-4">Sadqah</h3>
                            <p style={{ color: 'var(--neutral-500)', marginTop: 'var(--spacing-2)' }}>
                                Voluntary charitable giving to please Allah and help those in need
                            </p>
                        </div>

                        <div className="stat-card" style={{ textAlign: 'center' }}>
                            <div className="stat-card-icon" style={{ margin: '0 auto var(--spacing-4)', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                                <FaDonate />
                            </div>
                            <h3 className="heading-4">Fitra</h3>
                            <p style={{ color: 'var(--neutral-500)', marginTop: 'var(--spacing-2)' }}>
                                Charity given during Ramadan before Eid prayers
                            </p>
                        </div>

                        <div className="stat-card" style={{ textAlign: 'center' }}>
                            <div className="stat-card-icon" style={{ margin: '0 auto var(--spacing-4)', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                                <FaGlobeAfrica />
                            </div>
                            <h3 className="heading-4">General</h3>
                            <p style={{ color: 'var(--neutral-500)', marginTop: 'var(--spacing-2)' }}>
                                General donations for any cause or emergency relief
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section style={{ background: 'white', padding: 'var(--spacing-16) 0' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-12)' }}>
                        <h2 className="heading-1" style={{ marginBottom: 'var(--spacing-4)' }}>
                            Where Your Donations Go
                        </h2>
                        <p style={{ color: 'var(--neutral-500)', maxWidth: '600px', margin: '0 auto' }}>
                            We ensure your contributions make the maximum impact across these categories
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-6)' }}>
                        <div className="card" style={{ borderLeft: '4px solid var(--primary-500)' }}>
                            <FaGraduationCap style={{ fontSize: '2rem', color: 'var(--primary-500)', marginBottom: 'var(--spacing-4)' }} />
                            <h3 className="heading-4">Education</h3>
                            <p style={{ color: 'var(--neutral-500)', marginTop: 'var(--spacing-2)' }}>
                                Help underprivileged children access quality education, books, and school supplies
                            </p>
                        </div>

                        <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
                            <FaHeart style={{ fontSize: '2rem', color: '#ef4444', marginBottom: 'var(--spacing-4)' }} />
                            <h3 className="heading-4">Medical</h3>
                            <p style={{ color: 'var(--neutral-500)', marginTop: 'var(--spacing-2)' }}>
                                Provide medical assistance, surgeries, and treatments for those who cannot afford healthcare
                            </p>
                        </div>

                        <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
                            <FaDonate style={{ fontSize: '2rem', color: '#f59e0b', marginBottom: 'var(--spacing-4)' }} />
                            <h3 className="heading-4">Food</h3>
                            <p style={{ color: 'var(--neutral-500)', marginTop: 'var(--spacing-2)' }}>
                                Feed hungry families with nutritious meals and ration packages
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Active Campaigns */}
            {campaigns.length > 0 && (
                <section className="page-container">
                    <div className="container">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-8)' }}>
                            <div>
                                <h2 className="heading-1" style={{ marginBottom: 'var(--spacing-2)' }}>
                                    Active Campaigns
                                </h2>
                                <p style={{ color: 'var(--neutral-500)' }}>
                                    Support our ongoing initiatives
                                </p>
                            </div>
                            <Link to="/campaigns" className="btn btn-outline">
                                View All <FaArrowRight />
                            </Link>
                        </div>

                        <div className="campaign-grid">
                            {campaigns.map((campaign) => {
                                const progress = campaign.goalAmount ? (campaign.collectedAmount / campaign.goalAmount) * 100 : 0;
                                return (
                                    <div key={campaign.id} className="campaign-card">
                                        <div className="campaign-image">
                                            <FaHandHoldingHeart style={{ fontSize: '4rem', color: 'white', opacity: 0.8, zIndex: 1 }} />
                                            <span className="campaign-category">{campaign.category}</span>
                                        </div>
                                        <div className="campaign-body">
                                            <h3 className="campaign-title">{campaign.title}</h3>
                                            <p className="campaign-description">{campaign.description}</p>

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
                                                        Goal: <strong>{formatAmount(campaign.goalAmount)}</strong>
                                                    </span>
                                                </div>
                                            </div>

                                            <Link
                                                to={currentUser ? `/donate?campaign=${campaign.id}` : '/login'}
                                                className="btn btn-primary"
                                                style={{ width: '100%' }}
                                            >
                                                Donate to Campaign
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* CTA Section */}
            <section style={{
                background: 'var(--gradient-hero)',
                padding: 'var(--spacing-16) 0',
                marginTop: 'var(--spacing-8)'
            }}>
                <div className="container">
                    <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
                        <h2 style={{ fontSize: 'var(--font-size-4xl)', fontWeight: 700, color: 'white', marginBottom: 'var(--spacing-4)' }}>
                            Ready to Make a Difference?
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.9)', marginBottom: 'var(--spacing-6)' }}>
                            Your donation can change lives. Join our community of generous donors today.
                        </p>
                        <Link to={currentUser ? '/donate' : '/signup'} className="btn btn-gold btn-lg">
                            {currentUser ? 'Donate Now' : 'Get Started'} <FaArrowRight />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{
                background: 'var(--neutral-900)',
                color: 'var(--neutral-400)',
                padding: 'var(--spacing-10) 0',
                textAlign: 'center'
            }}>
                <div className="container">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--spacing-2)', marginBottom: 'var(--spacing-4)' }}>
                        <FaHandHoldingHeart style={{ fontSize: '1.5rem', color: 'var(--primary-400)' }} />
                        <span style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700, color: 'white' }}>Donation & Zakat Foundation</span>
                    </div>
                    <p style={{ fontSize: 'var(--font-size-sm)' }}>
                        © 2024 Donation & Zakat Management System. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}
