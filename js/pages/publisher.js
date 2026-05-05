import { 
    auth, 
    db, 
    onAuthStateChanged,
    doc,
    getDoc,
    collection,
    addDoc,
    query,
    where,
    getDocs
} from "../firebase-config.js";

// DOM Elements
const createTaskBtn = document.getElementById('createTaskBtn');
const switchToUserBtn = document.getElementById('switchToUserBtn');
const activeTasksTab = document.getElementById('activeTasksTab');
const pendingTasksTab = document.getElementById('pendingTasksTab');
const completedTasksTab = document.getElementById('completedTasksTab');
const createTaskModal = document.getElementById('createTaskModal');
const closeCreateTaskModal = document.getElementById('closeCreateTaskModal');
const cancelCreateTask = document.getElementById('cancelCreateTask');
const publishTask = document.getElementById('publishTask');
const taskDetailsModal = document.getElementById('taskDetailsModal');
const closeTaskDetailsModal = document.getElementById('closeTaskDetailsModal');
const closeTaskDetails = document.getElementById('closeTaskDetails');
const saveTaskChanges = document.getElementById('saveTaskChanges');
const viewTaskBtns = document.querySelectorAll('.action-btn.view');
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

// Create task button
createTaskBtn?.addEventListener('click', () => {
    createTaskModal.style.display = 'flex';
});

// Switch to user mode
switchToUserBtn?.addEventListener('click', () => {
    if (confirm('Switch back to User Mode?')) {
        window.location.href = 'profile.html';
    }
});

// Task tabs
activeTasksTab?.addEventListener('click', () => {
    activeTasksTab.classList.add('active');
    pendingTasksTab.classList.remove('active');
    completedTasksTab.classList.remove('active');
});

pendingTasksTab?.addEventListener('click', () => {
    pendingTasksTab.classList.add('active');
    activeTasksTab.classList.remove('active');
    completedTasksTab.classList.remove('active');
});

completedTasksTab?.addEventListener('click', () => {
    completedTasksTab.classList.add('active');
    activeTasksTab.classList.remove('active');
    pendingTasksTab.classList.remove('active');
});

// Close modals
closeCreateTaskModal?.addEventListener('click', () => createTaskModal.style.display = 'none');
cancelCreateTask?.addEventListener('click', () => createTaskModal.style.display = 'none');
closeTaskDetailsModal?.addEventListener('click', () => taskDetailsModal.style.display = 'none');
closeTaskDetails?.addEventListener('click', () => taskDetailsModal.style.display = 'none');

// Publish new task
publishTask?.addEventListener('click', async () => {
    const name = document.getElementById('taskName').value;
    const description = document.getElementById('taskDescription').value;
    const category = document.getElementById('taskCategory').value;
    const link = document.getElementById('taskLink').value;
    const reward = parseFloat(document.getElementById('taskReward').value);
    const total = parseInt(document.getElementById('taskTotal').value);
    const duration = parseInt(document.getElementById('taskDuration').value);
    
    if (!name || !description || !category || !reward || !total || !duration) {
        alert('Please fill in all required fields');
        return;
    }
    
    try {
        await addDoc(collection(db, "tasks"), {
            publisherId: auth.currentUser.uid,
            name: name,
            description: description,
            category: category,
            link: link,
            reward: reward,
            totalUsersNeeded: total,
            durationDays: duration,
            completedCount: 0,
            status: "active",
            createdAt: new Date()
        });

        alert('Task published successfully!');
        createTaskModal.style.display = 'none';
        
        // Reset form
        document.getElementById('taskName').value = '';
        document.getElementById('taskDescription').value = '';
        document.getElementById('taskCategory').value = '';
        document.getElementById('taskLink').value = '';
        document.getElementById('taskReward').value = '';
        document.getElementById('taskTotal').value = '';
        document.getElementById('taskDuration').value = '';
    } catch (error) {
        alert("Error: " + error.message);
    }
});

// View task details
viewTaskBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        taskDetailsModal.style.display = 'flex';
    });
});

// Save task changes
saveTaskChanges?.addEventListener('click', () => {
    alert('Task changes saved!');
    taskDetailsModal.style.display = 'none';
});

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === createTaskModal) createTaskModal.style.display = 'none';
    if (e.target === taskDetailsModal) taskDetailsModal.style.display = 'none';
});
