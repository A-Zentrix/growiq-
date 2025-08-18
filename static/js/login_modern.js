// CareerConnect Login Page JavaScript

// DOM Elements - will be initialized when DOM is ready
let container, loginForm, signupForm, loadingSpinner, notificationContainer;

// Form switching functionality removed - now using separate pages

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
function validateLoginForm() {
    const identifier = document.getElementById('loginIdentifier').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!identifier) {
        showNotification('Please enter your email or username', 'error');
        return false;
    }
    
    if (!password) {
        showNotification('Please enter your password', 'error');
        return false;
    }
    
    return true;
}

function validateSignupForm() {
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const fullName = document.getElementById('signupFullName').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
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

// API calls
async function loginUser(identifier, password, remember = false) {
    try {
        const formData = new FormData();
        formData.append('identifier', identifier);
        formData.append('password', password);
        formData.append('remember', remember ? 'on' : '');
        
        console.log('Submitting login form with:', { identifier, remember });
        
        const response = await fetch('/auth/login', {
            method: 'POST',
            body: formData
        });
        
        console.log('Login response status:', response.status);
        console.log('Login response headers:', response.headers);
        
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
            
            // Check if it's a redirect to dashboard
            if (text.includes('dashboard') || text.includes('CareerConnect')) {
                showNotification('Login successful! Redirecting to dashboard...', 'success');
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 1500);
                return;
            }
            
            // If it's not a redirect, show error
            showNotification('Unexpected response format. Please try again.', 'error');
            return;
        }
        
        if (response.ok) {
            showNotification('Login successful! Redirecting...', 'success');
            
            // Store tokens if provided (for backup authentication)
            if (data.access_token) {
                localStorage.setItem('access_token', data.access_token);
                console.log('🔐 Access token stored in localStorage');
            }
            
            // Store session token from response (this is the main authentication method)
            if (data.session_token) {
                localStorage.setItem('session_token', data.session_token);
                console.log('🔐 Session token stored in localStorage:', data.session_token.substring(0, 20) + '...');
            } else {
                console.warn('⚠️ No session token received from login response');
            }
            
            // Use redirect_url from response if available, otherwise default to /home
            const redirectUrl = data.redirect_url || '/home';
            
            // Redirect to the specified URL after a short delay
            setTimeout(() => {
                console.log(`Redirecting to: ${redirectUrl}`);
                window.location.href = redirectUrl;
            }, 1500);
        } else {
            showNotification(data.detail || 'Login failed. Please check your credentials.', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('An error occurred during login. Please try again.', 'error');
    }
}

async function signupUser(userData) {
    try {
        const formData = new FormData();
        formData.append('username', userData.username);
        formData.append('email', userData.email);
        formData.append('full_name', userData.full_name);
        formData.append('company', userData.company);
        formData.append('password', userData.password);
        formData.append('confirm_password', userData.confirm_password);
        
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
            showNotification('Account created successfully! Please log in.', 'success');
            
            // Switch back to login form
            setTimeout(() => {
                switchForm('signin');
            }, 2000);
        } else {
            showNotification(data.detail || 'Signup failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showNotification('An error occurred during signup. Please try again.', 'error');
    }
}

// Event listeners are now handled inside DOMContentLoaded

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing login page...');
    
    // Initialize DOM elements
    container = document.querySelector('.container');
    loginForm = document.getElementById('loginForm');
    loadingSpinner = document.getElementById('loadingSpinner');
    notificationContainer = document.getElementById('notificationContainer');
    
    // Check if elements exist
    if (!loginForm || !loadingSpinner || !notificationContainer) {
        console.error('Required DOM elements not found');
        return;
    }
    
    // Focus on first input
    document.getElementById('loginIdentifier').focus();
    
    // Check if user is already logged in
    const token = localStorage.getItem('access_token');
    if (token) {
        // Redirect to dashboard if already logged in
        window.location.href = '/dashboard';
    }
    
    // Add login form submission event listener
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        console.log('Login form submitted');
        
        if (!validateLoginForm()) {
            return;
        }
        
        const identifier = document.getElementById('loginIdentifier').value.trim();
        const password = document.getElementById('loginPassword').value;
        const remember = document.getElementById('rememberMe').checked;
        
        showLoading();
        
        try {
            await loginUser(identifier, password, remember);
        } finally {
            hideLoading();
        }
    });
    
    // Add other event listeners
    // Forgot password
    const forgotPasswordLink = document.querySelector('.forgot-password');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            showNotification('Password reset functionality coming soon!', 'info');
        });
    }
    
    // Terms links
    document.querySelectorAll('.terms-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showNotification('Terms and Privacy Policy coming soon!', 'info');
        });
    });
    
    // Save form data when user types
    const loginIdentifier = document.getElementById('loginIdentifier');
    const rememberMe = document.getElementById('rememberMe');
    
    if (loginIdentifier) {
        loginIdentifier.addEventListener('input', saveFormData);
    }
    if (rememberMe) {
        rememberMe.addEventListener('change', saveFormData);
    }
    
    // Load saved form data
    loadFormData();
    
    // Password strength monitoring removed - no longer needed for login page
    
    // Add social login buttons
    const googleBtn = document.querySelector('.btn-google');
    const linkedinBtn = document.querySelector('.btn-linkedin');
    
    if (googleBtn) {
        googleBtn.addEventListener('click', () => {
            showNotification('Google login coming soon!', 'info');
        });
    }
    
    if (linkedinBtn) {
        linkedinBtn.addEventListener('click', () => {
            showNotification('LinkedIn login coming soon!', 'info');
        });
    }
    
    console.log('Login page initialized successfully');
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        // Handle Enter key in forms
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

// Auto-save form data (optional)
function saveFormData() {
    const loginData = {
        identifier: document.getElementById('loginIdentifier').value,
        remember: document.getElementById('rememberMe').checked
    };
    
    localStorage.setItem('loginFormData', JSON.stringify(loginData));
}

function loadFormData() {
    try {
        const data = JSON.parse(localStorage.getItem('loginFormData'));
        if (data) {
            if (data.identifier) {
                document.getElementById('loginIdentifier').value = data.identifier;
            }
            if (data.remember !== undefined) {
                document.getElementById('rememberMe').checked = data.remember;
            }
        }
    } catch (error) {
        console.error('Error loading form data:', error);
    }
}

// Form data functions are now called from within DOMContentLoaded
