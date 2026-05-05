import { 
    auth, 
    db,
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    onAuthStateChanged,
    sendPasswordResetEmail,
    doc,
    setDoc
} from "../firebase-config.js";

// DOM Elements
const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const forgotPassword = document.getElementById('forgotPassword');

// Switch between login and signup tabs
loginTab.addEventListener('click', () => {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.classList.add('active');
    signupForm.classList.remove('active');
});

signupTab.addEventListener('click', () => {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.classList.add('active');
    loginForm.classList.remove('active');
});

// Login function
loginBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        alert('Please enter both email and password');
        return;
    }

    try {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.href = 'dashboard.html';
    } catch (error) {
        alert("Error: " + error.message);
    }
});

// Signup function
signupBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;

    if (!name || !email || !password || !confirmPassword) {
        alert('Please fill in all fields');
        return;
    }

    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create user record in Firestore
        await setDoc(doc(db, "users", user.uid), {
            name: name,
            email: email,
            balance: 0,
            completedTasks: [],
            createdAt: new Date()
        });

        alert("Account created! Redirecting to dashboard...");
        window.location.href = "dashboard.html";
    } catch (error) {
        alert("Error: " + error.message);
    }
});

// Forgot password
forgotPassword.addEventListener('click', async (e) => {
    e.preventDefault();
    const email = prompt('Please enter your email address:');
    if (email) {
        try {
            await sendPasswordResetEmail(auth, email);
            alert(`Password reset email sent to ${email}`);
        } catch (error) {
            alert("Error: " + error.message);
        }
    }
});

// Auto-redirect if already logged in
onAuthStateChanged(auth, (user) => {
    if (user) window.location.href = "dashboard.html";
});
