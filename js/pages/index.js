import { auth, onAuthStateChanged } from "../firebase-config.js";

// Redirect logic
onAuthStateChanged(auth, (user) => {
    if (user) {
        window.location.href = "dashboard.html";
    } else {
        window.location.href = "auth.html";
    }
});
