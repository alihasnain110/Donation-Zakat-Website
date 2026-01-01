const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// ============ Firebase Admin Setup (Optional) ============
let admin = null;
let db = null;

// Try to initialize Firebase Admin if service account key exists
try {
    const fs = require('fs');
    const path = require('path');
    const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');

    if (fs.existsSync(serviceAccountPath)) {
        admin = require('firebase-admin');
        const serviceAccount = require('./serviceAccountKey.json');

        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            databaseURL: process.env.FIREBASE_DATABASE_URL
        });

        db = admin.firestore();
        console.log('✅ Firebase Admin SDK initialized successfully');
    } else {
        console.log('⚠️ serviceAccountKey.json not found - Running in limited mode');
        console.log('   The frontend can still work with Firebase directly.');
        console.log('   To enable backend admin features, add your Firebase service account key.');
    }
} catch (error) {
    console.log('⚠️ Firebase Admin initialization failed:', error.message);
    console.log('   Running in limited mode. Frontend can still work with Firebase directly.');
}

// ============ Middleware ============

// Verify Token Middleware (only works if Firebase Admin is initialized)
const verifyToken = async (req, res, next) => {
    if (!admin) {
        return res.status(503).json({
            error: 'Backend admin features not configured',
            message: 'Please add serviceAccountKey.json to enable admin features'
        });
    }

    try {
        const token = req.headers.authorization?.split('Bearer ')[1];
        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = decodedToken;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }
};

// Check Admin Middleware
const checkAdmin = async (req, res, next) => {
    if (!db) {
        return res.status(503).json({ error: 'Database not configured' });
    }

    try {
        const userDoc = await db.collection('users').doc(req.user.uid).get();
        if (!userDoc.exists || userDoc.data().role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        next();
    } catch (error) {
        return res.status(500).json({ error: 'Error checking admin status' });
    }
};

// ============ PUBLIC ROUTES ============

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Server is running',
        firebaseAdmin: admin ? 'Connected' : 'Not configured',
        timestamp: new Date().toISOString()
    });
});

// API Info endpoint
app.get('/api', (req, res) => {
    res.json({
        name: 'Donation & Zakat Management API',
        version: '1.0.0',
        status: 'running',
        firebaseAdmin: admin ? 'enabled' : 'disabled',
        endpoints: {
            health: 'GET /api/health',
            donations: admin ? 'Available' : 'Use frontend Firebase directly',
            campaigns: admin ? 'Available' : 'Use frontend Firebase directly',
            users: admin ? 'Available' : 'Use frontend Firebase directly'
        }
    });
});

// ============ PROTECTED ROUTES (Only work with Firebase Admin) ============

if (admin && db) {
    // Get current user profile
    app.get('/api/users/profile', verifyToken, async (req, res) => {
        try {
            const userDoc = await db.collection('users').doc(req.user.uid).get();
            if (!userDoc.exists) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json({ id: userDoc.id, ...userDoc.data() });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Create user profile after signup
    app.post('/api/users/profile', verifyToken, async (req, res) => {
        try {
            const { name, phone } = req.body;
            const userData = {
                name,
                email: req.user.email,
                phone,
                role: 'user',
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            };
            await db.collection('users').doc(req.user.uid).set(userData);
            res.json({ id: req.user.uid, ...userData });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get all users (Admin only)
    app.get('/api/users', verifyToken, checkAdmin, async (req, res) => {
        try {
            const usersSnapshot = await db.collection('users').get();
            const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Create new donation
    app.post('/api/donations', verifyToken, async (req, res) => {
        try {
            const { amount, type, category, paymentMethod, campaignId } = req.body;

            const donationData = {
                userId: req.user.uid,
                userEmail: req.user.email,
                amount: parseFloat(amount),
                type,
                category,
                paymentMethod,
                campaignId: campaignId || null,
                status: 'pending',
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            };

            const docRef = await db.collection('donations').add(donationData);

            if (campaignId) {
                const campaignRef = db.collection('campaigns').doc(campaignId);
                await campaignRef.update({
                    collectedAmount: admin.firestore.FieldValue.increment(parseFloat(amount))
                });
            }

            res.json({ id: docRef.id, ...donationData });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get user's donations
    app.get('/api/donations/user', verifyToken, async (req, res) => {
        try {
            const donationsSnapshot = await db.collection('donations')
                .where('userId', '==', req.user.uid)
                .orderBy('createdAt', 'desc')
                .get();

            const donations = donationsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            res.json(donations);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get all donations (Admin only)
    app.get('/api/donations', verifyToken, checkAdmin, async (req, res) => {
        try {
            const donationsSnapshot = await db.collection('donations').orderBy('createdAt', 'desc').get();
            const donations = donationsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            res.json(donations);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Update donation status (Admin only)
    app.patch('/api/donations/:id/status', verifyToken, checkAdmin, async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            await db.collection('donations').doc(id).update({
                status,
                verifiedAt: status === 'verified' ? admin.firestore.FieldValue.serverTimestamp() : null,
                verifiedBy: status === 'verified' ? req.user.uid : null
            });

            res.json({ message: 'Status updated successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Get all campaigns
    app.get('/api/campaigns', async (req, res) => {
        try {
            const campaignsSnapshot = await db.collection('campaigns')
                .where('isActive', '==', true)
                .orderBy('createdAt', 'desc')
                .get();

            const campaigns = campaignsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            res.json(campaigns);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Create campaign (Admin only)
    app.post('/api/campaigns', verifyToken, checkAdmin, async (req, res) => {
        try {
            const { title, description, goalAmount, deadline, category } = req.body;

            const campaignData = {
                title,
                description,
                goalAmount: parseFloat(goalAmount),
                collectedAmount: 0,
                deadline: new Date(deadline),
                category,
                isActive: true,
                createdBy: req.user.uid,
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            };

            const docRef = await db.collection('campaigns').add(campaignData);
            res.json({ id: docRef.id, ...campaignData });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
}

// ============ 404 Handler ============
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.method} ${req.path} not found`
    });
});

// ============ Start Server ============
app.listen(PORT, () => {
    console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📋 API Info: http://localhost:${PORT}/api`);
    console.log(`❤️ Health Check: http://localhost:${PORT}/api/health\n`);
});
