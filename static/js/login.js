// Enhanced Login Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize form elements
    const form = document.querySelector('.login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const rememberMeCheckbox = document.getElementById('remember_me');
    const submitBtn = document.querySelector('.btn-login');
    const forgotLink = document.querySelector('.forgot-link');
    
    // Form validation state
    let formValid = {
        username: false,
        password: false
    };
    
    // Initialize form
    if (form && usernameInput && passwordInput && submitBtn) {
        initForm();
    } else {
        console.error('Required form elements not found');
        return;
    }
    
    // Initialize OAuth buttons
    console.log('🔐 Initializing OAuth buttons...');
    initOAuthButtons();
    
    function initForm() {
        // Add event listeners
        usernameInput.addEventListener('input', () => validateUsername());
        passwordInput.addEventListener('input', () => validatePassword());
        
        // Form submission
        form.addEventListener('submit', handleFormSubmit);
        
        // Real-time validation
        addRealTimeValidation();
        
        // Enhanced focus effects
        addFocusEffects();
        
        // Remember me functionality
        initRememberMe();
        
        // Forgot password functionality
        initForgotPassword();
    }
    
    function addRealTimeValidation() {
        // Debounced validation for better performance
        let timeout;
        const inputs = [usernameInput, passwordInput];
        
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    validateField(input);
                }, 300);
            });
        });
    }
    
    function validateField(input) {
        switch(input.id) {
            case 'username':
                validateUsername();
                break;
            case 'password':
                validatePassword();
                break;
        }
        updateSubmitButton();
    }
    
    function validateUsername() {
        const value = usernameInput.value.trim();
        const isValid = value.length >= 3;
        
        if (isValid) {
            showSuccess(usernameInput);
            formValid.username = true;
        } else {
            showError(usernameInput, 'Username must be at least 3 characters');
            formValid.username = false;
        }
    }
    
    function validatePassword() {
        const value = passwordInput.value;
        const isValid = value.length >= 6;
        
        if (isValid) {
            showSuccess(passwordInput);
            formValid.password = true;
        } else {
            showError(passwordInput, 'Password must be at least 6 characters');
            formValid.password = false;
        }
    }
    
    function showError(input, message) {
        input.classList.remove('success');
        input.classList.add('error');
        
        // Create or update error message
        let errorElement = input.parentNode.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            errorElement.style.cssText = `
                color: #e53e3e;
                font-size: 12px;
                margin-top: 5px;
                animation: fadeIn 0.3s ease;
            `;
            input.parentNode.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        // Add shake animation
        input.style.animation = 'shake 0.5s ease';
        setTimeout(() => {
            input.style.animation = '';
        }, 500);
    }
    
    function showSuccess(input) {
        input.classList.remove('error');
        input.classList.add('success');
        
        // Remove error message if exists
        const errorElement = input.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.style.display = 'none';
        }
    }
    
    function updateSubmitButton() {
        const allValid = Object.values(formValid).every(valid => valid);
        submitBtn.disabled = !allValid;
        
        if (allValid) {
            submitBtn.classList.remove('disabled');
            submitBtn.style.opacity = '1';
        } else {
            submitBtn.classList.add('disabled');
            submitBtn.style.opacity = '0.6';
        }
    }
    
    function addFocusEffects() {
        const inputs = [usernameInput, passwordInput];
        
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                input.parentNode.style.transform = 'scale(1.02)';
                input.parentNode.style.transition = 'transform 0.3s ease';
            });
            
            input.addEventListener('blur', () => {
                input.parentNode.style.transform = 'scale(1)';
            });
        });
    }
    
    function initRememberMe() {
        // Check if there's a saved username
        const savedUsername = localStorage.getItem('rememberedUsername');
        if (savedUsername && rememberMeCheckbox) {
            usernameInput.value = savedUsername;
            rememberMeCheckbox.checked = true;
            validateUsername();
        }
        
        // Save username when checkbox is checked
        if (rememberMeCheckbox) {
            rememberMeCheckbox.addEventListener('change', () => {
                if (rememberMeCheckbox.checked) {
                    localStorage.setItem('rememberedUsername', usernameInput.value);
                } else {
                    localStorage.removeItem('rememberedUsername');
                }
            });
        }
    }
    
    function initForgotPassword() {
        if (forgotLink) {
            forgotLink.addEventListener('click', (e) => {
                e.preventDefault();
                showForgotPasswordModal();
            });
        }
    }
    
    function showForgotPasswordModal() {
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'forgot-password-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            animation: fadeIn 0.3s ease;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white;
            padding: 32px;
            border-radius: 16px;
            max-width: 400px;
            width: 90%;
            text-align: center;
            box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
            animation: slideInUp 0.3s ease;
        `;
        
        modalContent.innerHTML = `
            <h3 style="margin: 0 0 16px 0; color: #2d3748; font-size: 24px;">Reset Password</h3>
            <p style="color: #718096; margin: 0 0 24px 0; line-height: 1.6;">
                Enter your email address and we'll send you a link to reset your password.
            </p>
            <div style="margin-bottom: 24px;">
                <input type="email" id="reset-email" placeholder="Enter your email" 
                       style="width: 100%; padding: 12px 16px; border: 2px solid #e2e8f0; border-radius: 8px; font-size: 16px;">
            </div>
            <div style="display: flex; gap: 12px; justify-content: center;">
                <button id="cancel-reset" style="padding: 12px 24px; border: 2px solid #e2e8f0; background: white; color: #4a5568; border-radius: 8px; cursor: pointer; font-size: 14px;">
                    Cancel
                </button>
                <button id="send-reset" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px;">
                    Send Reset Link
                </button>
            </div>
        `;
        
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // Add event listeners
        const cancelBtn = modal.querySelector('#cancel-reset');
        const sendBtn = modal.querySelector('#send-reset');
        const emailInput = modal.querySelector('#reset-email');
        
        cancelBtn.addEventListener('click', () => {
            modal.remove();
        });
        
        sendBtn.addEventListener('click', () => {
            const email = emailInput.value.trim();
            if (email && isValidEmail(email)) {
                // Simulate sending reset email
                sendBtn.textContent = 'Sending...';
                sendBtn.disabled = true;
                
                setTimeout(() => {
                    modalContent.innerHTML = `
                        <div style="text-align: center;">
                            <i class="fas fa-check-circle" style="font-size: 48px; color: #38a169; margin-bottom: 16px;"></i>
                            <h3 style="margin: 0 0 16px 0; color: #2d3748;">Email Sent!</h3>
                            <p style="color: #718096; margin: 0 0 24px 0;">
                                We've sent a password reset link to ${email}
                            </p>
                            <button id="close-modal" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 8px; cursor: pointer;">
                                Close
                            </button>
                        </div>
                    `;
                    
                    modal.querySelector('#close-modal').addEventListener('click', () => {
                        modal.remove();
                    });
                }, 2000);
            } else {
                emailInput.style.borderColor = '#e53e3e';
                emailInput.placeholder = 'Please enter a valid email';
            }
        });
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }
    
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    async function handleFormSubmit(e) {
        e.preventDefault();
        
        // Final validation
        validateUsername();
        validatePassword();
        
        if (!Object.values(formValid).every(valid => valid)) {
            showFormError('Please fix the errors above before submitting');
            return;
        }
        
        // Show loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
        
        try {
            // Create FormData
            const formData = new FormData(form);
            
            // Submit form
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData
            });
            
            if (response.ok) {
                // Success - show success message
                showSuccessMessage('Login successful! Redirecting...');
                
                // Save username if remember me is checked
                if (rememberMeCheckbox && rememberMeCheckbox.checked) {
                    localStorage.setItem('rememberedUsername', usernameInput.value);
                }
                
                // Redirect after delay
                setTimeout(() => {
                    window.location.href = '/';
                }, 1500);
            } else {
                // Handle server errors
                const errorData = await response.json();
                showFormError(errorData.detail || 'Invalid username or password. Please try again.');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            showFormError('Network error. Please check your connection and try again.');
        } finally {
            // Reset loading state
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
        }
    }
    
    function showFormError(message) {
        // Create or update error message
        let errorDiv = document.querySelector('.form-error');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'form-error';
            errorDiv.style.cssText = `
                background: #fed7d7;
                color: #e53e3e;
                padding: 12px;
                border-radius: 8px;
                margin-bottom: 20px;
                border: 1px solid #feb2b2;
                text-align: center;
                font-size: 14px;
                animation: fadeIn 0.3s ease;
            `;
            form.insertBefore(errorDiv, submitBtn);
        }
        
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }
    
    function showSuccessMessage(message) {
        // Create success message
        const successDiv = document.createElement('div');
        successDiv.className = 'form-success';
        successDiv.style.cssText = `
            background: #f0fff4;
            color: #38a169;
            padding: 12px;
            border-radius: 8px;
            margin-bottom: 20px;
            border: 1px solid #9ae6b4;
            text-align: center;
            font-size: 14px;
            animation: fadeIn 0.3s ease;
        `;
        successDiv.textContent = message;
        
        form.insertBefore(successDiv, submitBtn);
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            successDiv.style.display = 'none';
        }, 3000);
    }
    
    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        .btn-login:disabled {
            cursor: not-allowed;
            opacity: 0.6;
        }
        
        .form-input.error {
            border-color: #e53e3e;
            background: #fed7d7;
        }
        
        .form-input.success {
            border-color: #38a169;
            background: #f0fff4;
        }
        
        .error-message {
            display: none;
        }
        
        .form-error,
        .form-success {
            display: none;
        }
    `;
    document.head.appendChild(style);
    
    // Initialize form state
    updateSubmitButton();
    
    // Add some nice entrance animations
    setTimeout(() => {
        const loginCard = document.querySelector('.login-card');
        if (loginCard) {
            loginCard.style.opacity = '1';
            loginCard.style.transform = 'translateY(0)';
        }
    }, 100);
    
    function initOAuthButtons() {
        console.log('🔐 Initializing OAuth buttons...');
        
        // Google OAuth button
        const googleBtn = document.querySelector('#google-signin-btn');
        console.log('Google button found:', googleBtn);
        if (googleBtn) {
            console.log('✅ Adding click listener to Google button');
            googleBtn.addEventListener('click', handleGoogleSignIn);
        } else {
            console.error('❌ Google button not found!');
        }
        
        // LinkedIn OAuth button (placeholder for future implementation)
        const linkedinBtn = document.querySelector('#linkedin-signin-btn');
        console.log('LinkedIn button found:', linkedinBtn);
        if (linkedinBtn) {
            console.log('✅ Adding click listener to LinkedIn button');
            linkedinBtn.addEventListener('click', handleLinkedInSignIn);
        } else {
            console.error('❌ LinkedIn button not found!');
        }
    }
    
    function handleGoogleSignIn() {
        console.log('🚀 Google sign-in clicked!');
        const googleBtn = document.querySelector('#google-signin-btn');
        if (!googleBtn) {
            console.error('❌ Google button not found in handleGoogleSignIn');
            return;
        }
        
        // Show loading state
        googleBtn.classList.add('loading');
        googleBtn.disabled = true;
        googleBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span class="google-text">Connecting to Google...</span>';
        
        console.log('✅ Button loading state applied');
        
        // Add a small delay for better UX
        setTimeout(() => {
            // Show success message before redirect
            showOAuthNotification('Redirecting to Google...', 'success');
            
            console.log('🌐 Redirecting to Google OAuth...');
            
            // Redirect to Google OAuth
            setTimeout(() => {
                window.location.href = '/auth/google';
            }, 1000);
        }, 500);
    }
    
    function handleLinkedInSignIn() {
        console.log('🚀 LinkedIn sign-in clicked!');
        const linkedinBtn = document.querySelector('#linkedin-signin-btn');
        if (!linkedinBtn) return;
        
        // Show coming soon message
        linkedinBtn.innerHTML = '<i class="fas fa-info-circle"></i> <span>Coming Soon</span>';
        linkedinBtn.disabled = true;
        linkedinBtn.style.opacity = '0.7';
        
        // Show notification
        showOAuthNotification('LinkedIn OAuth integration coming soon!', 'info');
        
        // Reset button after delay
        setTimeout(() => {
            linkedinBtn.innerHTML = '<i class="fab fa-linkedin-in"></i> <span>Continue with LinkedIn</span>';
            linkedinBtn.disabled = false;
            linkedinBtn.style.opacity = '1';
        }, 3000);
    }
    
    function showOAuthNotification(message, type = 'info') {
        console.log(`📢 Showing OAuth notification: ${message} (${type})`);
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `oauth-notification oauth-notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'info' ? '#4285f4' : '#34a853'};
            color: white;
            padding: 16px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            font-size: 14px;
            font-weight: 500;
            max-width: 300px;
            animation: slideInRight 0.3s ease;
        `;
        
        notification.innerHTML = `
            <i class="fas fa-${type === 'info' ? 'info-circle' : 'check-circle'}"></i>
            <span style="margin-left: 8px;">${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Auto-remove after 4 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }
});