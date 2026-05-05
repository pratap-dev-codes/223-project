import { 
    auth, 
    db, 
    onAuthStateChanged, 
    signOut,
    doc,
    getDoc,
    updateDoc,
    storage,
    ref,
    uploadBytes,
    getDownloadURL
} from "../firebase-config.js";

// DOM Elements
const changeProfilePic = document.getElementById('changeProfilePic');
const profilePicInput = document.getElementById('profilePicInput');
const profileImage = document.getElementById('profileImage');
const editProfileBtn = document.getElementById('editProfileBtn');
const changePasswordBtn = document.getElementById('changePasswordBtn');
const switchModeBtn = document.getElementById('switchModeBtn');
const logoutBtn = document.getElementById('logoutBtn');
const editProfileModal = document.getElementById('editProfileModal');
const closeEditProfileModal = document.getElementById('closeEditProfileModal');
const cancelEditProfile = document.getElementById('cancelEditProfile');
const saveProfile = document.getElementById('saveProfile');
const changePasswordModal = document.getElementById('changePasswordModal');
const closeChangePasswordModal = document.getElementById('closeChangePasswordModal');
const cancelChangePassword = document.getElementById('cancelChangePassword');
const savePassword = document.getElementById('savePassword');

const userNameDisplay = document.getElementById('userName');
const userEmailDisplay = document.getElementById('userEmail');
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
            userNameDisplay.textContent = data.name;
            userEmailDisplay.textContent = data.email;
            if (balanceDisplay) balanceDisplay.textContent = `₹${data.balance.toFixed(2)}`;
            if (data.profilePic) profileImage.src = data.profilePic;
            
            // Update stats
            document.getElementById('completedTasks').textContent = data.completedTasks?.length || 0;
            document.getElementById('earnedAmount').textContent = `₹${data.totalEarned || 0}`;
            document.getElementById('withdrawnAmount').textContent = `₹${data.totalWithdrawn || 0}`;
        }
    } catch (error) {
        console.error("Error fetching user data:", error);
    }
});

// Change profile picture
changeProfilePic?.addEventListener('click', () => {
    profilePicInput.click();
});

profilePicInput?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file && auth.currentUser) {
        try {
            // Upload to Storage
            const storageRef = ref(storage, `profiles/${auth.currentUser.uid}`);
            await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(storageRef);
            
            // Update Firestore
            await updateDoc(doc(db, "users", auth.currentUser.uid), {
                profilePic: downloadURL
            });
            
            profileImage.src = downloadURL;
            alert('Profile picture updated!');
        } catch (error) {
            alert("Error uploading image: " + error.message);
        }
    }
});

// Edit profile
editProfileBtn?.addEventListener('click', () => {
    editProfileModal.style.display = 'flex';
});

closeEditProfileModal?.addEventListener('click', () => editProfileModal.style.display = 'none');
cancelEditProfile?.addEventListener('click', () => editProfileModal.style.display = 'none');

saveProfile?.addEventListener('click', async () => {
    const name = document.getElementById('editName').value;
    const email = document.getElementById('editEmail').value;
    
    if (!name || !email) {
        alert('Please fill in all required fields');
        return;
    }
    
    try {
        await updateDoc(doc(db, "users", auth.currentUser.uid), {
            name: name,
            email: email
        });
        
        userNameDisplay.textContent = name;
        userEmailDisplay.textContent = email;
        alert('Profile updated successfully!');
        editProfileModal.style.display = 'none';
    } catch (error) {
        alert("Error: " + error.message);
    }
});

// Change password
changePasswordBtn?.addEventListener('click', () => {
    changePasswordModal.style.display = 'flex';
});

closeChangePasswordModal?.addEventListener('click', () => changePasswordModal.style.display = 'none');
cancelChangePassword?.addEventListener('click', () => changePasswordModal.style.display = 'none');

// Switch mode
switchModeBtn?.addEventListener('click', () => {
    if (confirm('Switch to Publisher Mode? You\'ll be able to create tasks.')) {
        window.location.href = 'publisher.html';
    }
});

// Logout
logoutBtn?.addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
        signOut(auth).then(() => {
            window.location.href = 'auth.html';
        });
    }
});

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === editProfileModal) editProfileModal.style.display = 'none';
    if (e.target === changePasswordModal) changePasswordModal.style.display = 'none';
});
