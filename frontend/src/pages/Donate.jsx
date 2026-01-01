import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    FaMosque, FaHeart, FaDonate, FaGlobeAfrica,
    FaGraduationCap, FaUtensils, FaHospital,
    FaMoneyBillWave, FaUniversity, FaCreditCard,
    FaArrowRight, FaCheckCircle
} from 'react-icons/fa';
import { collection, addDoc, doc, getDoc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Donate() {
    const { currentUser, userProfile } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const campaignId = searchParams.get('campaign');

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [campaign, setCampaign] = useState(null);
    const [formData, setFormData] = useState({
        amount: '',
        type: '',
        category: '',
        paymentMethod: ''
    });
    const [customAmount, setCustomAmount] = useState(false);

    const donationTypes = [
        { id: 'zakat', name: 'Zakat', icon: <FaMosque />, description: 'Obligatory charity' },
        { id: 'sadqah', name: 'Sadqah', icon: <FaHeart />, description: 'Voluntary charity' },
        { id: 'fitra', name: 'Fitra', icon: <FaDonate />, description: 'Ramadan charity' },
        { id: 'general', name: 'General', icon: <FaGlobeAfrica />, description: 'General donation' }
    ];

    const categories = [
        { id: 'food', name: 'Food', icon: <FaUtensils />, description: 'Feed the hungry' },
        { id: 'education', name: 'Education', icon: <FaGraduationCap />, description: 'Support education' },
        { id: 'medical', name: 'Medical', icon: <FaHospital />, description: 'Healthcare assistance' }
    ];

    const paymentMethods = [
        { id: 'cash', name: 'Cash', icon: <FaMoneyBillWave />, description: 'Pay in cash' },
        { id: 'bank', name: 'Bank Transfer', icon: <FaUniversity />, description: 'Direct bank transfer' },
        { id: 'online', name: 'Online Payment', icon: <FaCreditCard />, description: 'Card or digital wallet' }
    ];

    const quickAmounts = [500, 1000, 2500, 5000, 10000, 25000];

    useEffect(() => {
        if (campaignId) {
            fetchCampaign();
        }
    }, [campaignId]);

    const fetchCampaign = async () => {
        try {
            const campaignDoc = await getDoc(doc(db, 'campaigns', campaignId));
            if (campaignDoc.exists()) {
                setCampaign({ id: campaignDoc.id, ...campaignDoc.data() });
            }
        } catch (error) {
            console.error('Error fetching campaign:', error);
        }
    };

    const handleTypeSelect = (type) => {
        setFormData(prev => ({ ...prev, type }));
    };

    const handleCategorySelect = (category) => {
        setFormData(prev => ({ ...prev, category }));
    };

    const handlePaymentSelect = (paymentMethod) => {
        setFormData(prev => ({ ...prev, paymentMethod }));
    };

    const handleAmountSelect = (amount) => {
        setFormData(prev => ({ ...prev, amount: amount.toString() }));
        setCustomAmount(false);
    };

    const handleAmountChange = (e) => {
        setFormData(prev => ({ ...prev, amount: e.target.value }));
        setCustomAmount(true);
    };

    const nextStep = () => {
        if (step === 1 && !formData.type) {
            toast.error('Please select a donation type');
            return;
        }
        if (step === 2 && !formData.category) {
            toast.error('Please select a category');
            return;
        }
        if (step === 3 && !formData.amount) {
            toast.error('Please enter an amount');
            return;
        }
        if (step === 4 && !formData.paymentMethod) {
            toast.error('Please select a payment method');
            return;
        }
        setStep(prev => prev + 1);
    };

    const prevStep = () => {
        setStep(prev => prev - 1);
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const donationData = {
                userId: currentUser.uid,
                userEmail: currentUser.email,
                amount: parseFloat(formData.amount),
                type: formData.type,
                category: formData.category,
                paymentMethod: formData.paymentMethod,
                campaignId: campaignId || null,
                status: 'pending',
                createdAt: serverTimestamp()
            };

            await addDoc(collection(db, 'donations'), donationData);

            // Update campaign collected amount if donation is for a campaign
            if (campaignId) {
                const campaignRef = doc(db, 'campaigns', campaignId);
                await updateDoc(campaignRef, {
                    collectedAmount: increment(parseFloat(formData.amount))
                });
            }

            toast.success('Donation submitted successfully!');
            setStep(6); // Success step
        } catch (error) {
            console.error('Error submitting donation:', error);
            toast.error('Failed to submit donation. Please try again.');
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

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="animate-fadeIn">
                        <h2 className="heading-3" style={{ marginBottom: 'var(--spacing-2)', textAlign: 'center' }}>
                            Select Donation Type
                        </h2>
                        <p style={{ color: 'var(--neutral-500)', textAlign: 'center', marginBottom: 'var(--spacing-8)' }}>
                            Choose the type of charity you wish to give
                        </p>

                        <div className="donation-types">
                            {donationTypes.map((type) => (
                                <div
                                    key={type.id}
                                    className={`donation-type-card ${formData.type === type.id ? 'selected' : ''}`}
                                    onClick={() => handleTypeSelect(type.id)}
                                >
                                    <div className="donation-type-icon">{type.icon}</div>
                                    <div className="donation-type-name">{type.name}</div>
                                    <p style={{ color: 'var(--neutral-500)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--spacing-1)' }}>
                                        {type.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 2:
                return (
                    <div className="animate-fadeIn">
                        <h2 className="heading-3" style={{ marginBottom: 'var(--spacing-2)', textAlign: 'center' }}>
                            Select Category
                        </h2>
                        <p style={{ color: 'var(--neutral-500)', textAlign: 'center', marginBottom: 'var(--spacing-8)' }}>
                            Choose where you want your donation to go
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-4)' }}>
                            {categories.map((cat) => (
                                <div
                                    key={cat.id}
                                    className={`donation-type-card ${formData.category === cat.id ? 'selected' : ''}`}
                                    onClick={() => handleCategorySelect(cat.id)}
                                >
                                    <div className="donation-type-icon">{cat.icon}</div>
                                    <div className="donation-type-name">{cat.name}</div>
                                    <p style={{ color: 'var(--neutral-500)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--spacing-1)' }}>
                                        {cat.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 3:
                return (
                    <div className="animate-fadeIn">
                        <h2 className="heading-3" style={{ marginBottom: 'var(--spacing-2)', textAlign: 'center' }}>
                            Enter Amount
                        </h2>
                        <p style={{ color: 'var(--neutral-500)', textAlign: 'center', marginBottom: 'var(--spacing-8)' }}>
                            Select or enter your donation amount
                        </p>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: 'var(--spacing-3)',
                            marginBottom: 'var(--spacing-6)'
                        }}>
                            {quickAmounts.map((amount) => (
                                <button
                                    key={amount}
                                    type="button"
                                    className={`btn ${formData.amount === amount.toString() && !customAmount ? 'btn-primary' : 'btn-outline'}`}
                                    onClick={() => handleAmountSelect(amount)}
                                >
                                    {formatAmount(amount)}
                                </button>
                            ))}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Or Enter Custom Amount</label>
                            <div style={{ position: 'relative' }}>
                                <span style={{
                                    position: 'absolute',
                                    left: '1rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    color: 'var(--neutral-500)',
                                    fontWeight: 600
                                }}>PKR</span>
                                <input
                                    type="number"
                                    value={formData.amount}
                                    onChange={handleAmountChange}
                                    className="form-input"
                                    placeholder="Enter amount"
                                    style={{ paddingLeft: '3.5rem' }}
                                    min="1"
                                />
                            </div>
                        </div>
                    </div>
                );

            case 4:
                return (
                    <div className="animate-fadeIn">
                        <h2 className="heading-3" style={{ marginBottom: 'var(--spacing-2)', textAlign: 'center' }}>
                            Payment Method
                        </h2>
                        <p style={{ color: 'var(--neutral-500)', textAlign: 'center', marginBottom: 'var(--spacing-8)' }}>
                            How would you like to pay?
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-4)' }}>
                            {paymentMethods.map((method) => (
                                <div
                                    key={method.id}
                                    className={`donation-type-card ${formData.paymentMethod === method.id ? 'selected' : ''}`}
                                    onClick={() => handlePaymentSelect(method.id)}
                                >
                                    <div className="donation-type-icon">{method.icon}</div>
                                    <div className="donation-type-name">{method.name}</div>
                                    <p style={{ color: 'var(--neutral-500)', fontSize: 'var(--font-size-sm)', marginTop: 'var(--spacing-1)' }}>
                                        {method.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 5:
                return (
                    <div className="animate-fadeIn">
                        <h2 className="heading-3" style={{ marginBottom: 'var(--spacing-2)', textAlign: 'center' }}>
                            Confirm Donation
                        </h2>
                        <p style={{ color: 'var(--neutral-500)', textAlign: 'center', marginBottom: 'var(--spacing-8)' }}>
                            Please review your donation details
                        </p>

                        <div className="card" style={{ maxWidth: '500px', margin: '0 auto' }}>
                            <div style={{
                                textAlign: 'center',
                                padding: 'var(--spacing-6)',
                                background: 'var(--primary-50)',
                                borderRadius: 'var(--radius-lg)',
                                marginBottom: 'var(--spacing-6)'
                            }}>
                                <div style={{
                                    fontSize: 'var(--font-size-4xl)',
                                    fontWeight: 800,
                                    color: 'var(--primary-600)'
                                }}>
                                    {formatAmount(parseFloat(formData.amount) || 0)}
                                </div>
                                <div style={{ color: 'var(--neutral-500)', marginTop: 'var(--spacing-1)' }}>
                                    Donation Amount
                                </div>
                            </div>

                            <div style={{ display: 'grid', gap: 'var(--spacing-4)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-3)', background: 'var(--neutral-50)', borderRadius: 'var(--radius-md)' }}>
                                    <span style={{ color: 'var(--neutral-500)' }}>Type</span>
                                    <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{formData.type}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-3)', background: 'var(--neutral-50)', borderRadius: 'var(--radius-md)' }}>
                                    <span style={{ color: 'var(--neutral-500)' }}>Category</span>
                                    <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{formData.category}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-3)', background: 'var(--neutral-50)', borderRadius: 'var(--radius-md)' }}>
                                    <span style={{ color: 'var(--neutral-500)' }}>Payment Method</span>
                                    <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{formData.paymentMethod}</span>
                                </div>
                                {campaign && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-3)', background: 'var(--primary-50)', borderRadius: 'var(--radius-md)' }}>
                                        <span style={{ color: 'var(--neutral-500)' }}>Campaign</span>
                                        <span style={{ fontWeight: 600, color: 'var(--primary-600)' }}>{campaign.title}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-3)', background: 'var(--neutral-50)', borderRadius: 'var(--radius-md)' }}>
                                    <span style={{ color: 'var(--neutral-500)' }}>Donor</span>
                                    <span style={{ fontWeight: 600 }}>{userProfile?.name || 'Anonymous'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 6:
                return (
                    <div className="animate-fadeIn" style={{ textAlign: 'center' }}>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            background: 'var(--primary-100)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto var(--spacing-6)'
                        }}>
                            <FaCheckCircle style={{ fontSize: '3rem', color: 'var(--primary-600)' }} />
                        </div>

                        <h2 className="heading-2" style={{ marginBottom: 'var(--spacing-2)' }}>
                            Thank You! 🎉
                        </h2>
                        <p style={{ color: 'var(--neutral-500)', marginBottom: 'var(--spacing-6)', maxWidth: '400px', margin: '0 auto var(--spacing-6)' }}>
                            Your donation of <strong>{formatAmount(parseFloat(formData.amount))}</strong> has been submitted successfully.
                            May Allah reward you abundantly.
                        </p>

                        <div style={{ display: 'flex', gap: 'var(--spacing-4)', justifyContent: 'center' }}>
                            <button onClick={() => navigate('/dashboard')} className="btn btn-primary btn-lg">
                                Go to Dashboard
                            </button>
                            <button onClick={() => { setStep(1); setFormData({ amount: '', type: '', category: '', paymentMethod: '' }); }} className="btn btn-secondary btn-lg">
                                Donate Again
                            </button>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="page-container">
            <div className="container">
                <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                    {/* Campaign Banner */}
                    {campaign && step !== 6 && (
                        <div style={{
                            background: 'var(--gradient-hero)',
                            borderRadius: 'var(--radius-xl)',
                            padding: 'var(--spacing-6)',
                            marginBottom: 'var(--spacing-8)',
                            color: 'white'
                        }}>
                            <h3 style={{ marginBottom: 'var(--spacing-2)' }}>Donating to: {campaign.title}</h3>
                            <p style={{ opacity: 0.9 }}>{campaign.description}</p>
                        </div>
                    )}

                    {/* Progress Steps */}
                    {step < 6 && (
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            marginBottom: 'var(--spacing-10)',
                            gap: 'var(--spacing-2)'
                        }}>
                            {[1, 2, 3, 4, 5].map((s) => (
                                <div
                                    key={s}
                                    style={{
                                        width: '60px',
                                        height: '6px',
                                        borderRadius: 'var(--radius-full)',
                                        background: s <= step ? 'var(--primary-500)' : 'var(--neutral-200)',
                                        transition: 'all var(--transition-base)'
                                    }}
                                />
                            ))}
                        </div>
                    )}

                    {/* Step Content */}
                    <div className="card" style={{ padding: 'var(--spacing-10)' }}>
                        {renderStep()}

                        {/* Navigation Buttons */}
                        {step < 6 && (
                            <div style={{
                                display: 'flex',
                                justifyContent: step > 1 ? 'space-between' : 'flex-end',
                                marginTop: 'var(--spacing-8)',
                                paddingTop: 'var(--spacing-6)',
                                borderTop: '1px solid var(--neutral-100)'
                            }}>
                                {step > 1 && (
                                    <button onClick={prevStep} className="btn btn-secondary">
                                        Back
                                    </button>
                                )}
                                {step < 5 ? (
                                    <button onClick={nextStep} className="btn btn-primary">
                                        Continue <FaArrowRight />
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleSubmit}
                                        className="btn btn-gold btn-lg"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></div>
                                        ) : (
                                            <>Confirm Donation</>
                                        )}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
