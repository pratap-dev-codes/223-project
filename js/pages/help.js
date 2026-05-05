import { auth, onAuthStateChanged, db, doc, getDoc } from "../firebase-config.js";

// DOM Elements
const balanceDisplay = document.querySelector('.balance');
const faqQuestions = document.querySelectorAll('.faq-question');

// Auth State Check
onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "auth.html";
        return;
    }

    // Fetch user data for balance
    try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            const data = userSnap.data();
            if (balanceDisplay) balanceDisplay.textContent = `₹${data.balance.toFixed(2)}`;
        }
    } catch (error) {
        console.error("Error fetching user data:", error);
    }
});

// FAQ Accordion Functionality
faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
        const answer = question.nextElementSibling;
        const isActive = question.classList.contains('active');
        
        // Close all answers first
        document.querySelectorAll('.faq-answer').forEach(ans => {
            ans.style.maxHeight = null;
        });
        document.querySelectorAll('.faq-question').forEach(q => {
            q.classList.remove('active');
        });
        
        // Open current if wasn't active
        if (!isActive) {
            question.classList.add('active');
            answer.style.maxHeight = answer.scrollHeight + 'px';
        }
    });
});

// Auto-open first FAQ item
if (faqQuestions.length > 0) {
    faqQuestions[0].classList.add('active');
    faqQuestions[0].nextElementSibling.style.maxHeight = 
        faqQuestions[0].nextElementSibling.scrollHeight + 'px';
}
