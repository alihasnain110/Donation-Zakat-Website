import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaDownload, FaPrint, FaArrowLeft, FaHandHoldingHeart, FaCheckCircle, FaClock } from 'react-icons/fa';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function Receipt() {
    const { donationId } = useParams();
    const navigate = useNavigate();
    const { currentUser, userProfile, isAdmin } = useAuth();
    const receiptRef = useRef(null);

    const [donation, setDonation] = useState(null);
    const [donorInfo, setDonorInfo] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (donationId) {
            fetchDonation();
        }
    }, [donationId]);

    const fetchDonation = async () => {
        try {
            const donationDoc = await getDoc(doc(db, 'donations', donationId));

            if (!donationDoc.exists()) {
                toast.error('Donation not found');
                navigate('/dashboard');
                return;
            }

            const donationData = {
                id: donationDoc.id,
                ...donationDoc.data(),
                createdAt: donationDoc.data().createdAt?.toDate?.() || new Date()
            };

            // Check authorization
            if (donationData.userId !== currentUser.uid && !isAdmin) {
                toast.error('Not authorized to view this receipt');
                navigate('/dashboard');
                return;
            }

            setDonation(donationData);

            // Fetch donor info
            const userDoc = await getDoc(doc(db, 'users', donationData.userId));
            if (userDoc.exists()) {
                setDonorInfo(userDoc.data());
            }
        } catch (error) {
            console.error('Error fetching donation:', error);
            toast.error('Error loading receipt');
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
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownload = async () => {
        if (!receiptRef.current) return;

        try {
            const canvas = await html2canvas(receiptRef.current, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff'
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgWidth = 190;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
            pdf.save(`donation-receipt-${donationId.substring(0, 8)}.pdf`);

            toast.success('Receipt downloaded successfully!');
        } catch (error) {
            console.error('Error generating PDF:', error);
            toast.error('Failed to download receipt');
        }
    };

    if (loading) {
        return (
            <div className="loading-overlay">
                <div className="spinner spinner-lg"></div>
            </div>
        );
    }

    if (!donation) {
        return null;
    }

    return (
        <div className="page-container">
            <div className="container">
                <button
                    onClick={() => navigate(-1)}
                    className="btn btn-secondary"
                    style={{ marginBottom: 'var(--spacing-6)' }}
                >
                    <FaArrowLeft /> Back
                </button>

                {/* Receipt Actions */}
                <div className="receipt-actions" style={{ marginBottom: 'var(--spacing-6)' }}>
                    <button onClick={handlePrint} className="btn btn-outline">
                        <FaPrint /> Print Receipt
                    </button>
                    <button onClick={handleDownload} className="btn btn-primary">
                        <FaDownload /> Download PDF
                    </button>
                </div>

                {/* Receipt */}
                <div ref={receiptRef} className="receipt">
                    <div className="receipt-header">
                        <div className="receipt-logo">
                            <FaHandHoldingHeart />
                        </div>
                        <h1 className="receipt-title">Donation Receipt</h1>
                        <p className="receipt-subtitle">Donation & Zakat Foundation</p>
                    </div>

                    <div className="receipt-body">
                        {/* Receipt Number & Status */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 'var(--spacing-6)',
                            paddingBottom: 'var(--spacing-4)',
                            borderBottom: '2px dashed var(--neutral-200)'
                        }}>
                            <div>
                                <span style={{ color: 'var(--neutral-500)', fontSize: 'var(--font-size-sm)' }}>Receipt Number</span>
                                <div style={{ fontWeight: 700, fontSize: 'var(--font-size-lg)' }}>
                                    DON-{donationId.substring(0, 8).toUpperCase()}
                                </div>
                            </div>
                            <div>
                                {donation.status === 'verified' ? (
                                    <span className="badge badge-verified" style={{ padding: 'var(--spacing-2) var(--spacing-4)' }}>
                                        <FaCheckCircle /> Verified
                                    </span>
                                ) : (
                                    <span className="badge badge-pending" style={{ padding: 'var(--spacing-2) var(--spacing-4)' }}>
                                        <FaClock /> Pending Verification
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Amount */}
                        <div className="receipt-amount">
                            {formatAmount(donation.amount)}
                        </div>

                        {/* Details */}
                        <div className="receipt-row">
                            <span className="receipt-label">Donor Name</span>
                            <span className="receipt-value">{donorInfo?.name || 'N/A'}</span>
                        </div>

                        <div className="receipt-row">
                            <span className="receipt-label">Email</span>
                            <span className="receipt-value">{donation.userEmail}</span>
                        </div>

                        <div className="receipt-row">
                            <span className="receipt-label">Phone</span>
                            <span className="receipt-value">{donorInfo?.phone || 'N/A'}</span>
                        </div>

                        <div className="receipt-row">
                            <span className="receipt-label">Donation Type</span>
                            <span className="receipt-value" style={{ textTransform: 'capitalize' }}>{donation.type}</span>
                        </div>

                        <div className="receipt-row">
                            <span className="receipt-label">Category</span>
                            <span className="receipt-value" style={{ textTransform: 'capitalize' }}>{donation.category}</span>
                        </div>

                        <div className="receipt-row">
                            <span className="receipt-label">Payment Method</span>
                            <span className="receipt-value" style={{ textTransform: 'capitalize' }}>{donation.paymentMethod}</span>
                        </div>

                        <div className="receipt-row">
                            <span className="receipt-label">Date & Time</span>
                            <span className="receipt-value">{formatDate(donation.createdAt)}</span>
                        </div>
                    </div>

                    <div className="receipt-footer">
                        <p style={{ marginBottom: 'var(--spacing-2)' }}>
                            <strong>Thank you for your generous donation!</strong>
                        </p>
                        <p>
                            This receipt is computer generated and does not require a signature.
                        </p>
                        <p style={{ marginTop: 'var(--spacing-4)', fontSize: 'var(--font-size-xs)' }}>
                            For queries, contact: support@zakafoundation.org
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
