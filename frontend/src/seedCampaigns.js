// Run this file once to add sample campaigns
// Usage: Open browser console at http://localhost:5173 and paste this code

import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from './config/firebase';

const sampleCampaigns = [
    {
        title: "Feed 1000 Families This Winter",
        description: "Help us provide nutritious meals and ration packages to 1000 families affected by poverty. Your donation will include rice, flour, oil, and essential food items.",
        category: "food",
        goalAmount: 500000,
        collectedAmount: 125000,
        deadline: new Date('2025-03-31'),
        isActive: true,
        createdAt: Timestamp.now()
    },
    {
        title: "Education for 100 Orphans",
        description: "Support the education of 100 orphan children by providing school fees, books, uniforms, and supplies. Give them a chance for a brighter future.",
        category: "education",
        goalAmount: 300000,
        collectedAmount: 85000,
        deadline: new Date('2025-06-30'),
        isActive: true,
        createdAt: Timestamp.now()
    },
    {
        title: "Medical Aid for Cancer Patients",
        description: "Help cover treatment costs for underprivileged cancer patients who cannot afford chemotherapy and medication. Every rupee counts towards saving lives.",
        category: "medical",
        goalAmount: 1000000,
        collectedAmount: 350000,
        deadline: new Date('2025-04-30'),
        isActive: true,
        createdAt: Timestamp.now()
    },
    {
        title: "Emergency Flood Relief Fund",
        description: "Urgent assistance needed for flood-affected communities. Funds will provide shelter, clean water, food, and medical supplies to displaced families.",
        category: "emergency",
        goalAmount: 750000,
        collectedAmount: 200000,
        deadline: new Date('2025-02-28'),
        isActive: true,
        createdAt: Timestamp.now()
    }
];

export async function createSampleCampaigns() {
    console.log('Creating sample campaigns...');

    for (const campaign of sampleCampaigns) {
        try {
            const docRef = await addDoc(collection(db, 'campaigns'), campaign);
            console.log(`✅ Created: ${campaign.title} (ID: ${docRef.id})`);
        } catch (error) {
            console.error(`❌ Error creating ${campaign.title}:`, error);
        }
    }

    console.log('🎉 All campaigns created!');
}

// Auto-run when imported
createSampleCampaigns();
