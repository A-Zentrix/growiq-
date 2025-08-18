// CareerConnect Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
    console.log('CareerConnect Dashboard loaded');
    
    // Initialize dashboard functionality
    initDashboard();
});

function initDashboard() {
    // Add click handlers for navigation
    setupNavigation();
    
    // Setup user menu interactions
    setupUserMenu();
    
    // Setup post interactions
    setupPostInteractions();
    
    // Setup job interactions
    setupJobInteractions();
}

function setupNavigation() {
    // Handle navigation link clicks
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
        });
    });
}

function setupUserMenu() {
    // User avatar click to show dropdown
    const userAvatar = document.querySelector('.user-avatar');
    const dropdownMenu = document.querySelector('.dropdown-menu');
    
    if (userAvatar && dropdownMenu) {
        userAvatar.addEventListener('click', function() {
            dropdownMenu.classList.toggle('show');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!userAvatar.contains(e.target) && !dropdownMenu.contains(e.target)) {
                dropdownMenu.classList.remove('show');
            }
        });
    }
}

function setupPostInteractions() {
    // Like button functionality
    const likeButtons = document.querySelectorAll('.action-btn');
    likeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const icon = this.querySelector('i');
            const count = this.querySelector('span');
            
            if (icon.classList.contains('fa-heart')) {
                // Unlike
                icon.classList.remove('fa-heart');
                icon.classList.add('fa-heart-o');
                this.style.color = '#666';
                if (count) {
                    count.textContent = Math.max(0, parseInt(count.textContent) - 1);
                }
            } else {
                // Like
                icon.classList.remove('fa-heart-o');
                icon.classList.add('fa-heart');
                this.style.color = '#e74c3c';
                if (count) {
                    count.textContent = parseInt(count.textContent) + 1;
                }
            }
        });
    });
}

function setupJobInteractions() {
    // Job application buttons
    const applyButtons = document.querySelectorAll('.btn-primary');
    applyButtons.forEach(button => {
        if (button.textContent.includes('Apply Now')) {
            button.addEventListener('click', function() {
                const jobTitle = this.closest('.job-card').querySelector('.job-title').textContent;
                const company = this.closest('.job-card').querySelector('.job-company').textContent;
                
                showNotification(`Application submitted for ${jobTitle} at ${company}`, 'success');
                
                // Change button state
                this.textContent = 'Applied';
                this.disabled = true;
                this.style.backgroundColor = '#28a745';
            });
        }
    });
    
    // Save job buttons
    const saveButtons = document.querySelectorAll('.btn-secondary');
    saveButtons.forEach(button => {
        if (button.textContent.includes('Save Job')) {
            button.addEventListener('click', function() {
                const jobTitle = this.closest('.job-card').querySelector('.job-title').textContent;
                
                if (this.textContent.includes('Save Job')) {
                    this.textContent = 'Job Saved';
                    this.style.backgroundColor = '#ffc107';
                    this.style.color = '#333';
                    showNotification(`${jobTitle} saved to your job list`, 'success');
                } else {
                    this.textContent = 'Save Job';
                    this.style.backgroundColor = '#f8f9fa';
                    this.style.color = '#666';
                    showNotification(`${jobTitle} removed from saved jobs`, 'info');
                }
            });
        }
    });
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Add notification styles
const notificationStyles = `
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background-color: #fff;
    border-radius: 8px;
    padding: 15px 20px;
    margin-bottom: 10px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    border-left: 4px solid;
    transform: translateX(100%);
    opacity: 0;
    transition: all 0.3s ease;
    z-index: 1001;
    max-width: 300px;
}

.notification.show {
    transform: translateX(0);
    opacity: 1;
}

.notification-success {
    border-left-color: #28a745;
}

.notification-error {
    border-left-color: #dc3545;
}

.notification-info {
    border-left-color: #17a2b8;
}

.notification-warning {
    border-left-color: #ffc107;
}
`;

// Inject notification styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Handle logout
document.addEventListener('click', function(e) {
    if (e.target.textContent === 'Logout' || e.target.closest('button[type="submit"]')) {
        e.preventDefault();
        
        // Show confirmation
        if (confirm('Are you sure you want to logout?')) {
            // Clear any stored data
            localStorage.removeItem('access_token');
            
            // Find the logout form and submit it
            const logoutForm = e.target.closest('form');
            if (logoutForm) {
                logoutForm.submit();
            } else {
                // Fallback: redirect to logout
                window.location.href = '/auth/logout';
            }
        }
    }
});

// Handle logout form submission
document.addEventListener('DOMContentLoaded', function() {
    const logoutForm = document.getElementById('logoutForm');
    if (logoutForm) {
        logoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Show confirmation
            if (confirm('Are you sure you want to logout?')) {
                // Clear any stored data
                localStorage.removeItem('access_token');
                
                // Submit the form
                this.submit();
            }
        });
    }
});

// Handle profile image errors
document.addEventListener('error', function(e) {
    if (e.target.tagName === 'IMG' && e.target.src.includes('/static/uploads/')) {
        e.target.src = '/static/uploads/default-avatar.svg';
    }
}, true);

// Add loading states to buttons
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('btn') && !e.target.disabled) {
        const originalText = e.target.textContent;
        e.target.disabled = true;
        e.target.textContent = 'Loading...';
        
        // Re-enable after a delay (simulate API call)
        setTimeout(() => {
            e.target.disabled = false;
            e.target.textContent = originalText;
        }, 2000);
    }
});

console.log('CareerConnect Dashboard JavaScript initialized');
