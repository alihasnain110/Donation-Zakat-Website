import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBGE6MI3NEOA-w2aOy3Dy4I1wBx6LJNqzw",
    authDomain: "donation-zakat-system.firebaseapp.com",
    projectId: "donation-zakat-system",
    storageBucket: "donation-zakat-system.firebasestorage.app",
    messagingSenderId: "962500435836",
    appId: "1:962500435836:web:a571ec80a41113a8258ef9",
    measurementId: "G-SGHVDJ76YW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
