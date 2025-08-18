// CareerConnect Signup Page JavaScript

// DOM Elements
let signupForm, loadingSpinner, notificationContainer;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('Signup page loaded');
    
    // Initialize DOM elements
    signupForm = document.getElementById('signupForm');
    loadingSpinner = document.getElementById('loadingSpinner');
    notificationContainer = document.getElementById('notificationContainer');
    
    // Check if elements exist
    if (!signupForm || !loadingSpinner || !notificationContainer) {
        console.error('Required DOM elements not found');
        return;
    }
    
    // Initialize password strength
    checkPasswordStrength('');
    
    // Focus on first input
    document.getElementById('username').value = '';
    document.getElementById('email').value = '';
    document.getElementById('full_name').value = '';
    document.getElementById('company').value = '';
    document.getElementById('username').focus();
    
    // Add all event listeners here
    // Signup form submission
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        console.log('Signup form submitted');
        
        if (!validateSignupForm()) {
            return;
        }
        
        const userData = {
            username: document.getElementById('username').value.trim(),
            email: document.getElementById('email').value.trim(),
            full_name: document.getElementById('full_name').value.trim(),
            company: document.getElementById('company').value.trim(),
            password: document.getElementById('password').value
        };
        
        showLoading();
        
        try {
            await signupUser(userData);
        } finally {
            hideLoading();
        }
    });
    
    // Password strength monitoring
    document.getElementById('password').addEventListener('input', (e) => {
        checkPasswordStrength(e.target.value);
    });
    
    // Terms links
    document.querySelectorAll('.terms-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showNotification('Terms and Privacy Policy coming soon!', 'info');
        });
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            // Handle Enter key in form inputs
            const activeElement = document.activeElement;
            if (activeElement.tagName === 'INPUT') {
                const form = activeElement.closest('form');
                if (form) {
                    const submitButton = form.querySelector('button[type="submit"]');
                    if (submitButton) {
                        submitButton.click();
                    }
                }
            }
        }
    });
    
    // Save form data when user types
    document.getElementById('username').addEventListener('input', saveFormData);
    document.getElementById('email').addEventListener('input', saveFormData);
    document.getElementById('full_name').addEventListener('input', saveFormData);
    document.getElementById('company').addEventListener('input', saveFormData);
    
    // Load saved form data
    loadFormData();
    
    console.log('Signup page initialized successfully');
});

// Password visibility toggle
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    }
}

// Password strength checker
function checkPasswordStrength(password) {
    let strength = 0;
    let feedback = '';
    
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');
    
    if (!strengthFill || !strengthText) return;
    
    if (strength <= 2) {
        strengthFill.className = 'strength-fill weak';
        feedback = 'Weak password';
    } else if (strength <= 3) {
        strengthFill.className = 'strength-fill fair';
        feedback = 'Fair password';
    } else if (strength <= 4) {
        strengthFill.className = 'strength-fill good';
        feedback = 'Good password';
    } else {
        strengthFill.className = 'strength-fill strong';
        feedback = 'Strong password';
    }
    
    strengthFill.style.width = (strength * 20) + '%';
    strengthText.textContent = feedback;
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    notificationContainer.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Show loading spinner
function showLoading() {
    loadingSpinner.classList.remove('hidden');
}

// Hide loading spinner
function hideLoading() {
    loadingSpinner.classList.add('hidden');
}

// Form validation
function validateSignupForm() {
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const fullName = document.getElementById('full_name').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm_password').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;
    
    if (!username) {
        showNotification('Please enter a username', 'error');
        return false;
    }
    
    if (username.length < 3) {
        showNotification('Username must be at least 3 characters long', 'error');
        return false;
    }
    
    if (!email) {
        showNotification('Please enter your email', 'error');
        return false;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }
    
    if (!fullName) {
        showNotification('Please enter your full name', 'error');
        return false;
    }
    
    if (!password) {
        showNotification('Please enter a password', 'error');
        return false;
    }
    
    if (password.length < 8) {
        showNotification('Password must be at least 8 characters long', 'error');
        return false;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return false;
    }
    
    if (!agreeTerms) {
        showNotification('Please agree to the terms and conditions', 'error');
        return false;
    }
    
    return true;
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Signup user
async function signupUser(userData) {
    try {
        const formData = new FormData();
        formData.append('username', userData.username);
        formData.append('email', userData.email);
        formData.append('full_name', userData.full_name);
        formData.append('company', userData.company);
        formData.append('password', userData.password);
        formData.append('confirm_password', document.getElementById('confirm_password').value);
        
        console.log('Submitting signup form with:', { username: userData.username, email: userData.email });
        
        const response = await fetch('/auth/signup', {
            method: 'POST',
            body: formData
        });
        
        console.log('Signup response status:', response.status);
        console.log('Signup response headers:', response.headers);
        
        // Check if response is JSON or HTML
        const contentType = response.headers.get('content-type');
        console.log('Response content type:', contentType);
        
        let data;
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            // If it's HTML, try to extract text
            const text = await response.text();
            console.log('Response text (first 200 chars):', text.substring(0, 200));
            showNotification('Unexpected response format. Please try again.', 'error');
            return;
        }
        
        if (response.ok) {
            showNotification('Account created successfully! Redirecting to dashboard...', 'success');
            
            // Set session token if provided
            if (data.session_token) {
                // Set cookie for session
                document.cookie = `session_token=${data.session_token}; path=/; max-age=86400; SameSite=Lax`;
                console.log('Session token set successfully');
            }
            
            // Redirect to dashboard after a delay
            setTimeout(() => {
                window.location.href = data.redirect_url || '/home';
            }, 2000);
        } else {
            showNotification(data.detail || 'Signup failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showNotification('An error occurred during signup. Please try again.', 'error');
    }
}

// Event Listeners - All moved inside DOMContentLoaded

// Auto-save form data (optional)
function saveFormData() {
    const signupData = {
        username: document.getElementById('username').value,
        email: document.getElementById('email').value,
        full_name: document.getElementById('full_name').value,
        company: document.getElementById('company').value
    };
    
    localStorage.setItem('signupFormData', JSON.stringify(signupData));
}

function loadFormData() {
    try {
        const data = JSON.parse(localStorage.getItem('signupFormData'));
        if (data) {
            if (data.username) document.getElementById('username').value = data.username;
            if (data.email) document.getElementById('email').value = data.email;
            if (data.full_name) document.getElementById('full_name').value = data.company;
            if (data.company) document.getElementById('company').value = data.company;
        }
    } catch (error) {
        console.error('Error loading form data:', error);
    }
}
