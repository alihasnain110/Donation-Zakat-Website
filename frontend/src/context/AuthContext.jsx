import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    async function signup(email, password, name, phone) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Check if email contains "admin".

        const hasAdminInEmail = email.toLowerCase().includes('admin');

        let userRole = 'user'; // Default role is user.

        if (hasAdminInEmail) {

            // Check if any admin already exists in the database.

            const adminQuery = query(collection(db, 'users'), where('role', '==', 'admin'));
            const adminSnapshot = await getDocs(adminQuery);

            // Only make admin if NO admin exists yet (first admin only!)
            if (adminSnapshot.empty) {
                userRole = 'admin';
            }
            // If admin already exists, userRole stays 'user'
        }

        // Create user profile data
        const profileData = {
            name,
            email,
            phone,
            role: userRole,
            createdAt: new Date()
        };

        // Save to Firestore
        await setDoc(doc(db, 'users', user.uid), profileData);

        // IMPORTANT: Update local state immediately so UI reflects admin status without refresh
        setUserProfile({ id: user.uid, ...profileData });

        return userCredential;
    }

    async function login(email, password) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);

        // Fetch and set user profile immediately so admin status is available right away
        await fetchUserProfile(userCredential.user.uid);

        return userCredential;
    }

    function logout() {
        return signOut(auth);
    }

    async function fetchUserProfile(uid) {
        try {
            const userDoc = await getDoc(doc(db, 'users', uid));
            if (userDoc.exists()) {
                const profileData = { id: userDoc.id, ...userDoc.data() };
                console.log('User Profile Loaded:', profileData);
                console.log('User Role:', profileData.role);
                console.log('Is Admin:', profileData.role === 'admin');
                setUserProfile(profileData);
            } else {
                console.log('No user profile found for uid:', uid);
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
        }
    }

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setCurrentUser(user);
            if (user) {
                await fetchUserProfile(user.uid);
            } else {
                setUserProfile(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const value = {
        currentUser,
        userProfile,
        signup,
        login,
        logout,
        isAdmin: userProfile?.role === 'admin'
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
