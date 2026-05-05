import { 
    auth, 
    db, 
    onAuthStateChanged,
    doc,
    getDoc,
    updateDoc,
    increment,
    collection,
    addDoc
} from "../firebase-config.js";

// DOM Elements
const withdrawBtn = document.getElementById('withdrawBtn');
const depositBtn = document.getElementById('depositBtn');
const withdrawModal = document.getElementById('withdrawModal');
const closeWithdrawModal = document.getElementById('closeWithdrawModal');
const cancelWithdraw = document.getElementById('cancelWithdraw');
const confirmWithdraw = document.getElementById('confirmWithdraw');
const depositModal = document.getElementById('depositModal');
const closeDepositModal = document.getElementById('closeDepositModal');
const cancelDeposit = document.getElementById('cancelDeposit');
const confirmDeposit = document.getElementById('confirmDeposit');
const profileBtn = document.getElementById('profileBtn');
const balanceDisplay = document.querySelector('.balance');

// Auth State Check
onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "auth.html";
        return;
    }

    // Fetch user data
    try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            const data = userSnap.data();
            balanceDisplay.textContent = `₹${data.balance.toFixed(2)}`;
            // Update other stats if they exist in DOM
            const earnedAmount = document.getElementById('earnedAmount');
            if (earnedAmount) earnedAmount.textContent = `₹${data.totalEarned || 0}`;
        }
    } catch (error) {
        console.error("Error fetching user data:", error);
    }
});

// Withdraw button click
withdrawBtn?.addEventListener('click', () => {
    withdrawModal.style.display = 'flex';
});

// Deposit button click
depositBtn?.addEventListener('click', () => {
    depositModal.style.display = 'flex';
});

// Close modals
closeWithdrawModal?.addEventListener('click', () => withdrawModal.style.display = 'none');
cancelWithdraw?.addEventListener('click', () => withdrawModal.style.display = 'none');
closeDepositModal?.addEventListener('click', () => depositModal.style.display = 'none');
cancelDeposit?.addEventListener('click', () => depositModal.style.display = 'none');

// Confirm withdrawal
confirmWithdraw?.addEventListener('click', async () => {
    const amount = parseFloat(document.getElementById('withdrawAmount').value);
    const method = document.getElementById('withdrawMethod').value;
    const accountNumber = document.getElementById('accountNumber').value;
    const accountName = document.getElementById('accountName').value;

    if (!amount || amount < 500) {
        alert('Minimum withdrawal amount is ₹500');
        return;
    }

    if (!method) {
        alert('Please select a payment method');
        return;
    }

    if (!accountNumber || !accountName) {
        alert('Please enter account details');
        return;
    }

    try {
        await addDoc(collection(db, "withdrawals"), {
            userId: auth.currentUser.uid,
            amount: amount,
            method: method,
            accountNumber: accountNumber,
            accountName: accountName,
            status: "pending",
            timestamp: new Date()
        });
        
        alert(`Withdrawal request of ₹${amount} via ${method} has been submitted.`);
        withdrawModal.style.display = 'none';
        
        // Reset form
        document.getElementById('withdrawAmount').value = '';
        document.getElementById('withdrawMethod').value = '';
        document.getElementById('accountNumber').value = '';
        document.getElementById('accountName').value = '';
    } catch (error) {
        alert("Error: " + error.message);
    }
});

// Confirm deposit
confirmDeposit?.addEventListener('click', async () => {
    const amount = parseFloat(document.getElementById('depositAmount').value);
    const method = document.getElementById('depositMethod').value;
    const accountName = document.getElementById('accountNameDeposit').value;
    const accountNumber = document.getElementById('accountNumberDeposit').value;
    const transactionId = document.getElementById('transactionId').value;
    const screenshot = document.getElementById('screenshot').files[0];

    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }

    if (!method) {
        alert('Please select a payment method');
        return;
    }

    if (!accountName || !accountNumber || !transactionId) {
        alert('Please fill in all required fields');
        return;
    }

    if (!screenshot) {
        alert('Please upload a screenshot proof');
        return;
    }

    try {
        // In a real app, you'd upload the screenshot to Firebase Storage here
        await addDoc(collection(db, "deposits"), {
            userId: auth.currentUser.uid,
            amount: amount,
            method: method,
            accountName: accountName,
            accountNumber: accountNumber,
            transactionId: transactionId,
            status: "pending",
            timestamp: new Date()
        });

        alert('Deposit request submitted successfully. It will be processed after verification.');
        depositModal.style.display = 'none';
    } catch (error) {
        alert("Error: " + error.message);
    }
});

// Profile button click
profileBtn?.addEventListener('click', () => {
    window.location.href = 'profile.html';
});

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === withdrawModal) withdrawModal.style.display = 'none';
    if (e.target === depositModal) depositModal.style.display = 'none';
});
