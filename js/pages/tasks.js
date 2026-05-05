import { 
    auth, 
    db, 
    onAuthStateChanged,
    doc,
    getDoc,
    collection,
    addDoc,
    storage,
    ref,
    uploadBytes,
    getDownloadURL
} from "../firebase-config.js";

// DOM Elements
const taskModal = document.getElementById('taskModal');
const closeTaskModal = document.getElementById('closeTaskModal');
const cancelTask = document.getElementById('cancelTask');
const submitTask = document.getElementById('submitTask');
const startTaskBtns = document.querySelectorAll('.start-task');
const filterBtns = document.querySelectorAll('.filter-btn');
const balanceDisplay = document.querySelector('.balance');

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

// Open task modal when clicking on Start Task
startTaskBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        taskModal.style.display = 'flex';
    });
});

// Close task modal
closeTaskModal?.addEventListener('click', () => taskModal.style.display = 'none');
cancelTask?.addEventListener('click', () => taskModal.style.display = 'none');

// Submit task
submitTask?.addEventListener('click', async () => {
    const file = document.getElementById('taskScreenshot').files[0];
    const notes = document.getElementById('taskNotes').value;
    
    if (!file) {
        alert('Please upload a screenshot as proof');
        return;
    }

    try {
        // 1. Upload screenshot
        const storageRef = ref(storage, `proofs/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        const proofUrl = await getDownloadURL(storageRef);

        // 2. Save submission to Firestore
        await addDoc(collection(db, "submissions"), {
            userId: auth.currentUser.uid,
            taskId: "DUMMY_TASK_ID", // This should be dynamic based on selected task
            proofUrl: proofUrl,
            notes: notes,
            status: "pending",
            timestamp: new Date()
        });
        
        alert('Task submitted successfully! It will be reviewed shortly.');
        taskModal.style.display = 'none';
        
        // Reset form
        document.getElementById('taskScreenshot').value = '';
        document.getElementById('taskNotes').value = '';
    } catch (error) {
        alert("Error submitting task: " + error.message);
    }
});

// Filter tasks
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        // Filter logic here
    });
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === taskModal) taskModal.style.display = 'none';
});
