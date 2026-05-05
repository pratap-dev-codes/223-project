import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, getDocs, updateDoc, increment } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// Your Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyABxcfIoLd9ZfaUaxh3qb9M2tPMbpen7C0",
    authDomain: "khudkamao0.firebaseapp.com",
    databaseURL: "https://khudkamao0-default-rtdb.firebaseio.com",
    projectId: "khudkamao0",
    storageBucket: "khudkamao0.appspot.com",
    messagingSenderId: "543074913573",
    appId: "1:543074913573:web:ea6c7c6f6108500ac45ecc",
    measurementId: "G-LYBCVYXP2R"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { 
    app, auth, db, storage, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    onAuthStateChanged, 
    signOut,
    sendPasswordResetEmail,
    doc, setDoc, getDoc, collection, addDoc, query, where, getDocs, updateDoc, increment,
    ref, uploadBytes, getDownloadURL
};
