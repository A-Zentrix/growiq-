// Dashboard JavaScript functionality

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initSidebar();
    initThemeToggle();
    initNavigation();
    initPostModal();
    initSearch();
    initFlashMessages();
    initPostActions();
    initAnimations();
    initInteractiveElements();
    initProgressiveEnhancement();
    initEditProfileModal();
    initFloatingActionButton();
    initAdvancedFeatures();
});

// Sidebar functionality
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('expanded');
            
            // Update toggle icon
            const icon = sidebarToggle.querySelector('i');
            if (sidebar.classList.contains('expanded')) {
                icon.className = 'fas fa-chevron-left';
            } else {
                icon.className = 'fas fa-chevron-right';
            }
        });
    }
}

// Theme toggle functionality
function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }
}

function updateThemeIcon(theme) {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
}

// Navigation functionality
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get the target page
            const targetPage = this.getAttribute('data-page') || this.getAttribute('href').substring(1);
            
            // Remove active class from all nav links and pages
            navLinks.forEach(nav => nav.classList.remove('active'));
            pages.forEach(page => page.classList.remove('active'));
            
            // Add active class to clicked nav link
            this.classList.add('active');
            
            // Show target page
            const targetPageElement = document.getElementById(targetPage + '-page');
            if (targetPageElement) {
                targetPageElement.classList.add('active');
            }
            
            // Update URL without page reload
            const url = this.getAttribute('href');
            if (url && url !== '#') {
                window.history.pushState({}, '', url);
            }
        });
    });
    
    // Handle browser back/forward buttons
    window.addEventListener('popstate', function() {
        const path = window.location.pathname;
        const targetPage = path.substring(1) || 'dashboard';
        
        navLinks.forEach(nav => nav.classList.remove('active'));
        pages.forEach(page => page.classList.remove('active'));
        
        const activeNav = document.querySelector(`[data-page="${targetPage}"]`);
        const activePage = document.getElementById(targetPage + '-page');
        
        if (activeNav) activeNav.classList.add('active');
        if (activePage) activePage.classList.add('active');
    });
}

// Post modal functionality
function initPostModal() {
    const createPostBtn = document.getElementById('create-post-btn');
    const postModal = document.getElementById('post-modal');
    const modalClose = document.getElementById('modal-close');
    const cancelPost = document.getElementById('cancel-post');
    const imageInput = document.getElementById('image');
    const imagePreview = document.getElementById('image-preview');
    
    // Open modal
    if (createPostBtn) {
        createPostBtn.addEventListener('click', function() {
            postModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    // Close modal
    function closeModal() {
        postModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        
        // Reset form
        const form = postModal.querySelector('form');
        if (form) {
            form.reset();
            imagePreview.innerHTML = '';
        }
    }
    
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    if (cancelPost) {
        cancelPost.addEventListener('click', closeModal);
    }
    
    // Close modal when clicking outside
    postModal.addEventListener('click', function(e) {
        if (e.target === postModal) {
            closeModal();
        }
    });
    
    // Image preview
    if (imageInput) {
        imageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 100%; height: auto; border-radius: 10px; margin-top: 10px;">`;
                };
                reader.readAsDataURL(file);
            } else {
                imagePreview.innerHTML = '';
            }
        });
    }
}

// Search functionality
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    function performSearch() {
        const query = searchInput.value.trim();
        if (query) {
            console.log('Searching for:', query);
            // Implement actual search functionality here
            showNotification('Search functionality coming soon!', 'info');
        }
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

// Flash messages functionality
function initFlashMessages() {
    const flashMessages = document.querySelectorAll('.flash-message');
    
    flashMessages.forEach(message => {
        const closeBtn = message.querySelector('.flash-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                message.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    message.remove();
                }, 300);
            });
        }
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (message.parentNode) {
                message.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    message.remove();
                }, 300);
            }
        }, 5000);
    });
}

// Post actions functionality
function initPostActions() {
    const likeButtons = document.querySelectorAll('.like-btn');
    
    likeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const postId = this.getAttribute('data-post-id');
            
            // Optimistic UI update
            this.classList.toggle('liked');
            const likeCount = this.querySelector('span');
            const currentCount = parseInt(likeCount.textContent);
            
            if (this.classList.contains('liked')) {
                likeCount.textContent = currentCount + 1;
                this.style.color = 'var(--primary-color)';
            } else {
                likeCount.textContent = currentCount - 1;
                this.style.color = '';
            }
            
            // Send like request to server
            fetch(`/like_post/${postId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            })
            .then(response => response.json())
            .then(data => {
                // Update with actual count from server
                likeCount.textContent = data.likes;
            })
            .catch(error => {
                console.error('Error:', error);
                // Revert optimistic update on error
                this.classList.toggle('liked');
                likeCount.textContent = currentCount;
                this.style.color = '';
                showNotification('Failed to update like. Please try again.', 'error');
            });
        });
    });
}

// Utility function to show notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `flash-message flash-${type}`;
    notification.innerHTML = `
        ${message}
        <button class="flash-close">&times;</button>
    `;
    
    let container = document.querySelector('.flash-messages');
    if (!container) {
        container = document.createElement('div');
        container.className = 'flash-messages';
        document.body.appendChild(container);
    }
    
    container.appendChild(notification);
    
    // Add close functionality
    const closeBtn = notification.querySelector('.flash-close');
    closeBtn.addEventListener('click', function() {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    });
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, 5000);
}

// Add slideOutRight animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Handle widget animations
function animateWidgets() {
    const widgets = document.querySelectorAll('.widget');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'slideInUp 0.6s ease forwards';
            }
        });
    });
    
    widgets.forEach(widget => {
        observer.observe(widget);
    });
}

// Add slideInUp animation
const slideUpStyle = document.createElement('style');
slideUpStyle.textContent = `
    @keyframes slideInUp {
        from {
            transform: translateY(30px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(slideUpStyle);

// Initialize widget animations
animateWidgets();

// Handle responsive sidebar on mobile
function handleMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content-wrapper');
    
    function checkScreenSize() {
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('expanded');
        }
    }
    
    window.addEventListener('resize', checkScreenSize);
    checkScreenSize(); // Check on initial load
}

handleMobileSidebar();

// Initialize animations
function initAnimations() {
    // Fade in widgets on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInScale 0.6s ease forwards';
                entry.target.style.opacity = '1';
            }
        });
    }, observerOptions);
    
    // Observe all widgets and cards
    document.querySelectorAll('.widget, .post-card, .job-card').forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
}

// Initialize interactive elements
function initInteractiveElements() {
    // Add ripple effect to buttons
    document.querySelectorAll('.btn-primary, .btn-secondary, .btn-modern').forEach(button => {
        button.addEventListener('click', createRipple);
    });
    
    // Enhance job cards with hover effects
    document.querySelectorAll('.job-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-6px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Add smooth hover animations to widgets
    document.querySelectorAll('.widget').forEach(widget => {
        let timeout;
        widget.addEventListener('mouseenter', function() {
            clearTimeout(timeout);
            this.style.transform = 'translateY(-6px)';
        });
        
        widget.addEventListener('mouseleave', function() {
            timeout = setTimeout(() => {
                this.style.transform = 'translateY(0)';
            }, 100);
        });
    });
}

// Progressive enhancement
function initProgressiveEnhancement() {
    // Enhance search with real-time feedback
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const value = this.value.trim();
            
            if (value.length > 2) {
                searchTimeout = setTimeout(() => {
                    performLiveSearch(value);
                }, 300);
            }
        });
    }
    
    // Add loading states to buttons
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach(btn => {
        btn.addEventListener('click', function(e) {
            if (this.classList.contains('loading')) return;
            
            // Add loading state for form submissions
            if (this.type === 'submit') {
                this.classList.add('loading');
                this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            }
        });
    });
    
    // Enhance form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearFieldError);
        });
    });
}

// Create ripple effect
function createRipple(event) {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Live search functionality
function performLiveSearch(query) {
    // Add search suggestions or filtering here
    console.log('Searching for:', query);
    
    // Example: Filter visible posts
    const posts = document.querySelectorAll('.post-card');
    posts.forEach(post => {
        const content = post.textContent.toLowerCase();
        const isVisible = content.includes(query.toLowerCase());
        post.style.display = isVisible ? 'block' : 'none';
        
        if (isVisible) {
            post.style.animation = 'fadeInScale 0.3s ease';
        }
    });
}

// Form validation
function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    // Remove existing error states
    field.classList.remove('error');
    const errorMsg = field.parentNode.querySelector('.field-error');
    if (errorMsg) errorMsg.remove();
    
    // Basic validation
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    if (field.type === 'email' && value && !isValidEmail(value)) {
        showFieldError(field, 'Please enter a valid email address');
        return false;
    }
    
    return true;
}

function clearFieldError(event) {
    const field = event.target;
    field.classList.remove('error');
    const errorMsg = field.parentNode.querySelector('.field-error');
    if (errorMsg) errorMsg.remove();
}

function showFieldError(field, message) {
    field.classList.add('error');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    field.parentNode.appendChild(errorDiv);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Add CSS for new effects
const enhancedStyles = document.createElement('style');
enhancedStyles.textContent = `
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: rippleEffect 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes rippleEffect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .loading {
        opacity: 0.7;
        pointer-events: none;
    }
    
    .field-error {
        color: var(--error-color);
        font-size: 12px;
        margin-top: 4px;
        animation: slideInUp 0.2s ease;
    }
    
    .error {
        border-color: var(--error-color) !important;
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1) !important;
    }
    
    /* Enhanced button styles */
    .btn-primary, .btn-secondary, .btn-modern {
        position: relative;
        overflow: hidden;
    }
    
    /* Smooth transitions for all interactive elements */
    .interactive-element {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    /* Enhanced focus states */
    button:focus, input:focus, textarea:focus {
        outline: none;
        box-shadow: 0 0 0 3px rgba(82, 50, 139, 0.2);
    }
    
    /* Loading animation */
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    .fa-spin {
        animation: spin 1s linear infinite;
    }
`;
document.head.appendChild(enhancedStyles);

// Edit Profile Modal functionality
function initEditProfileModal() {
    const editBtn = document.getElementById('edit-profile-btn');
    const modal = document.getElementById('edit-profile-modal');
    const closeBtn = document.getElementById('edit-profile-close');
    const cancelBtn = document.getElementById('cancel-edit');
    const bioTextarea = document.getElementById('edit-bio');
    const charCount = document.getElementById('bio-char-count');
    const fileInput = document.getElementById('profile-image-input');
    const uploadArea = document.getElementById('profile-upload-area');
    const imagePreview = document.getElementById('profile-image-preview');

    if (!editBtn || !modal) return;

    // Open modal
    editBtn.addEventListener('click', function() {
        modal.style.display = 'flex';
        modal.classList.add('bounce-in');
        document.body.style.overflow = 'hidden';
        
        // Update character count
        if (bioTextarea && charCount) {
            charCount.textContent = bioTextarea.value.length;
        }
    });

    // Close modal functions
    function closeModal() {
        modal.classList.remove('bounce-in');
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            modal.style.display = 'none';
            modal.style.animation = '';
            document.body.style.overflow = 'auto';
        }, 300);
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    // Close on backdrop click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeModal();
    });

    // Bio character counter
    if (bioTextarea && charCount) {
        bioTextarea.addEventListener('input', function() {
            const length = this.value.length;
            charCount.textContent = length;
            
            if (length > 500) {
                charCount.style.color = 'var(--error-color)';
                this.style.borderColor = 'var(--error-color)';
            } else {
                charCount.style.color = 'var(--text-secondary)';
                this.style.borderColor = 'var(--border-color)';
            }
        });
    }

    // File upload handling
    if (uploadArea && fileInput) {
        uploadArea.addEventListener('click', () => fileInput.click());

        // Drag and drop
        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFileSelection(files[0]);
            }
        });

        fileInput.addEventListener('change', function() {
            if (this.files.length > 0) {
                handleFileSelection(this.files[0]);
            }
        });

        function handleFileSelection(file) {
            if (!file.type.startsWith('image/')) {
                showNotification('Please select a valid image file', 'error');
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                showNotification('File size must be less than 5MB', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = function(e) {
                if (imagePreview) {
                    imagePreview.innerHTML = `
                        <img src="${e.target.result}" alt="Preview" style="max-width: 200px; max-height: 200px; border-radius: 8px;">
                        <button type="button" onclick="this.parentNode.innerHTML=''" style="margin-top: 8px; padding: 4px 8px; background: var(--error-color); color: white; border: none; border-radius: 4px; cursor: pointer;">Remove</button>
                    `;
                }
            };
            reader.readAsDataURL(file);
        }
    }
}

// Floating Action Button functionality
function initFloatingActionButton() {
    const fabMain = document.getElementById('fab-main');
    const fabMenu = document.getElementById('fab-menu');
    const fabItems = document.querySelectorAll('.fab-item');

    if (!fabMain || !fabMenu) return;

    let isOpen = false;

    fabMain.addEventListener('click', function() {
        isOpen = !isOpen;
        
        if (isOpen) {
            this.classList.add('active');
            fabMenu.classList.add('active');
            
            // Animate items with stagger
            fabItems.forEach((item, index) => {
                setTimeout(() => {
                    item.style.animation = 'bounceIn 0.4s ease forwards';
                }, index * 100);
            });
        } else {
            this.classList.remove('active');
            fabMenu.classList.remove('active');
        }
    });

    // Handle fab item clicks
    fabItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.stopPropagation();
            const action = this.dataset.action;
            
            // Add click animation
            this.style.animation = 'bounceIn 0.3s ease';
            
            handleFabAction(action);
            
            // Close menu
            setTimeout(() => {
                fabMain.classList.remove('active');
                fabMenu.classList.remove('active');
                isOpen = false;
            }, 200);
        });
    });

    // Close FAB when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.floating-actions') && isOpen) {
            fabMain.classList.remove('active');
            fabMenu.classList.remove('active');
            isOpen = false;
        }
    });
}

// Handle floating action button actions
function handleFabAction(action) {
    switch(action) {
        case 'post':
            const createPostBtn = document.getElementById('create-post-btn');
            if (createPostBtn) createPostBtn.click();
            break;
        case 'connect':
            navigateToPage('connections-page');
            showNotification('Opening connections...', 'success');
            break;
        case 'job':
            navigateToPage('jobs-page');
            showNotification('Opening jobs...', 'success');
            break;
        case 'message':
            navigateToPage('messages-page');
            showNotification('Opening messages...', 'success');
            break;
    }
}

// Advanced features and enhancements
function initAdvancedFeatures() {
    // Enhanced skill tag interactions
    const skillTags = document.querySelectorAll('.skill-tag');
    skillTags.forEach(tag => {
        tag.addEventListener('click', function() {
            this.classList.add('glow-effect');
            setTimeout(() => this.classList.remove('glow-effect'), 2000);
        });
    });

    // Enhanced avatar hover effect
    const avatarContainer = document.querySelector('.profile-avatar-container');
    if (avatarContainer) {
        avatarContainer.addEventListener('click', function() {
            const editBtn = document.getElementById('edit-profile-btn');
            if (editBtn) editBtn.click();
        });
    }

    // Auto-save functionality for forms
    const formInputs = document.querySelectorAll('.form-input, .form-textarea');
    formInputs.forEach(input => {
        let saveTimeout;
        input.addEventListener('input', function() {
            clearTimeout(saveTimeout);
            this.style.borderColor = 'var(--warning-color)';
            
            saveTimeout = setTimeout(() => {
                this.style.borderColor = 'var(--success-color)';
                setTimeout(() => {
                    this.style.borderColor = 'var(--border-color)';
                }, 1000);
            }, 1000);
        });
    });

    // Enhanced button interactions with sound effects (visual feedback)
    const modernButtons = document.querySelectorAll('.btn-modern');
    modernButtons.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px) scale(1.02)';
        });
        
        btn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
        
        btn.addEventListener('mousedown', function() {
            this.style.transform = 'translateY(1px) scale(0.98)';
        });
        
        btn.addEventListener('mouseup', function() {
            this.style.transform = 'translateY(-2px) scale(1.02)';
        });
    });

    // Parallax effect for widgets
    window.addEventListener('scroll', function() {
        const widgets = document.querySelectorAll('.widget');
        const scrollY = window.scrollY;
        
        widgets.forEach((widget, index) => {
            const speed = 0.5 + (index * 0.1);
            const yPos = -(scrollY * speed);
            widget.style.transform = `translateY(${yPos}px)`;
        });
    });

    // Enhanced search with real-time highlighting
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const query = this.value.toLowerCase();
            const searchableElements = document.querySelectorAll('.post-card, .job-card, .widget');
            
            searchableElements.forEach(element => {
                const text = element.textContent.toLowerCase();
                const isMatch = text.includes(query);
                
                if (query.length > 0) {
                    if (isMatch) {
                        element.style.border = '2px solid var(--primary-color)';
                        element.style.boxShadow = 'var(--shadow-lg)';
                        element.style.transform = 'scale(1.02)';
                    } else {
                        element.style.opacity = '0.5';
                        element.style.transform = 'scale(0.98)';
                    }
                } else {
                    // Reset styles
                    element.style.border = '';
                    element.style.boxShadow = '';
                    element.style.opacity = '';
                    element.style.transform = '';
                }
            });
        });
    }

    // Smart notifications system
    createNotificationSystem();
}

// Enhanced notification system
function createNotificationSystem() {
    const notificationContainer = document.createElement('div');
    notificationContainer.id = 'notification-container';
    notificationContainer.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-width: 400px;
    `;
    document.body.appendChild(notificationContainer);
}

function showNotification(message, type = 'info', duration = 4000) {
    const container = document.getElementById('notification-container');
    if (!container) return;

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        background: var(--bg-card);
        border: 1px solid var(--border-color);
        border-radius: 12px;
        padding: 16px 20px;
        box-shadow: var(--shadow-lg);
        transform: translateX(100%);
        transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        border-left: 4px solid ${type === 'success' ? 'var(--success-color)' : 
                                  type === 'error' ? 'var(--error-color)' : 
                                  type === 'warning' ? 'var(--warning-color)' : 
                                  'var(--primary-color)'};
    `;

    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 
                 type === 'warning' ? 'exclamation-triangle' : 'info-circle';

    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <i class="fas fa-${icon}" style="color: ${type === 'success' ? 'var(--success-color)' : 
                                                      type === 'error' ? 'var(--error-color)' : 
                                                      type === 'warning' ? 'var(--warning-color)' : 
                                                      'var(--primary-color)'}; font-size: 18px;"></i>
            <span style="color: var(--text-primary); font-weight: 500;">${message}</span>
            <button onclick="this.parentNode.parentNode.remove()" style="background: none; border: none; color: var(--text-secondary); cursor: pointer; font-size: 16px; margin-left: auto;">×</button>
        </div>
    `;

    container.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    // Auto remove
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 400);
        }
    }, duration);
}
