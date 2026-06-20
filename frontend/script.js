const API_URL = 'http://localhost:3000/api';

// DOM Elements
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginToggle = document.getElementById('loginToggle');
const registerToggle = document.getElementById('registerToggle');
const loginMessage = document.getElementById('loginMessage');
const registerMessage = document.getElementById('registerMessage');
const dashboard = document.getElementById('dashboard');
const userInfo = document.getElementById('userInfo');

// Check if user is already logged in
const token = localStorage.getItem('token');
if (token) {
    verifyToken(token);
}

// Toggle between login and register forms
loginToggle.addEventListener('click', () => {
    loginToggle.classList.add('active');
    registerToggle.classList.remove('active');
    loginForm.classList.add('active');
    registerForm.classList.remove('active');
    clearMessages();
});

registerToggle.addEventListener('click', () => {
    registerToggle.classList.add('active');
    loginToggle.classList.remove('active');
    registerForm.classList.add('active');
    loginForm.classList.remove('active');
    clearMessages();
});

// Login form submission
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showMessage(loginMessage, 'Please fill in all fields', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = loginForm.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Logging in...';
    submitBtn.classList.add('loading');
    
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store token and user data
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showMessage(loginMessage, 'Login successful!', 'success');
            
            // Show dashboard after short delay
            setTimeout(() => {
                showDashboard(data.user);
            }, 1000);
        } else {
            showMessage(loginMessage, data.message || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage(loginMessage, 'Network error. Please try again.', 'error');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.classList.remove('loading');
    }
});

// Register form submission
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    // Validation
    if (!username || !email || !password || !confirmPassword) {
        showMessage(registerMessage, 'Please fill in all fields', 'error');
        return;
    }
    
    if (username.length < 3) {
        showMessage(registerMessage, 'Username must be at least 3 characters', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage(registerMessage, 'Password must be at least 6 characters', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage(registerMessage, 'Passwords do not match', 'error');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage(registerMessage, 'Please enter a valid email address', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = registerForm.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Registering...';
    submitBtn.classList.add('loading');
    
    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage(registerMessage, 'Registration successful! Please login.', 'success');
            
            // Clear form
            registerForm.reset();
            
            // Switch to login form after 2 seconds
            setTimeout(() => {
                loginToggle.click();
            }, 2000);
        } else {
            showMessage(registerMessage, data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage(registerMessage, 'Network error. Please try again.', 'error');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.classList.remove('loading');
    }
});

// Logout function
document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    dashboard.classList.remove('active');
    loginForm.classList.add('active');
    loginToggle.classList.add('active');
    registerToggle.classList.remove('active');
    loginForm.reset();
    clearMessages();
});

// Show dashboard
function showDashboard(user) {
    // Hide forms, show dashboard
    loginForm.classList.remove('active');
    registerForm.classList.remove('active');
    dashboard.classList.add('active');
    
    // Display user info
    userInfo.innerHTML = `
        <p><strong>Welcome, ${user.username}!</strong></p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>User ID:</strong> ${user.id}</p>
        <hr>
        <p>You have successfully logged into the system.</p>
    `;
}

// Verify token on page load
async function verifyToken(token) {
    try {
        const response = await fetch(`${API_URL}/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const user = JSON.parse(localStorage.getItem('user'));
            if (user) {
                showDashboard(user);
            }
        } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    } catch (error) {
        console.error('Token verification failed:', error);
    }
}

// Helper functions
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `message ${type}`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (element.textContent === message) {
            element.textContent = '';
            element.className = 'message';
        }
    }, 5000);
}

function clearMessages() {
    loginMessage.textContent = '';
    loginMessage.className = 'message';
    registerMessage.textContent = '';
    registerMessage.className = 'message';
}

// Add loading animation to buttons
const buttons = document.querySelectorAll('.submit-btn');
buttons.forEach(button => {
    button.addEventListener('click', function(e) {
        if (this.classList.contains('loading')) {
            e.preventDefault();
        }
    });
});