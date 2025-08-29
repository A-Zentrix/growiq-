// Advanced All-in-One Dashboard JavaScript (Without Messaging)

// Global variables
let currentSection = 'home';
let currentNetworkTab = 'connections';

// Ensure left navigation is always visible
function ensureNavigationVisible() {
    const leftNav = document.querySelector('.left-nav');
    if (leftNav) {
        leftNav.style.display = 'flex';
        leftNav.style.visibility = 'visible';
        leftNav.style.opacity = '1';
        leftNav.style.width = '70px';
        leftNav.style.height = '100vh';
        leftNav.style.position = 'fixed';
        leftNav.style.left = '0';
        leftNav.style.top = '0';
        leftNav.style.zIndex = '1000';
        console.log('Left navigation visibility ensured');
    } else {
        console.log('Left navigation element not found');
    }
}

// Handle top button above Profile
function handleTopButton() {
    console.log('Top button clicked!');
    // You can customize this function to do whatever you want
    // For example: show a welcome modal, redirect to a specific page, etc.
    showNotification('Welcome to Glow-IQ! Get started with your professional journey.', 'success');
    
    // Optional: Scroll to a specific section or show a modal
    // showSection('welcome');
    // showWelcomeModal();
}

// Profile Management Functions
function toggleProfileEdit() {
    const form = document.getElementById('profileEditForm');
    const sidebar = document.getElementById('rightSidebar');
    
    if (form.style.display === 'none' || form.style.display === '') {
        form.style.display = 'block';
        form.scrollIntoView({ behavior: 'smooth' });
        // Hide sidebar when profile edit is open
        if (sidebar) {
            sidebar.style.display = 'none';
        }
        // Add active class to profile section
        document.getElementById('profile-section').classList.add('active');
        document.body.classList.add('profile-active');
    } else {
        form.style.display = 'none';
        // Show sidebar when profile edit is closed
        if (sidebar) {
            sidebar.style.display = 'block';
        }
        // Remove active class from profile section
        document.getElementById('profile-section').classList.remove('active');
        document.body.classList.remove('profile-active');
    }
}

function handleProfileImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            showNotification('Image size should be less than 5MB', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('profileImage').src = e.target.result;
            showNotification('Profile image updated!', 'success');
        };
        reader.readAsDataURL(file);
        
        // Here you would typically upload the file to the server
        uploadProfileImage(file);
    }
}

function uploadProfileImage(file) {
    const formData = new FormData();
    formData.append('profile_image', file);
    
    // Show loading state
    const profileImage = document.getElementById('profileImage');
    if (profileImage) {
        profileImage.classList.add('loading');
    }
    
    fetch('/api/upload-profile-image', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Profile image uploaded successfully!', 'success');
            
            // Update profile image on the page
            if (profileImage && data.filename) {
                profileImage.src = `/static/uploads/${data.filename}`;
                profileImage.classList.remove('loading');
                
                // Add success animation
                profileImage.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    profileImage.style.transform = 'scale(1)';
                }, 200);
            }
            
            // Update all other profile images on the page
            const allProfileImages = document.querySelectorAll('img[alt*="profile"], img[alt*="Profile"], .profile-avatar img');
            allProfileImages.forEach(img => {
                if (img !== profileImage && data.filename) {
                    img.src = `/static/uploads/${data.filename}`;
                }
            });
        } else {
            showNotification('Failed to upload image: ' + data.message, 'error');
            if (profileImage) {
                profileImage.classList.remove('loading');
            }
        }
    })
    .catch(error => {
        console.error('Error uploading image:', error);
        showNotification('Failed to upload image', 'error');
        if (profileImage) {
            profileImage.classList.remove('loading');
        }
    });
}

function saveProfile(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const profileData = {
        first_name: formData.get('firstName'),
        last_name: formData.get('lastName'),
        title: formData.get('title'),
        company: formData.get('company'),
        industry: formData.get('industry'),
        experience: formData.get('experience'),
        bio: formData.get('bio'),
        skills: formData.get('skills'),
        interests: formData.get('interests'),
        phone: formData.get('phone'),
        location: formData.get('location'),
        linkedin_url: formData.get('linkedin'),
        github_url: formData.get('github'),
        portfolio_url: formData.get('portfolio')
    };
    
    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;
    
    // Send profile data to server
    fetch('/api/update-profile', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Profile updated successfully!', 'success');
            toggleProfileEdit();
            // Update the profile display
            updateProfileDisplay(profileData);
        } else {
            showNotification('Failed to update profile: ' + data.message, 'error');
        }
    })
    .catch(error => {
        console.error('Error updating profile:', error);
        showNotification('Failed to update profile', 'error');
    })
    .finally(() => {
        // Restore button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

function updateProfileDisplay(profileData) {
    // Update profile name
    const nameElements = document.querySelectorAll('.profile-info-large h1');
    nameElements.forEach(el => {
        el.textContent = `${profileData.first_name} ${profileData.last_name}`;
    });
    
    // Update profile title
    const titleElements = document.querySelectorAll('.profile-title');
    titleElements.forEach(el => {
        el.textContent = profileData.title || 'Professional';
    });
    
    // Update company
    const companyElements = document.querySelectorAll('.profile-company');
    companyElements.forEach(el => {
        el.textContent = profileData.company || 'Company';
    });
    
    // Update location
    const locationElements = document.querySelectorAll('.profile-location');
    locationElements.forEach(el => {
        el.textContent = profileData.location || 'Location';
    });
}

function downloadProfile() {
    showNotification('CV download feature coming soon!', 'info');
    // Here you would implement the CV download functionality
    // This could generate a PDF from the profile data
}

// Enhanced Profile Management Functions
function openImageEditor() {
    document.getElementById('imageEditorModal').style.display = 'flex';
}

function closeImageEditor() {
    document.getElementById('imageEditorModal').style.display = 'none';
    // Reset image preview
    document.getElementById('profileImagePreviewContainer').style.display = 'none';
    document.getElementById('profileImageUpload').value = '';
}

function handleProfileImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            showNotification('Image size should be less than 5MB', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('profileImagePreview').src = e.target.result;
            document.getElementById('profileImagePreviewContainer').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

function rotateImage(degrees) {
    const img = document.getElementById('profileImagePreview');
    const currentRotation = img.style.transform.replace(/[^\d-]/g, '') || 0;
    const newRotation = parseInt(currentRotation) + degrees;
    img.style.transform = `rotate(${newRotation}deg)`;
}

function resetImage() {
    const img = document.getElementById('profileImagePreview');
    img.style.transform = 'rotate(0deg)';
}

function saveProfileImage() {
    const fileInput = document.getElementById('profileImageUpload');
    if (fileInput.files.length > 0) {
        uploadProfileImage(fileInput.files[0]);
        closeImageEditor();
    } else {
        showNotification('Please select an image first', 'error');
    }
}

function shareProfile() {
    document.getElementById('profileSharingModal').style.display = 'flex';
    generateQRCode();
}

function closeProfileSharing() {
    document.getElementById('profileSharingModal').style.display = 'none';
}

function copyProfileLink() {
    const linkInput = document.getElementById('profileLink');
    linkInput.select();
    document.execCommand('copy');
    showNotification('Profile link copied to clipboard!', 'success');
}

function shareOnLinkedIn() {
    const profileUrl = document.getElementById('profileLink').value;
    const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(profileUrl)}`;
    window.open(linkedinUrl, '_blank');
}

function shareOnTwitter() {
    const profileUrl = document.getElementById('profileLink').value;
    const twitterUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(profileUrl)}&text=Check out my professional profile!`;
    window.open(twitterUrl, '_blank');
}

function shareOnFacebook() {
    const profileUrl = document.getElementById('profileLink').value;
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(profileUrl)}`;
    window.open(facebookUrl, '_blank');
}

function generateQRCode() {
    const profileUrl = document.getElementById('profileLink').value;
    const qrContainer = document.getElementById('qrCode');
    
    // Simple QR code generation (you can use a library like qrcode.js for better results)
    qrContainer.innerHTML = `
        <div style="text-align: center; padding: 1rem;">
            <i class="fas fa-qrcode" style="font-size: 4rem; color: var(--primary-color);"></i>
            <p style="margin-top: 0.5rem; font-size: 0.875rem;">QR Code for Profile</p>
        </div>
    `;
}

function downloadQRCode() {
    showNotification('QR Code download feature coming soon!', 'info');
    // Here you would implement QR code download functionality
}

function previewProfile() {
    const form = document.getElementById('profileForm');
    const formData = new FormData(form);
    
    // Create preview content
    const previewContent = `
        <div class="profile-preview">
            <div class="preview-header">
                <h2>${formData.get('firstName')} ${formData.get('lastName')}</h2>
                <p class="preview-title">${formData.get('title') || 'Professional'}</p>
                <p class="preview-company">${formData.get('company') || 'Company'}</p>
                <p class="preview-location">${formData.get('location') || 'Location'}</p>
            </div>
            <div class="preview-bio">
                <h4>About</h4>
                <p>${formData.get('bio') || 'No bio provided'}</p>
            </div>
            <div class="preview-skills">
                <h4>Skills</h4>
                <p>${formData.get('skills') || 'No skills listed'}</p>
            </div>
            <div class="preview-education">
                <h4>Education</h4>
                <p>${formData.get('education') || 'No education information'}</p>
            </div>
        </div>
    `;
    
    document.getElementById('profilePreviewContent').innerHTML = previewContent;
    document.getElementById('profilePreviewModal').style.display = 'flex';
}

function closeProfilePreview() {
    document.getElementById('profilePreviewModal').style.display = 'none';
}

function resetForm() {
    if (confirm('Are you sure you want to reset all changes? This cannot be undone.')) {
        document.getElementById('profileForm').reset();
        showNotification('Form reset to original values', 'info');
    }
}

// Form Validation Functions
function validateField(field) {
    const errorElement = document.getElementById(field.name + '-error');
    const errorMessage = getFieldErrorMessage(field);
    
    if (errorMessage) {
        field.classList.remove('valid');
        field.classList.add('error');
        if (errorElement) {
            errorElement.textContent = errorMessage;
            errorElement.style.display = 'block';
        }
        return false;
    } else {
        field.classList.remove('error');
        field.classList.add('valid');
        if (errorElement) {
            errorElement.style.display = 'none';
        }
        return true;
    }
}

function getFieldErrorMessage(field) {
    const value = field.value.trim();
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        return `${field.previousElementSibling.textContent.replace(' *', '')} is required`;
    }
    
    // Length validation
    if (field.hasAttribute('minlength') && value.length < field.minlength) {
        return `Minimum ${field.minlength} characters required`;
    }
    
    if (field.hasAttribute('maxlength') && value.length > field.maxlength) {
        return `Maximum ${field.maxlength} characters allowed`;
    }
    
    // Pattern validation
    if (field.hasAttribute('pattern') && value) {
        const pattern = new RegExp(field.pattern);
        if (!pattern.test(value)) {
            if (field.name === 'firstName' || field.name === 'lastName') {
                return 'Only letters and spaces are allowed';
            } else if (field.name === 'phone') {
                return 'Please enter a valid phone number';
            }
        }
    }
    
    // Email validation
    if (field.type === 'email' && value) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
            return 'Please enter a valid email address';
        }
    }
    
    // URL validation
    if (field.type === 'url' && value) {
        try {
            new URL(value);
        } catch {
            return 'Please enter a valid URL';
        }
    }
    
    return '';
}

function updateCharCount(field, maxLength) {
    const charCountElement = document.getElementById(field.name + '-char-count');
    if (charCountElement) {
        const currentLength = field.value.length;
        charCountElement.textContent = currentLength;
        
        // Update color based on character count
        const charCountDiv = charCountElement.parentElement;
        charCountDiv.classList.remove('warning', 'error');
        
        if (currentLength > maxLength * 0.9) {
            charCountDiv.classList.add('warning');
        }
        if (currentLength > maxLength) {
            charCountDiv.classList.add('error');
        }
    }
}

function validateForm(form) {
    const fields = form.querySelectorAll('input[required], textarea[required], select[required]');
    let isValid = true;
    
    fields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    return isValid;
}

// Enhanced save profile function
function saveProfile(event) {
    event.preventDefault();
    
    // Validate form before submission
    if (!validateForm(event.target)) {
        showNotification('Please fix the errors in the form before saving', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    const profileData = {
        first_name: formData.get('firstName'),
        last_name: formData.get('lastName'),
        title: formData.get('title'),
        company: formData.get('company'),
        industry: formData.get('industry'),
        experience: formData.get('experience'),
        experience_years: formData.get('experience_years'),
        bio: formData.get('bio'),
        skills: formData.get('skills'),
        interests: formData.get('interests'),
        education: formData.get('education'),
        certifications: formData.get('certifications'),
        phone: formData.get('phone'),
        location: formData.get('location'),
        website: formData.get('website'),
        linkedin_url: formData.get('linkedin'),
        github_url: formData.get('github'),
        twitter_url: formData.get('twitter'),
        portfolio_url: formData.get('portfolio'),
        profile_visibility: formData.get('profile_visibility'),
        show_email: formData.get('show_email') === 'true',
        show_phone: formData.get('show_phone') === 'true'
    };
    
    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;
    
    // Send profile data to server
    fetch('/api/update-profile', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Profile updated successfully!', 'success');
            toggleProfileEdit();
            // Update the profile display
            updateProfileDisplay(profileData);
        } else {
            showNotification('Failed to update profile: ' + data.message, 'error');
        }
    })
    .catch(error => {
        console.error('Error updating profile:', error);
        showNotification('Failed to update profile', 'error');
    })
    .finally(() => {
        // Restore button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    setupEventListeners();
    loadInitialData();
    
    // Ensure navigation is visible on page load
    setTimeout(() => {
        ensureNavigationVisible();
    }, 100);
    
    // Also ensure navigation is visible after all resources load
    window.addEventListener('load', function() {
        ensureNavigationVisible();
    });
});

// Initialize Dashboard
function initializeDashboard() {
    console.log('Initializing Advanced Dashboard...');
    showSection('home');
    initializeCharts();
    setupRealTimeUpdates();
    
    // Ensure left navigation is always visible
    ensureNavigationVisible();
    
    // Initialize streak calendar for home section
    setTimeout(() => {
        initializeStreakCalendar();
    }, 200);
    
    // Add scroll event listener to continuously manage sidebar visibility
    window.addEventListener('scroll', manageSidebarVisibility);
}

// Function to manage sidebar visibility based on current section
function manageSidebarVisibility() {
    const profileSection = document.getElementById('profile-section');
    const sidebar = document.getElementById('rightSidebar');
    
    if (profileSection && sidebar) {
        // Check if profile section is visible
        const profileRect = profileSection.getBoundingClientRect();
        const isProfileVisible = profileRect.top < window.innerHeight && profileRect.bottom > 0;
        
        if (isProfileVisible) {
            console.log('Hiding sidebar for profile section');
            // Completely hide sidebar for profile section
            sidebar.style.display = 'none';
            sidebar.style.visibility = 'hidden';
            sidebar.style.opacity = '0';
            sidebar.style.width = '0';
            sidebar.style.height = '0';
            sidebar.style.overflow = 'hidden';
            sidebar.style.position = 'absolute';
            sidebar.style.left = '-9999px';
            document.body.classList.add('profile-active');
            document.body.classList.add('current-section-profile');
            console.log('Sidebar completely hidden for profile section');
        } else {
            // Show sidebar for other sections
            sidebar.style.display = 'block';
            sidebar.style.visibility = 'visible';
            sidebar.style.opacity = '1';
            sidebar.style.width = '';
            sidebar.style.height = '';
            sidebar.style.overflow = '';
            sidebar.style.position = '';
            sidebar.style.left = '';
            document.body.classList.remove('profile-active');
            document.body.classList.remove('current-section-profile');
            console.log('Sidebar shown for section:', sectionName);
        }
        
        // Always ensure left navigation is visible
        ensureNavigationVisible();
    }
}

// LinkedIn-Style Profile Functions
function editSection(sectionName) {
    console.log('Editing section:', sectionName);
    
    switch(sectionName) {
        case 'about':
            editAboutSection();
            break;
        case 'experience':
            editExperienceSection();
            break;
        case 'education':
            editEducationSection();
            break;
        case 'skills':
            editSkillsSection();
            break;
        case 'certifications':
            editCertificationsSection();
            break;
        case 'interests':
            editInterestsSection();
            break;
        default:
            console.log('Unknown section:', sectionName);
    }
}

function editAboutSection() {
    const aboutContent = document.querySelector('.about-text');
    const currentText = aboutContent.textContent;
    
    // Create inline editor
    const editor = document.createElement('div');
    editor.className = 'inline-editor';
    editor.innerHTML = `
        <textarea class="edit-textarea" rows="4" placeholder="Tell us about yourself, your expertise, and what you're passionate about...">${currentText}</textarea>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveAboutSection()">Save</button>
            <button class="btn-secondary" onclick="cancelEdit('about')">Cancel</button>
        </div>
    `;
    
    aboutContent.style.display = 'none';
    aboutContent.parentNode.insertBefore(editor, aboutContent.nextSibling);
}

function saveAboutSection() {
    const editor = document.querySelector('.inline-editor');
    const textarea = editor.querySelector('.edit-textarea');
    const aboutContent = document.querySelector('.about-text');
    
    const newText = textarea.value.trim();
    
    // Update the display
    aboutContent.textContent = newText || 'No bio added yet. Click edit to add your professional summary.';
    aboutContent.style.display = 'block';
    
    // Remove editor
    editor.remove();
    
    // Save to server
    updateProfileField('bio', newText);
}

function editExperienceSection() {
    const experienceContent = document.querySelector('.experience-item') || document.querySelector('.no-content');
    
    if (experienceContent.classList.contains('no-content')) {
        // Create new experience
        createNewExperience();
    } else {
        // Edit existing experience
        editExistingExperience();
    }
}

function createNewExperience() {
    const experienceSection = document.querySelector('.section-content');
    const noContent = experienceSection.querySelector('.no-content');
    
    const editor = document.createElement('div');
    editor.className = 'inline-editor experience-editor';
    editor.innerHTML = `
        <div class="form-row">
            <div class="form-group">
                <label>Job Title *</label>
                <input type="text" class="edit-input" id="newJobTitle" placeholder="e.g., Software Engineer">
            </div>
            <div class="form-group">
                <label>Company *</label>
                <input type="text" class="edit-input" id="newCompany" placeholder="e.g., Tech Solutions Inc.">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Duration (Years)</label>
                <input type="number" class="edit-input" id="newDuration" placeholder="e.g., 5" min="0" max="50">
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea class="edit-textarea" id="newDescription" rows="3" placeholder="Describe your role and achievements..."></textarea>
            </div>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveNewExperience()">Save Experience</button>
            <button class="btn-secondary" onclick="cancelEdit('experience')">Cancel</button>
        </div>
    `;
    
    noContent.style.display = 'none';
    experienceSection.appendChild(editor);
}

function saveNewExperience() {
    const editor = document.querySelector('.experience-editor');
    const jobTitle = document.getElementById('newJobTitle').value.trim();
    const company = document.getElementById('newCompany').value.trim();
    const duration = document.getElementById('newDuration').value;
    const description = document.getElementById('newDescription').value.trim();
    
    if (!jobTitle || !company) {
        showNotification('Job title and company are required', 'error');
        return;
    }
    
    // Create new experience item
    const experienceItem = document.createElement('div');
    experienceItem.className = 'experience-item';
    experienceItem.innerHTML = `
        <div class="experience-header">
            <h4>${jobTitle}</h4>
            <span class="company-name">${company}</span>
        </div>
        <p class="experience-duration">${duration || 0} years</p>
        <p class="experience-description">${description || 'No description available.'}</p>
    `;
    
    // Replace editor with new experience
    editor.remove();
    
    // Remove no-content message if it exists
    const noContent = document.querySelector('.no-content');
    if (noContent) noContent.remove();
    
    // Add new experience to the section
    const experienceSection = document.querySelector('.section-content');
    experienceSection.appendChild(experienceItem);
    
    // Save to server
    updateProfileField('title', jobTitle);
    updateProfileField('company', company);
    updateProfileField('experience_years', duration);
    updateProfileField('bio', description);
    
    showNotification('Experience added successfully!', 'success');
}

function editSkillsSection() {
    const skillsContainer = document.querySelector('.skills-container');
    const noContent = document.querySelector('.section-content .no-content');
    
    if (skillsContainer) {
        // Edit existing skills
        editExistingSkills();
    } else {
        // Create new skills
        createNewSkills();
    }
}

function createNewSkills() {
    const skillsSection = document.querySelector('.section-content');
    const noContent = skillsSection.querySelector('.no-content');
    
    const editor = document.createElement('div');
    editor.className = 'inline-editor skills-editor';
    editor.innerHTML = `
        <div class="form-group">
            <label>Skills (comma-separated)</label>
            <input type="text" class="edit-input" id="newSkills" placeholder="e.g., Python, JavaScript, React, Node.js">
            <small>Add your key professional skills, separated by commas</small>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveNewSkills()">Save Skills</button>
            <button class="btn-secondary" onclick="cancelEdit('skills')">Cancel</button>
        </div>
    `;
    
    noContent.style.display = 'none';
    skillsSection.appendChild(editor);
}

function saveNewSkills() {
    const editor = document.querySelector('.skills-editor');
    const skillsInput = document.getElementById('newSkills');
    const skills = skillsInput.value.trim();
    
    if (!skills) {
        showNotification('Please enter at least one skill', 'error');
        return;
    }
    
    // Create skills container
    const skillsContainer = document.createElement('div');
    skillsContainer.className = 'skills-container';
    
    // Add skill tags
    skills.split(',').forEach(skill => {
        const skillTag = document.createElement('span');
        skillTag.className = 'skill-tag';
        skillTag.textContent = skill.trim();
        skillsContainer.appendChild(skillTag);
    });
    
    // Replace editor with skills
    editor.remove();
    
    // Remove no-content message if it exists
    const noContent = document.querySelector('.section-content .no-content');
    if (noContent) noContent.remove();
    
    // Add skills to the section
    const skillsSection = document.querySelector('.section-content');
    skillsSection.appendChild(skillsContainer);
    
    // Save to server
    updateProfileField('skills', skills);
    
    showNotification('Skills added successfully!', 'success');
}

function cancelEdit(sectionName) {
    const editor = document.querySelector('.inline-editor');
    if (editor) {
        editor.remove();
        
        // Show original content based on section type
        let originalContent;
        
        switch(sectionName) {
            case 'about':
                originalContent = document.querySelector('.about-text');
                break;
            case 'experience':
                originalContent = document.querySelector('.experience-item');
                break;
            case 'education':
                originalContent = document.querySelector('.education-item');
                break;
            case 'skills':
                originalContent = document.querySelector('.skills-container');
                break;
            case 'certifications':
                originalContent = document.querySelector('.certifications-container');
                break;
            case 'interests':
                originalContent = document.querySelector('.interests-container');
                break;
            default:
                // Try to find any matching content
                originalContent = document.querySelector(`.${sectionName}-text, .${sectionName}-item, .${sectionName}-container`);
        }
        
        if (originalContent) {
            originalContent.style.display = 'block';
        } else {
            // If no existing content, show no-content message
            const noContent = document.querySelector('.no-content');
            if (noContent) {
                noContent.style.display = 'block';
            }
        }
    }
}

function updateProfileField(fieldName, value) {
    const profileData = {};
    profileData[fieldName] = value;
    
    // Send to server
    fetch('/api/update-profile', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            console.log(`${fieldName} updated successfully`);
        } else {
            console.error(`Failed to update ${fieldName}:`, data.message);
        }
    })
    .catch(error => {
        console.error(`Error updating ${fieldName}:`, error);
    });
}

function openCoverEditor() {
    showNotification('Cover photo editor coming soon!', 'info');
}

function connectWithUser() {
    showNotification('Connection request sent!', 'success');
    // Here you would implement the actual connection logic
}

// Missing functions for profile editing
function editExistingExperience() {
    const experienceItem = document.querySelector('.experience-item');
    if (!experienceItem) return;
    
    const jobTitle = experienceItem.querySelector('h4').textContent;
    const company = experienceItem.querySelector('.company-name').textContent;
    const duration = experienceItem.querySelector('.experience-duration').textContent.replace(' years', '');
    const description = experienceItem.querySelector('.experience-description').textContent;
    
    // Create editor
    const editor = document.createElement('div');
    editor.className = 'inline-editor experience-editor';
    editor.innerHTML = `
        <div class="form-row">
            <div class="form-group">
                <label>Job Title *</label>
                <input type="text" class="edit-input" id="editJobTitle" value="${jobTitle}">
            </div>
            <div class="form-group">
                <label>Company *</label>
                <input type="text" class="edit-input" id="editCompany" value="${company}">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Duration (Years)</label>
                <input type="number" class="edit-input" id="editDuration" value="${duration}" min="0" max="50">
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea class="edit-textarea" id="editDescription" rows="3">${description}</textarea>
            </div>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveExistingExperience()">Update Experience</button>
            <button class="btn-secondary" onclick="cancelEdit('experience')">Cancel</button>
        </div>
    `;
    
    // Hide original content and show editor
    experienceItem.style.display = 'none';
    experienceItem.parentNode.insertBefore(editor, experienceItem.nextSibling);
}

function saveExistingExperience() {
    const editor = document.querySelector('.experience-editor');
    const experienceItem = document.querySelector('.experience-item');
    
    const jobTitle = document.getElementById('editJobTitle').value.trim();
    const company = document.getElementById('editCompany').value.trim();
    const duration = document.getElementById('editDuration').value;
    const description = document.getElementById('editDescription').value.trim();
    
    if (!jobTitle || !company) {
        showNotification('Job title and company are required', 'error');
        return;
    }
    
    // Update the experience item
    experienceItem.querySelector('h4').textContent = jobTitle;
    experienceItem.querySelector('.company-name').textContent = company;
    experienceItem.querySelector('.experience-duration').textContent = `${duration || 0} years`;
    experienceItem.querySelector('.experience-description').textContent = description || 'No description available.';
    
    // Show original content and remove editor
    experienceItem.style.display = 'block';
    editor.remove();
    
    // Save to server
    updateProfileField('title', jobTitle);
    updateProfileField('company', company);
    updateProfileField('experience_years', duration);
    updateProfileField('bio', description);
    
    showNotification('Experience updated successfully!', 'success');
}

function editEducationSection() {
    const educationItem = document.querySelector('.education-item');
    const noContent = document.querySelector('.section-content .no-content');
    
    if (educationItem) {
        // Edit existing education
        editExistingEducation();
    } else {
        // Create new education
        createNewEducation();
    }
}

function editExistingEducation() {
    const educationItem = document.querySelector('.education-item');
    const currentText = educationItem.querySelector('.education-text').textContent;
    
    const editor = document.createElement('div');
    editor.className = 'inline-editor education-editor';
    editor.innerHTML = `
        <div class="form-group">
            <label>Education</label>
            <textarea class="edit-textarea" id="editEducation" rows="4" placeholder="Your educational background, degrees, institutions...">${currentText}</textarea>
            <small>Include your degrees, institutions, and graduation years</small>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveEducation()">Update Education</button>
            <button class="btn-secondary" onclick="cancelEdit('education')">Cancel</button>
        </div>
    `;
    
    educationItem.style.display = 'none';
    educationItem.parentNode.insertBefore(editor, educationItem.nextSibling);
}

function createNewEducation() {
    const educationSection = document.querySelector('.section-content');
    const noContent = educationSection.querySelector('.no-content');
    
    const editor = document.createElement('div');
    editor.className = 'inline-editor education-editor';
    editor.innerHTML = `
        <div class="form-group">
            <label>Education</label>
            <textarea class="edit-textarea" id="newEducation" rows="4" placeholder="Your educational background, degrees, institutions..."></textarea>
            <small>Include your degrees, institutions, and graduation years</small>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveNewEducation()">Save Education</button>
            <button class="btn-secondary" onclick="cancelEdit('education')">Cancel</button>
        </div>
    `;
    
    noContent.style.display = 'none';
    educationSection.appendChild(editor);
}

function saveEducation() {
    const editor = document.querySelector('.education-editor');
    const educationItem = document.querySelector('.education-item');
    const textarea = editor.querySelector('textarea');
    const newText = textarea.value.trim();
    
    if (educationItem) {
        // Update existing
        educationItem.querySelector('.education-text').textContent = newText || 'No education added yet.';
        educationItem.style.display = 'block';
    }
    
    editor.remove();
    updateProfileField('education', newText);
    showNotification('Education updated successfully!', 'success');
}

function saveNewEducation() {
    const editor = document.querySelector('.education-editor');
    const textarea = editor.querySelector('textarea');
    const newText = textarea.value.trim();
    
    if (!newText) {
        showNotification('Please enter education details', 'error');
        return;
    }
    
    // Create new education item
    const educationItem = document.createElement('div');
    educationItem.className = 'education-item';
    educationItem.innerHTML = `
        <p class="education-text">${newText}</p>
    `;
    
    // Replace editor with new education
    editor.remove();
    
    // Remove no-content message if it exists
    const noContent = document.querySelector('.section-content .no-content');
    if (noContent) noContent.remove();
    
    // Add new education to the section
    const educationSection = document.querySelector('.section-content');
    educationSection.appendChild(educationItem);
    
    // Save to server
    updateProfileField('education', newText);
    showNotification('Education added successfully!', 'success');
}

function editExistingSkills() {
    const skillsContainer = document.querySelector('.skills-container');
    const currentSkills = Array.from(skillsContainer.querySelectorAll('.skill-tag'))
        .map(tag => tag.textContent)
        .join(', ');
    
    const editor = document.createElement('div');
    editor.className = 'inline-editor skills-editor';
    editor.innerHTML = `
        <div class="form-group">
            <label>Skills (comma-separated)</label>
            <input type="text" class="edit-input" id="editSkills" value="${currentSkills}" placeholder="e.g., Python, JavaScript, React, Node.js">
            <small>Add your key professional skills, separated by commas</small>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveExistingSkills()">Update Skills</button>
            <button class="btn-secondary" onclick="cancelEdit('skills')">Cancel</button>
        </div>
    `;
    
    skillsContainer.style.display = 'none';
    skillsContainer.parentNode.insertBefore(editor, skillsContainer.nextSibling);
}

function saveExistingSkills() {
    const editor = document.querySelector('.skills-editor');
    const skillsContainer = document.querySelector('.skills-container');
    const skillsInput = document.getElementById('editSkills');
    const skills = skillsInput.value.trim();
    
    if (!skills) {
        showNotification('Please enter at least one skill', 'error');
        return;
    }
    
    // Update skills container
    skillsContainer.innerHTML = '';
    skills.split(',').forEach(skill => {
        const skillTag = document.createElement('span');
        skillTag.className = 'skill-tag';
        skillTag.textContent = skill.trim();
        skillsContainer.appendChild(skillTag);
    });
    
    // Show skills and remove editor
    skillsContainer.style.display = 'flex';
    editor.remove();
    
    // Save to server
    updateProfileField('skills', skills);
    showNotification('Skills updated successfully!', 'success');
}

function editCertificationsSection() {
    const certificationsContainer = document.querySelector('.certifications-container');
    const noContent = document.querySelector('.section-content .no-content');
    
    if (certificationsContainer) {
        // Edit existing certifications
        editExistingCertifications();
    } else {
        // Create new certifications
        createNewCertifications();
    }
}

function editExistingCertifications() {
    const certificationsContainer = document.querySelector('.certifications-container');
    const currentText = certificationsContainer.querySelector('.certifications-text').textContent;
    
    const editor = document.createElement('div');
    editor.className = 'inline-editor certifications-editor';
    editor.innerHTML = `
        <div class="form-group">
            <label>Certifications</label>
            <textarea class="edit-textarea" id="editCertifications" rows="4" placeholder="Your professional certifications, licenses...">${currentText}</textarea>
            <small>List your professional certifications and licenses</small>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveCertifications()">Update Certifications</button>
            <button class="btn-secondary" onclick="cancelEdit('certifications')">Cancel</button>
        </div>
    `;
    
    certificationsContainer.style.display = 'none';
    certificationsContainer.parentNode.insertBefore(editor, certificationsContainer.nextSibling);
}

function createNewCertifications() {
    const certificationsSection = document.querySelector('.section-content');
    const noContent = certificationsSection.querySelector('.no-content');
    
    const editor = document.createElement('div');
    editor.className = 'inline-editor certifications-editor';
    editor.innerHTML = `
        <div class="form-group">
            <label>Certifications</label>
            <textarea class="edit-textarea" id="newCertifications" rows="4" placeholder="Your professional certifications, licenses..."></textarea>
            <small>List your professional certifications and licenses</small>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveNewCertifications()">Save Certifications</button>
            <button class="btn-secondary" onclick="cancelEdit('certifications')">Cancel</button>
        </div>
    `;
    
    noContent.style.display = 'none';
    certificationsSection.appendChild(editor);
}

function saveCertifications() {
    const editor = document.querySelector('.certifications-editor');
    const certificationsContainer = document.querySelector('.certifications-container');
    const textarea = editor.querySelector('textarea');
    const newText = textarea.value.trim();
    
    if (certificationsContainer) {
        // Update existing
        certificationsContainer.querySelector('.certifications-text').textContent = newText || 'No certifications added yet.';
        certificationsContainer.style.display = 'block';
    }
    
    editor.remove();
    updateProfileField('certifications', newText);
    showNotification('Certifications updated successfully!', 'success');
}

function saveNewCertifications() {
    const editor = document.querySelector('.certifications-editor');
    const textarea = editor.querySelector('textarea');
    const newText = textarea.value.trim();
    
    if (!newText) {
        showNotification('Please enter certification details', 'error');
        return;
    }
    
    // Create new certifications container
    const certificationsContainer = document.createElement('div');
    certificationsContainer.className = 'certifications-container';
    certificationsContainer.innerHTML = `
        <p class="certifications-text">${newText}</p>
    `;
    
    // Replace editor with new certifications
    editor.remove();
    
    // Remove no-content message if it exists
    const noContent = document.querySelector('.section-content .no-content');
    if (noContent) noContent.remove();
    
    // Add new certifications to the section
    const certificationsSection = document.querySelector('.section-content');
    certificationsSection.appendChild(certificationsContainer);
    
    // Save to server
    updateProfileField('certifications', newText);
    showNotification('Certifications added successfully!', 'success');
}

function editInterestsSection() {
    const interestsContainer = document.querySelector('.interests-container');
    const noContent = document.querySelector('.section-content .no-content');
    
    if (interestsContainer) {
        // Edit existing interests
        editExistingInterests();
    } else {
        // Create new interests
        createNewInterests();
    }
}

function editExistingInterests() {
    const interestsContainer = document.querySelector('.interests-container');
    const currentInterests = Array.from(interestsContainer.querySelectorAll('.interest-tag'))
        .map(tag => tag.textContent)
        .join(', ');
    
    const editor = document.createElement('div');
    editor.className = 'inline-editor interests-editor';
    editor.innerHTML = `
        <div class="form-group">
            <label>Interests (comma-separated)</label>
            <input type="text" class="edit-input" id="editInterests" value="${currentInterests}" placeholder="e.g., AI/ML, Cloud Computing, Open Source">
            <small>What topics interest you professionally?</small>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveExistingInterests()">Update Interests</button>
            <button class="btn-secondary" onclick="cancelEdit('interests')">Cancel</button>
        </div>
    `;
    
    interestsContainer.style.display = 'none';
    interestsContainer.parentNode.insertBefore(editor, interestsContainer.nextSibling);
}

function createNewInterests() {
    const interestsSection = document.querySelector('.section-content');
    const noContent = interestsSection.querySelector('.no-content');
    
    const editor = document.createElement('div');
    editor.className = 'inline-editor interests-editor';
    editor.innerHTML = `
        <div class="form-group">
            <label>Interests (comma-separated)</label>
            <input type="text" class="edit-input" id="newInterests" placeholder="e.g., AI/ML, Cloud Computing, Open Source">
            <small>What topics interest you professionally?</small>
        </div>
        <div class="edit-actions">
            <button class="btn-primary" onclick="saveNewInterests()">Save Interests</button>
            <button class="btn-secondary" onclick="cancelEdit('interests')">Cancel</button>
        </div>
    `;
    
    noContent.style.display = 'none';
    interestsSection.appendChild(editor);
}

function saveExistingInterests() {
    const editor = document.querySelector('.interests-editor');
    const interestsContainer = document.querySelector('.interests-container');
    const interestsInput = document.getElementById('editInterests');
    const interests = interestsInput.value.trim();
    
    if (!interests) {
        showNotification('Please enter at least one interest', 'error');
        return;
    }
    
    // Update interests container
    interestsContainer.innerHTML = '';
    interests.split(',').forEach(interest => {
        const interestTag = document.createElement('span');
        interestTag.className = 'interest-tag';
        interestTag.textContent = interest.trim();
        interestsContainer.appendChild(interestTag);
    });
    
    // Show interests and remove editor
    interestsContainer.style.display = 'flex';
    editor.remove();
    
    // Save to server
    updateProfileField('interests', interests);
    showNotification('Interests updated successfully!', 'success');
}

function saveNewInterests() {
    const editor = document.querySelector('.interests-editor');
    const interestsInput = document.getElementById('newInterests');
    const interests = interestsInput.value.trim();
    
    if (!interests) {
        showNotification('Please enter at least one interest', 'error');
        return;
    }
    
    // Create interests container
    const interestsContainer = document.createElement('div');
    interestsContainer.className = 'interests-container';
    
    // Add interest tags
    interests.split(',').forEach(interest => {
        const interestTag = document.createElement('span');
        interestTag.className = 'interest-tag';
        interestTag.textContent = interest.trim();
        interestsContainer.appendChild(interestTag);
    });
    
    // Replace editor with interests
    editor.remove();
    
    // Remove no-content message if it exists
    const noContent = document.querySelector('.section-content .no-content');
    if (noContent) noContent.remove();
    
    // Add new interests to the section
    const interestsSection = document.querySelector('.section-content');
    interestsSection.appendChild(interestsContainer);
    
    // Save to server
    updateProfileField('interests', interests);
    showNotification('Interests added successfully!', 'success');
}

// Load Initial Data
function loadInitialData() {
    console.log('Loading initial data...');
    loadPosts();
    loadMessagingData();
}

// Setup Event Listeners
function setupEventListeners() {
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    const postForm = document.querySelector('#createPostForm');
    if (postForm) {
        postForm.addEventListener('submit', function(e) {
            e.preventDefault();
            createPost();
        });
    }
    
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        console.log('Image upload input found');
    }
    
    const jobFilters = document.querySelectorAll('.job-filters select, .job-filters input');
    jobFilters.forEach(filter => {
        filter.addEventListener('change', filterJobs);
    });
    
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('accept-btn')) {
            handleNotificationAction(e.target, 'accept');
        } else if (e.target.classList.contains('decline-btn')) {
            handleNotificationAction(e.target, 'decline');
        }
    });
}

// Show Section
function showSection(sectionName) {
    console.log('Showing section:', sectionName);
    
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionName + '-section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
    });
    
    const activeNav = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
    
    currentSection = sectionName;
    
    // Handle sidebar visibility based on section
    const sidebar = document.getElementById('rightSidebar');
    if (sidebar) {
        console.log('Managing sidebar visibility for section:', sectionName);
        if (sectionName === 'profile') {
            // Completely hide sidebar for profile section
            sidebar.style.display = 'none';
            sidebar.style.visibility = 'hidden';
            sidebar.style.opacity = '0';
            sidebar.style.width = '0';
            sidebar.style.height = '0';
            sidebar.style.overflow = 'hidden';
            sidebar.style.position = 'absolute';
            sidebar.style.left = '-9999px';
            document.body.classList.add('profile-active');
            document.body.classList.add('current-section-profile');
            console.log('Sidebar completely hidden for profile section');
        } else {
            // Show sidebar for other sections
            sidebar.style.display = 'block';
            sidebar.style.visibility = 'visible';
            sidebar.style.opacity = '1';
            sidebar.style.width = '';
            sidebar.style.height = '';
            sidebar.style.overflow = '';
            sidebar.style.position = '';
            sidebar.style.left = '';
            document.body.classList.remove('profile-active');
            document.body.classList.remove('current-section-profile');
            console.log('Sidebar shown for section:', sectionName);
        }
    } else {
        console.log('Sidebar element not found');
    }
    
    // Ensure left navigation is always visible
    ensureNavigationVisible();
    
    switch (sectionName) {
        case 'home':
            loadPosts();
            break;
        case 'network':
            loadNetworkData();
            break;
        case 'analytics':
            initializeCharts();
            break;
        case 'jobs':
            break;
        case 'notifications':
            break;
        case 'create-post':
            break;
        case 'messages':
            loadMessagingData();
            break;
    }
    
    console.log(`Switched to ${sectionName} section`);
}

// Analytics Dashboard Functions
function initializeCharts() {
    console.log('Initializing analytics charts...');
    initializeConnectionChart();
    initializeMessagesChart();
    setupChartTimeframes();
}

function initializeConnectionChart() {
    const ctx = document.getElementById('connectionChart');
    if (!ctx) return;
    
    let chartData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    let chartLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    if (window.analyticsData && window.analyticsData.connection_growth) {
        const growthData = window.analyticsData.connection_growth;
        chartLabels = growthData.map(item => item.month);
        chartData = growthData.map(item => item.count);
    }
    
    const connectionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartLabels,
            datasets: [{
                label: 'Connections',
                data: chartData,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#e2e8f0', drawBorder: false },
                    ticks: { color: '#64748b', font: { size: 12 } }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#64748b', font: { size: 12 } }
                }
            },
            elements: {
                point: { hoverBackgroundColor: '#6366f1' }
            }
        }
    });
    
    window.connectionChart = connectionChart;
}

function initializeMessagesChart() {
    const ctx = document.getElementById('messagesChart');
    if (!ctx) return;
    
    const messagesChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Messages',
                data: [8, 15, 22, 28, 35, 18, 12],
                backgroundColor: [
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(34, 197, 94, 0.8)'
                ],
                borderColor: [
                    '#22c55e', '#10b981', '#22c55e', '#10b981',
                    '#22c55e', '#10b981', '#22c55e'
                ],
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#e2e8f0', drawBorder: false },
                    ticks: { color: '#64748b', font: { size: 12 } }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#64748b', font: { size: 12 } }
                }
            }
        }
    });
    
    window.messagesChart = messagesChart;
}

function setupChartTimeframes() {
    const connectionTimeframe = document.getElementById('connectionTimeframe');
    const messagesTimeframe = document.getElementById('messagesTimeframe');
    
    if (connectionTimeframe) {
        connectionTimeframe.addEventListener('change', function() {
            updateConnectionChart(this.value);
        });
    }
    
    if (messagesTimeframe) {
        messagesTimeframe.addEventListener('change', function() {
            updateMessagesChart(this.value);
        });
    }
}

function updateConnectionChart(timeframe) {
    console.log('Updating connection chart for timeframe:', timeframe);
}

function updateMessagesChart(timeframe) {
    console.log('Updating messages chart for timeframe:', timeframe);
}

// Network Tab Navigation
function showNetworkTab(tabName) {
    const tabs = document.querySelectorAll('.network-tab');
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    const targetTab = document.getElementById(tabName + '-tab');
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    const activeButton = document.querySelector(`[onclick="showNetworkTab('${tabName}')"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    switch (tabName) {
        case 'connections':
            loadConnections();
            break;
        case 'requests':
            loadConnectionRequests();
            break;
        case 'suggestions':
            loadConnectionSuggestions();
            break;
        case 'search':
            break;
    }
    
    console.log(`Switched to ${tabName} network tab`);
}

// Load Connections
async function loadConnections() {
    console.log('Loading connections...');
    
    const connectionsGrid = document.getElementById('connectionsGrid');
    if (!connectionsGrid) return;
    
    try {
        const response = await fetch('/social/connections', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch connections');
        }
        
        const connections = await response.json();
        console.log('Connections loaded:', connections);
        
        const connectionCount = document.getElementById('connectionCount');
        if (connectionCount) {
            connectionCount.textContent = `${connections.length} connection${connections.length !== 1 ? 's' : ''}`;
        }
        
        if (connections.length === 0) {
            connectionsGrid.innerHTML = `
                <div class="no-connections">
                    <i class="fas fa-users"></i>
                    <h3>No connections yet</h3>
                    <p>Start building your professional network!</p>
                </div>
            `;
            return;
        }
        
        displayConnections(connections);
        
    } catch (error) {
        console.error('Error loading connections:', error);
        connectionsGrid.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading connections</h3>
                <p>${error.message}</p>
                <button onclick="loadConnections()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Connections
function displayConnections(connections) {
    const connectionsGrid = document.getElementById('connectionsGrid');
    
    const connectionsHTML = connections.map(connection => `
        <div class="connection-card" data-connection-id="${connection.id}">
            <div class="connection-avatar">
                <img src="${connection.profile_image || '/static/uploads/default-avatar.svg'}" 
                     alt="${connection.full_name}" 
                     onerror="this.src='/static/uploads/default-avatar.svg'">
            </div>
            <div class="connection-info">
                <h4 class="connection-name">${connection.full_name}</h4>
                <p class="connection-title">${connection.title || 'Professional'}</p>
                <p class="connection-company">${connection.company || 'Company'}</p>
                <p class="connection-location">${connection.location || 'Location not specified'}</p>
            </div>
            <div class="connection-actions">
                <button class="view-profile-btn" onclick="viewProfile(${connection.id})" title="View Profile">
                    <i class="fas fa-user"></i>
                    View
                </button>
            </div>
        </div>
    `).join('');
    
    connectionsGrid.innerHTML = connectionsHTML;
}

// Load Connection Requests
async function loadConnectionRequests() {
    console.log('Loading connection requests...');
    
    const requestsList = document.getElementById('requestsList');
    if (!requestsList) return;
    
    try {
        const response = await fetch('/social/friend-requests', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch connection requests');
        }
        
        const requests = await response.json();
        console.log('Connection requests loaded:', requests);
        
        const requestCount = document.getElementById('requestCount');
        if (requestCount) {
            requestCount.textContent = `${requests.length} pending request${requests.length !== 1 ? 's' : ''}`;
        }
        
        if (requests.length === 0) {
            requestsList.innerHTML = `
                <div class="no-requests">
                    <i class="fas fa-inbox"></i>
                    <h3>No pending requests</h3>
                    <p>You're all caught up!</p>
                </div>
            `;
            return;
        }
        
        displayConnectionRequests(requests);
        
    } catch (error) {
        console.error('Error loading connection requests:', error);
        requestsList.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading requests</h3>
                <p>${error.message}</p>
                <button onclick="loadConnectionRequests()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Connection Requests
function displayConnectionRequests(requests) {
    const requestsList = document.getElementById('requestsList');
    
    const requestsHTML = requests.map(request => `
        <div class="request-card" data-request-id="${request.id}">
            <div class="request-avatar">
                <img src="${request.sender.profile_image || '/static/uploads/default-avatar.svg'}" 
                     alt="${request.sender.full_name}" 
                     onerror="this.src='/static/uploads/default-avatar.svg'">
            </div>
            <div class="request-info">
                <h4 class="request-name">${request.sender.full_name}</h4>
                <p class="request-title">${request.sender.title || 'Professional'}</p>
                <p class="request-company">${request.sender.company || 'Company'}</p>
                ${request.message ? `<p class="request-message">"${request.message}"</p>` : ''}
            </div>
            <div class="request-actions">
                <button class="accept-btn" onclick="respondToConnectionRequest(${request.id}, 'accept')">
                    <i class="fas fa-check"></i>
                    Accept
                </button>
                <button class="decline-btn" onclick="respondToConnectionRequest(${request.id}, 'decline')">
                    <i class="fas fa-times"></i>
                    Decline
                </button>
            </div>
        </div>
    `).join('');
    
    requestsList.innerHTML = requestsHTML;
}

// Load Connection Suggestions
async function loadConnectionSuggestions() {
    console.log('Loading connection suggestions...');
    
    const suggestionsGrid = document.getElementById('suggestionsGrid');
    if (!suggestionsGrid) return;
    
    try {
        const response = await fetch('/social/connection-suggestions', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch suggestions');
        }
        
        const suggestions = await response.json();
        console.log('Connection suggestions loaded:', suggestions);
        
        if (suggestions.length === 0) {
            suggestionsGrid.innerHTML = `
                <div class="no-suggestions">
                    <i class="fas fa-lightbulb"></i>
                    <h3>No suggestions available</h3>
                    <p>Try searching for people manually</p>
                </div>
            `;
            return;
        }
        
        displayConnectionSuggestions(suggestions);
        
    } catch (error) {
        console.error('Error loading suggestions:', error);
        suggestionsGrid.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading suggestions</h3>
                <p>${error.message}</p>
                <button onclick="loadConnectionSuggestions()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Connection Suggestions
function displayConnectionSuggestions(suggestions) {
    const suggestionsGrid = document.getElementById('suggestionsGrid');
    
    const suggestionsHTML = suggestions.map(suggestion => `
        <div class="suggestion-card" data-suggestion-id="${suggestion.id}">
            <div class="suggestion-avatar">
                <img src="${suggestion.profile_image || '/static/uploads/default-avatar.svg'}" 
                     alt="${suggestion.full_name}" 
                     onerror="this.src='/static/uploads/default-avatar.svg'">
            </div>
            <div class="suggestion-info">
                <h4 class="suggestion-name">${suggestion.full_name}</h4>
                <p class="suggestion-title">${suggestion.title || 'Professional'}</p>
                <p class="suggestion-company">${suggestion.company || 'Company'}</p>
                <p class="suggestion-location">${suggestion.location || 'Location not specified'}</p>
                <div class="mutual-connections">
                    <i class="fas fa-users"></i>
                    <span>${suggestion.mutual_connections || 0} mutual connections</span>
                </div>
            </div>
            <div class="suggestion-actions">
                <button class="connect-btn" onclick="sendConnectionRequest(${suggestion.id})">
                    <i class="fas fa-user-plus"></i>
                    Connect
                </button>
                <button class="view-profile-btn" onclick="viewProfile(${suggestion.id})" title="View Profile">
                    <i class="fas fa-user"></i>
                    View
                </button>
            </div>
        </div>
    `).join('');
    
    suggestionsGrid.innerHTML = suggestionsHTML;
}

// Send Connection Request
async function sendConnectionRequest(userId) {
    console.log('Sending connection request to user:', userId);
    
    try {
        const response = await fetch('/social/friend-request/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `receiver_id=${userId}&message=Hi! I'd like to connect with you on CareerConnect.`,
            credentials: 'include'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Failed to send connection request');
        }
        
        const result = await response.json();
        console.log('Connection request sent:', result);
        
        showNotification('Connection request sent successfully!', 'success');
        
        const connectBtn = document.querySelector(`[data-person-id="${userId}"] .connect-btn`);
        if (connectBtn) {
            connectBtn.innerHTML = '<i class="fas fa-clock"></i> Request Sent';
            connectBtn.disabled = true;
            connectBtn.classList.add('request-sent');
        }
        
    } catch (error) {
        console.error('Error sending connection request:', error);
        showNotification(`Failed to send connection request: ${error.message}`, 'error');
    }
}

// Respond to Connection Request
async function respondToConnectionRequest(requestId, response) {
    console.log('Responding to connection request:', requestId, response);
    
    try {
        const res = await fetch(`/social/friend-request/${requestId}/respond`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `response=${response}`,
            credentials: 'include'
        });
        
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.detail || 'Failed to respond to request');
        }
        
        const result = await res.json();
        console.log('Request response:', result);
        
        showNotification(`Connection request ${response}d successfully!`, 'success');
        
        const requestCard = document.querySelector(`[data-request-id="${requestId}"]`);
        if (requestCard) {
            requestCard.remove();
        }
        
        loadConnectionRequests();
        
        if (response === 'accept') {
            loadConnections();
        }
        
    } catch (error) {
        console.error('Error responding to connection request:', error);
        showNotification(`Failed to respond to request: ${error.message}`, 'error');
    }
}

// View Profile (placeholder)
function viewProfile(userId) {
    console.log('Viewing profile for user:', userId);
    showNotification('Profile view functionality coming soon!', 'info');
}

// Load Network Data
function loadNetworkData() {
    const activeTab = document.querySelector('.network-tab.active');
    if (!activeTab) return;
    
    const tabId = activeTab.id;
    
    switch (tabId) {
        case 'connections-tab':
            loadConnections();
            break;
        case 'requests-tab':
            loadConnectionRequests();
            break;
        case 'suggestions-tab':
            loadConnectionSuggestions();
            break;
        case 'search-tab':
            break;
    }
}

// Post Creation
async function createPost() {
    console.log('=== createPost function called ===');
    
    const form = document.getElementById('createPostForm');
    console.log('Form element found:', form);
    
    if (!form) {
        console.error('Form not found in createPost function');
        showNotification('Form not found. Please refresh the page.', 'error');
        return;
    }
    
    // Debug: Check form elements
    console.log('=== Form Elements Debug ===');
    const imageInput = document.getElementById('imageUpload');
    const videoInput = document.getElementById('videoUpload');
    const certificateInput = document.getElementById('certificateUpload');
    
    console.log('Image input:', imageInput);
    console.log('Video input:', videoInput);
    console.log('Certificate input:', certificateInput);
    
    if (imageInput) {
        console.log('Image input files:', imageInput.files);
        console.log('Image input value:', imageInput.value);
    }
    
    const formData = new FormData(form);
    const content = formData.get('content').trim();
    
    // Debug: Log all form data entries
    console.log('=== FormData Debug ===');
    for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
    }
    
    if (!content) {
        showNotification('Please enter some content for your post.', 'warning');
        return;
    }
    
    const imageFile = formData.get('image');
    const videoFile = formData.get('video');
    const certificateFile = formData.get('certificate');
    
    // Debug: Log file information
    console.log('=== File Debug ===');
    console.log('Image file:', imageFile);
    console.log('Video file:', videoFile);
    console.log('Certificate file:', certificateFile);
    
    if (imageFile) {
        console.log('Image file details:', {
            name: imageFile.name,
            size: imageFile.size,
            type: imageFile.type,
            lastModified: imageFile.lastModified
        });
    }
    
    // Validate image file
    if (imageFile && imageFile.size > 0) {
        if (imageFile.size > 16 * 1024 * 1024) {
            showNotification('Image file is too large. Please select an image under 16MB.', 'error');
            return;
        }
        
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        if (!allowedTypes.includes(imageFile.type)) {
            showNotification('Please select a valid image file (JPEG, PNG, GIF, WebP, or SVG).', 'error');
            return;
        }
    }
    
    // Validate video file
    if (videoFile && videoFile.size > 0) {
        if (videoFile.size > 100 * 1024 * 1024) {
            showNotification('Video file is too large. Please select a video under 100MB.', 'error');
            return;
        }
        
        if (!videoFile.type.startsWith('video/')) {
            showNotification('Please select a valid video file.', 'error');
            return;
        }
    }
    
    // Validate certificate file
    if (certificateFile && certificateFile.size > 0) {
        if (certificateFile.size > 20 * 1024 * 1024) {
            showNotification('Certificate file is too large. Please select a file under 20MB.', 'error');
            return;
        }
        
        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'image/jpeg',
            'image/png',
            'image/gif'
        ];
        
        if (!allowedTypes.includes(certificateFile.type)) {
            showNotification('Please select a valid certificate file (PDF, DOC, DOCX, or image).', 'error');
            return;
        }
    }
    
    showLoadingSpinner();
    
    try {
        const response = await fetch('/social/posts/create', {
            method: 'POST',
            body: formData,
            credentials: 'include'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Failed to create post');
        }
        
        const result = await response.json();
        console.log('Success result:', result);
        
        hideLoadingSpinner();
        
        // Create success message based on file types
        let successMessage = 'Post created successfully!';
        if (imageFile && imageFile.size > 0) {
            successMessage += ` with image "${imageFile.name}"`;
        }
        if (videoFile && videoFile.size > 0) {
            successMessage += ` with video "${videoFile.name}"`;
        }
        if (certificateFile && certificateFile.size > 0) {
            successMessage += ` with certificate "${certificateFile.name}"`;
        }
        
        showNotification(successMessage, 'success');
        
        form.reset();
        removeImagePreview();
        removeVideoPreview();
        removeCertificatePreview();
        loadPosts();
        showSection('home');
        
    } catch (error) {
        console.error('Error in createPost:', error);
        hideLoadingSpinner();
        showNotification(`Failed to create post: ${error.message}`, 'error');
    }
}

// Load and Display Posts
async function loadPosts() {
    console.log('Loading posts...');
    
    const postsFeed = document.getElementById('postsFeed');
    if (!postsFeed) {
        console.error('Posts feed container not found');
        return;
    }
    
    try {
        postsFeed.innerHTML = `
            <div class="loading-posts">
                <div class="spinner"></div>
                <p>Loading posts...</p>
            </div>
        `;
        
        const response = await fetch('/social/posts', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch posts');
        }
        
        const posts = await response.json();
        console.log('Posts loaded:', posts);
        
        if (posts.length === 0) {
            postsFeed.innerHTML = `
                <div class="no-posts">
                    <i class="fas fa-inbox"></i>
                    <h3>No posts yet</h3>
                    <p>Be the first to share something with your network!</p>
                </div>
            `;
            return;
        }
        
        displayPosts(posts);
        
    } catch (error) {
        console.error('Error loading posts:', error);
        postsFeed.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading posts</h3>
                <p>${error.message}</p>
                <button onclick="loadPosts()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Posts in LinkedIn Style
function displayPosts(posts) {
    const postsFeed = document.getElementById('postsFeed');
    
    const postsHTML = posts.map(post => `
        <div class="post-card linkedin-style" data-post-id="${post.id}">
            <div class="post-header">
                <div class="post-author">
                    <img src="${post.author.profile_image || '/static/uploads/default-avatar.svg'}" 
                         alt="${post.author.full_name}" 
                         onerror="this.src='/static/uploads/default-avatar.svg'"
                         class="author-avatar">
                    <div class="author-info">
                        <h4 class="author-name">${post.author.full_name}</h4>
                        <p class="author-title">${post.author.title || 'Professional'}</p>
                        <span class="post-time">${formatPostTime(post.created_at)}</span>
                    </div>
                </div>
                <div class="post-options">
                    <button class="post-menu-btn" onclick="showPostMenu(${post.id})">
                        <i class="fas fa-ellipsis-h"></i>
                    </button>
                </div>
            </div>
            
            <div class="post-content">
                <p class="post-text">${post.content}</p>
                ${post.image_path ? `
                    <div class="post-image-container">
                        <img src="/static/uploads/${post.image_path}" 
                             alt="Post image" 
                             class="post-image"
                             onclick="openImageModal('/static/uploads/${post.image_path}')">
                    </div>
                ` : ''}
                ${post.video_path ? `
                    <div class="post-video-container">
                        <video controls class="post-video">
                            <source src="/static/uploads/${post.video_path}" type="video/mp4">
                            Your browser does not support the video tag.
                        </video>
                    </div>
                ` : ''}
                ${post.certificate_path ? `
                    <div class="post-certificate-container">
                        <div class="certificate-preview" onclick="openCertificateModal('/static/uploads/${post.certificate_path}')">
                            <i class="fas fa-certificate"></i>
                            <span>View Certificate</span>
                        </div>
                    </div>
                ` : ''}
            </div>
            
            <div class="post-stats">
                <span class="likes-count">${post.likes_count || 0} likes</span>
                <span class="comments-count">${post.comments_count || 0} comments</span>
                <span class="shares-count">${post.shares_count || 0} shares</span>
            </div>
            
            <div class="post-actions">
                <button class="action-btn like-btn" onclick="likePost(${post.id})" data-liked="${post.is_liked || false}">
                    <i class="fas fa-thumbs-up"></i>
                    <span>Like</span>
                </button>
                <button class="action-btn comment-btn" onclick="toggleComments(${post.id})">
                    <i class="fas fa-comment"></i>
                    <span>Comment</span>
                </button>
                <button class="action-btn share-btn" onclick="sharePost(${post.id})">
                    <i class="fas fa-share"></i>
                    <span>Share</span>
                </button>
            </div>
            <div class="post-comments" id="comments-${post.id}" style="display:none;">
                <div class="comments-list" id="comments-list-${post.id}"></div>
                <form class="comment-form" onsubmit="return submitComment(event, ${post.id})">
                    <input type="text" class="comment-input" id="comment-input-${post.id}" placeholder="Write a comment..." />
                    <button type="submit" class="btn small">Post</button>
                </form>
            </div>
        </div>
    `).join('');
    
    postsFeed.innerHTML = postsHTML;
}

// Format Post Time
function formatPostTime(timestamp) {
    const now = new Date();
    const postTime = new Date(timestamp);
    const diffMs = now - postTime;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return postTime.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
    });
}

// Post Actions
function likePost(postId) {
    const likeBtn = document.querySelector(`[data-post-id="${postId}"] .like-btn`);
    const likesCountEl = document.querySelector(`[data-post-id="${postId}"] .likes-count`);
    if (!likeBtn || !likesCountEl) return;
    likeBtn.disabled = true;
    fetch(`/social/posts/${postId}/like`, {
        method: 'POST',
        credentials: 'include'
    })
    .then(r => r.json())
    .then(data => {
        if (!data || data.post_id !== postId) return;
        likeBtn.setAttribute('data-liked', data.is_liked);
        likesCountEl.textContent = `${data.likes_count} likes`;
        if (data.is_liked) {
            likeBtn.style.color = 'var(--primary-color)';
            likeBtn.querySelector('i').style.color = 'var(--primary-color)';
        } else {
            likeBtn.style.color = 'var(--text-secondary)';
            likeBtn.querySelector('i').style.color = 'var(--text-secondary)';
        }
    })
    .catch(() => {
        showNotification('Error toggling like', 'error');
    })
    .finally(() => { likeBtn.disabled = false; });
}

function toggleComments(postId) {
    const container = document.getElementById(`comments-${postId}`);
    if (!container) return;
    const isVisible = container.style.display !== 'none';
    container.style.display = isVisible ? 'none' : 'block';
    if (!isVisible) {
        loadComments(postId);
    }
}

function loadComments(postId) {
    const list = document.getElementById(`comments-list-${postId}`);
    if (!list) return;
    list.innerHTML = '<div class="loading-comments">Loading comments...</div>';
    fetch(`/social/posts/${postId}/comments`, { credentials: 'include' })
        .then(r => r.json())
        .then(items => {
            if (!Array.isArray(items)) { list.innerHTML = ''; return; }
            list.innerHTML = items.map(c => `
                <div class="comment-item">
                    <img src="${(c.author && c.author.profile_image) || '/static/uploads/default-avatar.svg'}" class="comment-avatar" onerror="this.src='/static/uploads/default-avatar.svg'" />
                    <div class="comment-body">
                        <div class="comment-header">
                            <span class="comment-name">${c.author ? c.author.full_name : 'User'}</span>
                            <span class="comment-time">${formatPostTime(c.created_at)}</span>
                        </div>
                        <div class="comment-text">${c.content}</div>
                        <div class="comment-actions">
                            <button type="button">Like</button>
                            <button type="button">Reply</button>
                        </div>
                    </div>
                </div>
            `).join('');
        })
        .catch(() => { list.innerHTML = '<div class="error-loading">Failed to load comments</div>'; });
}

function submitComment(e, postId) {
    e.preventDefault();
    const input = document.getElementById(`comment-input-${postId}`);
    if (!input || !input.value.trim()) return false;
    const data = new FormData();
    data.append('content', input.value.trim());
    const list = document.getElementById(`comments-list-${postId}`);
    fetch(`/social/posts/${postId}/comments`, { method: 'POST', body: data, credentials: 'include' })
        .then(r => r.json())
        .then(res => {
            input.value = '';
            loadComments(postId);
            const stats = document.querySelector(`[data-post-id="${postId}"] .comments-count`);
            if (stats && typeof res.comments_count === 'number') stats.textContent = `${res.comments_count} comments`;
        })
        .catch(() => showNotification('Failed to add comment', 'error'));
    return false;
}

function sharePost(postId) {
    console.log('Sharing post:', postId);
    showNotification('Share functionality coming soon!', 'info');
}

function showPostMenu(postId) {
    console.log('Showing post menu for post:', postId);
    showNotification('Post menu functionality coming soon!', 'info');
}

// Open Image Modal
function openImageModal(imageSrc) {
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    modal.innerHTML = `
        <div class="image-modal-content">
            <span class="close-modal" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <img src="${imageSrc}" alt="Full size image">
        </div>
    `;
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    document.body.appendChild(modal);
}

// Open Certificate Modal
function openCertificateModal(certificateSrc) {
    const modal = document.createElement('div');
    modal.className = 'certificate-modal';
    modal.innerHTML = `
        <div class="certificate-modal-content">
            <span class="close-modal" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <div class="certificate-header">
                <i class="fas fa-certificate"></i>
                <h3>Certificate</h3>
            </div>
            <div class="certificate-viewer">
                <iframe src="${certificateSrc}" width="100%" height="500px" frameborder="0"></iframe>
                <div class="certificate-actions">
                    <a href="${certificateSrc}" download class="download-btn">
                        <i class="fas fa-download"></i>
                        Download Certificate
                    </a>
                </div>
            </div>
        </div>
    `;
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    document.body.appendChild(modal);
}

// Image Upload Handler
function handleImageUpload(event) {
    console.log('=== handleImageUpload function called ===');
    console.log('Event target:', event.target);
    console.log('Event target files:', event.target.files);
    console.log('Event target value:', event.target.value);
    
    const file = event.target.files[0];
    if (file) {
        console.log('✅ Image selected successfully!');
        console.log('Image details:', {
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
        });
        
        if (file.size > 16 * 1024 * 1024) {
            showNotification('Image file is too large. Please select an image under 16MB.', 'error');
            event.target.value = '';
            return;
        }
        
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        if (!allowedTypes.includes(file.type)) {
            showNotification('Please select a valid image file (JPEG, PNG, GIF, WebP, or SVG).', 'error');
            event.target.value = '';
            return;
        }
        
        showImagePreview(file);
        showNotification(`Image "${file.name}" selected successfully!`, 'success');
    } else {
        console.log('No file selected');
    }
}

// Show Image Preview
function showImagePreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const previewContainer = document.getElementById('imagePreviewContainer');
        const previewImage = document.getElementById('previewImage');
        const imageInfo = document.getElementById('imageInfo');
        
        if (previewContainer && previewImage && imageInfo) {
            previewImage.src = e.target.result;
            imageInfo.innerHTML = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
            previewContainer.style.display = 'block';
        } else {
            console.error('Preview elements not found');
        }
    };
    reader.readAsDataURL(file);
}

// Remove Image Preview
function removeImagePreview() {
    const previewContainer = document.getElementById('imagePreviewContainer');
    if (previewContainer) {
        previewContainer.style.display = 'none';
    }
    
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        imageUpload.value = '';
    }
    
    showNotification('Image removed.', 'info');
}

// Video Upload Handler
function handleVideoUpload(event) {
    console.log('handleVideoUpload function called!');
    
    const file = event.target.files[0];
    if (file) {
        console.log('Video selected:', file.name, 'Size:', file.size, 'bytes', 'Type:', file.type);
        
        if (file.size > 100 * 1024 * 1024) { // 100MB limit for videos
            showNotification('Video file is too large. Please select a video under 100MB.', 'error');
            event.target.value = '';
            return;
        }
        
        if (!file.type.startsWith('video/')) {
            showNotification('Please select a valid video file.', 'error');
            event.target.value = '';
            return;
        }
        
        showVideoPreview(file);
        showNotification(`Video "${file.name}" selected successfully!`, 'success');
    } else {
        console.log('No video file selected');
    }
}

// Show Video Preview
function showVideoPreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const previewContainer = document.getElementById('videoPreviewContainer');
        const previewVideo = document.getElementById('previewVideo');
        const videoSource = document.getElementById('videoSource');
        const videoInfo = document.getElementById('videoInfo');
        
        if (previewContainer && previewVideo && videoSource && videoInfo) {
            videoSource.src = e.target.result;
            previewVideo.load(); // Reload video with new source
            videoInfo.innerHTML = `${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)`;
            previewContainer.style.display = 'block';
        } else {
            console.error('Video preview elements not found');
        }
    };
    reader.readAsDataURL(file);
}

// Remove Video Preview
function removeVideoPreview() {
    const previewContainer = document.getElementById('videoPreviewContainer');
    if (previewContainer) {
        previewContainer.style.display = 'none';
    }
    
    const videoUpload = document.getElementById('videoUpload');
    if (videoUpload) {
        videoUpload.value = '';
    }
    
    showNotification('Video removed.', 'info');
}

// Certificate Upload Handler
function handleCertificateUpload(event) {
    console.log('handleCertificateUpload function called!');
    
    const file = event.target.files[0];
    if (file) {
        console.log('Certificate selected:', file.name, 'Size:', file.size, 'bytes', 'Type:', file.type);
        
        if (file.size > 20 * 1024 * 1024) { // 20MB limit for certificates
            showNotification('Certificate file is too large. Please select a file under 20MB.', 'error');
            event.target.value = '';
            return;
        }
        
        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'image/jpeg',
            'image/png',
            'image/gif'
        ];
        
        if (!allowedTypes.includes(file.type)) {
            showNotification('Please select a valid certificate file (PDF, DOC, DOCX, or image).', 'error');
            event.target.value = '';
            return;
        }
        
        showCertificatePreview(file);
        showNotification(`Certificate "${file.name}" selected successfully!`, 'success');
    } else {
        console.log('No certificate file selected');
    }
}

// Show Certificate Preview
function showCertificatePreview(file) {
    const previewContainer = document.getElementById('certificatePreviewContainer');
    const certificateName = document.getElementById('certificateName');
    const certificateType = document.getElementById('certificateType');
    
    if (previewContainer && certificateName && certificateType) {
        certificateName.textContent = file.name;
        
        // Determine file type for display
        let typeText = 'Document';
        if (file.type === 'application/pdf') {
            typeText = 'PDF Certificate';
        } else if (file.type.startsWith('image/')) {
            typeText = 'Image Certificate';
        } else if (file.type.includes('word')) {
            typeText = 'Word Document';
        }
        
        certificateType.textContent = `${typeText} (${(file.size / 1024).toFixed(1)} KB)`;
        previewContainer.style.display = 'block';
    } else {
        console.error('Certificate preview elements not found');
    }
}

// Remove Certificate Preview
function removeCertificatePreview() {
    const previewContainer = document.getElementById('certificatePreviewContainer');
    if (previewContainer) {
        previewContainer.style.display = 'none';
    }
    
    const certificateUpload = document.getElementById('certificateUpload');
    if (certificateUpload) {
        certificateUpload.value = '';
    }
    
    showNotification('Certificate removed.', 'info');
}

// Utility Functions
function showLoadingSpinner() {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) {
        spinner.classList.remove('hidden');
    }
}

function hideLoadingSpinner() {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) {
        spinner.classList.add('hidden');
    }
}

// Show Notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
    
    console.log(`[${type.toUpperCase()}] ${message}`);
}

// Notification Actions
function handleNotificationAction(button, action) {
    const notificationItem = button.closest('.notification-item');
    const notificationId = notificationItem.dataset.notificationId;
    
    console.log(`Handling notification ${action} for ID: ${notificationId}`);
    
    if (action === 'accept') {
        showNotification('Connection request accepted!', 'success');
        notificationItem.remove();
    } else if (action === 'decline') {
        showNotification('Connection request declined.', 'info');
        notificationItem.remove();
    }
}

// Search and other utility functions
function handleSearch(e) {
    const query = e.target.value;
    if (query.length > 2) {
        showSearchSuggestions(query);
    } else {
        hideSearchSuggestions();
    }
}

function performSearch() {
    const searchInput = document.querySelector('.search-bar input');
    const query = searchInput.value.trim();
    
    if (query) {
        console.log(`Performing search for: ${query}`);
        showLoadingSpinner();
        
        setTimeout(() => {
            hideLoadingSpinner();
            showSearchResults(query);
        }, 1000);
    }
}

function showSearchSuggestions(query) {
    console.log(`Showing search suggestions for: ${query}`);
}

function hideSearchSuggestions() {
    console.log('Hiding search suggestions');
}

function showSearchResults(query) {
    console.log(`Showing search results for: ${query}`);
}

function filterJobs() {
    console.log('Filtering jobs...');
}

// Initialize Charts and Real-time Updates (placeholders)
function initializeCharts() {
    console.log('Initializing charts...');
}

function setupRealTimeUpdates() {
    console.log('Setting up real-time updates...');
    
    // Set up periodic check to ensure navigation is always visible
    setInterval(() => {
        ensureNavigationVisible();
    }, 2000); // Check every 2 seconds
}

// Export functions for global access
window.showSection = showSection;
window.showNetworkTab = showNetworkTab;
window.likePost = likePost;
window.showComments = showComments;
window.sharePost = sharePost;
window.sendConnectionRequest = sendConnectionRequest;
window.createPost = createPost;
window.handleImageUpload = handleImageUpload;
window.showImagePreview = showImagePreview;
window.removeImagePreview = removeImagePreview;
window.showPostMenu = showPostMenu;
window.openImageModal = openImageModal;
window.respondToConnectionRequest = respondToConnectionRequest;
window.viewProfile = viewProfile;
window.ensureNavigationVisible = ensureNavigationVisible;

// ==================== MESSAGING FUNCTIONS ====================

// Global messaging variables
let userConversations = [];
let userConnections = [];
let messagingStats = {
    totalConversations: 0,
    unreadMessages: 0,
    activeChats: 0
};

// Load Messaging Data
async function loadMessagingData() {
    console.log('Loading messaging data...');
    
    try {
        // Load conversations and connections in parallel
        await Promise.all([
            loadConversations(),
            loadConnectionsForMessaging(),
            loadMessagingStats()
        ]);
        
        updateMessagingUI();
    } catch (error) {
        console.error('Error loading messaging data:', error);
        showMessageAlert('Failed to load messaging data', 'error');
    }
}

// Load Conversations
async function loadConversations() {
    try {
        const response = await fetch('/messaging/conversations');
        if (response.ok) {
            const data = await response.json();
            userConversations = data.conversations || [];
            console.log('Loaded conversations:', userConversations.length);
        } else {
            throw new Error('Failed to load conversations');
        }
    } catch (error) {
        console.error('Error loading conversations:', error);
        userConversations = [];
    }
}

// Load Connections for Messaging
async function loadConnectionsForMessaging() {
    try {
        const response = await fetch('/connections/accepted');
        if (response.ok) {
            const data = await response.json();
            userConnections = data.connections || [];
            console.log('Loaded connections for messaging:', userConnections.length);
        } else {
            throw new Error('Failed to load connections');
        }
    } catch (error) {
        console.error('Error loading connections:', error);
        userConnections = [];
    }
}

// Load Messaging Stats
async function loadMessagingStats() {
    try {
        messagingStats.totalConversations = userConversations.length;
        messagingStats.unreadMessages = userConversations.reduce((total, conv) => total + (conv.unread_count || 0), 0);
        messagingStats.activeChats = userConversations.filter(conv => {
            const lastMessageTime = new Date(conv.last_message?.timestamp || 0);
            const now = new Date();
            const hoursDiff = (now - lastMessageTime) / (1000 * 60 * 60);
            return hoursDiff < 24; // Active if message within 24 hours
        }).length;
    } catch (error) {
        console.error('Error calculating messaging stats:', error);
    }
}

// Update Messaging UI
function updateMessagingUI() {
    updateMessagingStats();
    updateConversationsPreview();
    updateQuickComposer();
}

// Update Messaging Stats
function updateMessagingStats() {
    const totalConversationsEl = document.getElementById('totalConversations');
    const unreadMessagesEl = document.getElementById('unreadMessages');
    const activeChatsEl = document.getElementById('activeChats');
    
    if (totalConversationsEl) totalConversationsEl.textContent = messagingStats.totalConversations;
    if (unreadMessagesEl) unreadMessagesEl.textContent = messagingStats.unreadMessages;
    if (activeChatsEl) activeChatsEl.textContent = messagingStats.activeChats;
}

// Update Conversations Preview
function updateConversationsPreview() {
    const previewContainer = document.getElementById('conversationsPreview');
    if (!previewContainer) return;
    
    if (userConversations.length === 0) {
        previewContainer.innerHTML = `
            <div class="no-messages-compact">
                <i class="fas fa-comments"></i>
                <h4>No conversations yet</h4>
                <p>Start a conversation with your connections</p>
            </div>
        `;
        return;
    }
    
    // Show up to 5 recent conversations
    const recentConversations = userConversations.slice(0, 5);
    let html = '';
    
    recentConversations.forEach(conversation => {
        const otherUser = conversation.other_user;
        const lastMessage = conversation.last_message;
        const unreadCount = conversation.unread_count || 0;
        
        html += `
            <div class="compact-conversation" onclick="openConversationFromHome(${conversation.id}, '${otherUser.full_name}', '${otherUser.profile_image}')">
                <div class="compact-avatar">
                    <img src="${otherUser.profile_image || '/static/uploads/default-avatar.svg'}" 
                         alt="${otherUser.full_name}" 
                         onerror="this.src='/static/uploads/default-avatar.svg'">
                </div>
                <div class="compact-content">
                    <h4 class="compact-name">${otherUser.full_name}</h4>
                    <p class="compact-preview">${lastMessage?.content || 'No messages yet'}</p>
                </div>
                <div class="compact-meta">
                    <span class="compact-time">${formatTimeForPreview(lastMessage?.timestamp)}</span>
                    ${unreadCount > 0 ? `<span class="compact-unread">${unreadCount}</span>` : ''}
                </div>
            </div>
        `;
    });
    
    previewContainer.innerHTML = html;
}

// Update Quick Composer
function updateQuickComposer() {
    const quickMessageTo = document.getElementById('quickMessageTo');
    if (!quickMessageTo) return;
    
    // Clear existing options except the first one
    quickMessageTo.innerHTML = '<option value="">Select a connection...</option>';
    
    // Add connections as options
    userConnections.forEach(connection => {
        const option = document.createElement('option');
        option.value = connection.id;
        option.textContent = `${connection.full_name} - ${connection.title || 'Professional'}`;
        quickMessageTo.appendChild(option);
    });
}

// Open Conversation from Home Page
function openConversationFromHome(conversationId, userName, userImage) {
    // Redirect to messaging page with conversation selected
    window.location.href = `/messaging?conversation=${conversationId}`;
}

// Show New Message Modal for Home Page
function showNewMessageModal() {
    // Create modal if it doesn't exist
    let modal = document.getElementById('newMessageModal');
    if (!modal) {
        modal = createNewMessageModal();
        document.body.appendChild(modal);
    }
    
    // Populate connections list
    updateModalConnectionsList();
    
    // Show modal
    modal.style.display = 'block';
}

// Create New Message Modal
function createNewMessageModal() {
    const modal = document.createElement('div');
    modal.id = 'newMessageModal';
    modal.className = 'new-message-modal';
    
    modal.innerHTML = `
        <div class="new-message-modal-content">
            <div class="new-message-modal-header">
                <h3>New Message</h3>
                <button class="new-message-modal-close" onclick="closeNewMessageModal()">&times;</button>
            </div>
            <div class="new-message-modal-body">
                <div class="search-connections">
                    <input type="text" id="modalConnectionSearch" placeholder="Search your connections..." onkeyup="filterModalConnections()">
                </div>
                <div class="connections-list" id="modalConnectionsList">
                    <!-- Connections will be populated by JavaScript -->
                </div>
            </div>
        </div>
    `;
    
    return modal;
}

// Update Modal Connections List
function updateModalConnectionsList() {
    const connectionsList = document.getElementById('modalConnectionsList');
    if (!connectionsList) return;
    
    if (userConnections.length === 0) {
        connectionsList.innerHTML = `
            <div class="no-connections">
                <i class="fas fa-users"></i>
                <h3>No connections yet</h3>
                <p>Connect with people to start messaging</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    userConnections.forEach(connection => {
        html += `
            <div class="connection-item" onclick="startQuickConversation(${connection.id}, '${connection.full_name}', '${connection.profile_image || '/static/uploads/default-avatar.svg'}')">
                <div class="connection-avatar">
                    <img src="${connection.profile_image || '/static/uploads/default-avatar.svg'}" 
                         alt="${connection.full_name}" 
                         onerror="this.src='/static/uploads/default-avatar.svg'">
                </div>
                <div class="connection-content">
                    <h4>${connection.full_name}</h4>
                    <p>${connection.title || 'Professional'}</p>
                    <p class="company">${connection.company || ''}</p>
                </div>
            </div>
        `;
    });
    
    connectionsList.innerHTML = html;
}

// Filter Modal Connections
function filterModalConnections() {
    const searchInput = document.getElementById('modalConnectionSearch');
    const searchTerm = searchInput.value.toLowerCase();
    const connectionItems = document.querySelectorAll('#modalConnectionsList .connection-item');
    
    connectionItems.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Close New Message Modal
function closeNewMessageModal() {
    const modal = document.getElementById('newMessageModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Start Quick Conversation
async function startQuickConversation(userId, userName, userImage) {
    try {
        const formData = new FormData();
        formData.append('receiver_id', userId);
        
        const response = await fetch('/messaging/conversations', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const data = await response.json();
            closeNewMessageModal();
            // Redirect to messaging page with new conversation
            window.location.href = `/messaging?conversation=${data.conversation_id}`;
        } else {
            throw new Error('Failed to create conversation');
        }
    } catch (error) {
        console.error('Error starting conversation:', error);
        showMessageAlert('Failed to start conversation. Please try again.', 'error');
    }
}

// Send Quick Message
async function sendQuickMessage() {
    const toSelect = document.getElementById('quickMessageTo');
    const contentTextarea = document.getElementById('quickMessageContent');
    
    if (!toSelect || !contentTextarea) return;
    
    const receiverId = toSelect.value;
    const content = contentTextarea.value.trim();
    
    if (!receiverId) {
        showMessageAlert('Please select a recipient', 'error');
        return;
    }
    
    if (!content) {
        showMessageAlert('Please enter a message', 'error');
        return;
    }
    
    try {
        // First create conversation
        const formData = new FormData();
        formData.append('receiver_id', receiverId);
        
        const conversationResponse = await fetch('/messaging/conversations', {
            method: 'POST',
            body: formData
        });
        
        if (!conversationResponse.ok) {
            throw new Error('Failed to create conversation');
        }
        
        const conversationData = await conversationResponse.json();
        
        // Then send message
        const messageFormData = new FormData();
        messageFormData.append('content', content);
        messageFormData.append('message_type', 'text');
        
        const messageResponse = await fetch(`/messaging/conversations/${conversationData.conversation_id}/messages`, {
            method: 'POST',
            body: messageFormData
        });
        
        if (messageResponse.ok) {
            showMessageAlert('Message sent successfully!', 'success');
            clearQuickMessage();
            loadMessagingData(); // Refresh data
        } else {
            throw new Error('Failed to send message');
        }
        
    } catch (error) {
        console.error('Error sending quick message:', error);
        showMessageAlert('Failed to send message. Please try again.', 'error');
    }
}

// Clear Quick Message
function clearQuickMessage() {
    const toSelect = document.getElementById('quickMessageTo');
    const contentTextarea = document.getElementById('quickMessageContent');
    
    if (toSelect) toSelect.value = '';
    if (contentTextarea) contentTextarea.value = '';
}

// Show Message Alert
function showMessageAlert(message, type = 'info') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.message-alert');
    existingAlerts.forEach(alert => alert.remove());
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `message-alert ${type}`;
    alert.textContent = message;
    
    // Insert at top of messages section
    const messagesSection = document.getElementById('messages-section');
    if (messagesSection) {
        const sectionHeader = messagesSection.querySelector('.section-header');
        if (sectionHeader) {
            sectionHeader.insertAdjacentElement('afterend', alert);
        }
    }
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Format Time for Preview
function formatTimeForPreview(timestamp) {
    if (!timestamp) return '';
    
    try {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) { // Less than 1 minute
            return 'Just now';
        } else if (diff < 3600000) { // Less than 1 hour
            const minutes = Math.floor(diff / 60000);
            return `${minutes}m ago`;
        } else if (diff < 86400000) { // Less than 1 day
            const hours = Math.floor(diff / 3600000);
            return `${hours}h ago`;
        } else if (diff < 604800000) { // Less than 1 week
            const days = Math.floor(diff / 86400000);
            return `${days}d ago`;
        } else {
            return date.toLocaleDateString();
        }
    } catch {
        return '';
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('newMessageModal');
    if (modal && e.target === modal) {
        closeNewMessageModal();
    }
});

// Export messaging functions to global scope
window.loadMessagingData = loadMessagingData;
window.showNewMessageModal = showNewMessageModal;
window.closeNewMessageModal = closeNewMessageModal;
window.startQuickConversation = startQuickConversation;
window.sendQuickMessage = sendQuickMessage;
window.clearQuickMessage = clearQuickMessage;
window.openConversationFromHome = openConversationFromHome;
window.filterModalConnections = filterModalConnections;

// LinkedIn-Style Profile Editing Functions
let profileEditMode = false;
let originalProfileData = {};

// Toggle Main Profile Edit Form Mode
function toggleMainProfileEditForm() {
    if (profileEditMode) {
        return; // Already in edit mode
    }
    
    console.log('Entering main profile edit form mode...');
    
    // Store original data
    storeOriginalProfileData();
    
    // Initialize character counter
    initializeCharacterCounter();
    
    // Show edit form with smooth animation
    showEditForm();
    
    // Update UI state
    profileEditMode = true;
    
    // Show success notification
    showNotification('Edit mode enabled! Make your changes in the form and click Save.', 'info');
}

// Store original profile data for cancellation
function storeOriginalProfileData() {
    originalProfileData = {
        fullName: document.querySelector('.profile-name')?.textContent || '',
        profession: document.querySelector('.profile-headline')?.textContent || '',
        company: document.querySelector('.profile-company')?.textContent?.replace(/.*?🏢\s*/, '').replace(/.*?📍\s*/, '').trim() || '',
        location: document.querySelector('.profile-location')?.textContent?.replace(/.*?📍\s*/, '').replace(/.*?🏢\s*/, '').trim() || '',
        bio: document.querySelector('.about-text')?.textContent || '',
        skills: document.querySelector('.skills-container')?.textContent || '',
        experienceYears: document.querySelector('.stat-item:nth-child(3) .stat-number')?.textContent || '0'
    };
    
    console.log('Stored original profile data:', originalProfileData);
}

// Show edit form with smooth animation
function showEditForm() {
    console.log('showEditForm called');
    
    const viewMode = document.getElementById('profile-view-mode');
    const editMode = document.getElementById('profile-edit-mode');
    const actionsView = document.getElementById('profile-actions-view');
    const actionsEdit = document.getElementById('profile-actions-edit');
    
    console.log('Elements found:', {
        viewMode: !!viewMode,
        editMode: !!editMode,
        actionsView: !!actionsView,
        actionsEdit: !!actionsEdit
    });
    
    if (!viewMode || !editMode) {
        console.error('Required elements not found');
        showNotification('Error: Could not find profile elements', 'error');
        return;
    }
    
    // Hide view mode with fade out
    viewMode.style.animation = 'fadeOut 0.3s ease-out forwards';
    
    setTimeout(() => {
        viewMode.style.display = 'none';
        
        // Show edit mode with slide in
        editMode.style.display = 'block';
        editMode.style.animation = 'slideInUp 0.4s ease-out forwards';
        
        // Update actions
        if (actionsView && actionsEdit) {
            actionsView.style.display = 'none';
            actionsEdit.style.display = 'flex';
            setTimeout(() => actionsEdit.classList.add('show'), 100);
        }
        
        // Focus on first input
        const firstNameInput = document.getElementById('edit-full-name');
        if (firstNameInput) {
            firstNameInput.focus();
        }
        
        console.log('Edit form shown successfully');
    }, 300);
}

// Initialize character counter for bio
function initializeCharacterCounter() {
    const bioTextarea = document.getElementById('edit-bio');
    const charCounter = document.getElementById('bio-char-count');
    
    if (bioTextarea && charCounter) {
        // Set initial count
        charCounter.textContent = bioTextarea.value.length;
        
        // Add input listener
        bioTextarea.addEventListener('input', function() {
            const currentLength = this.value.length;
            charCounter.textContent = currentLength;
            
            // Update counter color based on length
            if (currentLength > 450) {
                charCounter.style.color = '#dc3545';
            } else if (currentLength > 400) {
                charCounter.style.color = '#ffc107';
            } else {
                charCounter.style.color = '#666';
            }
        });
    }
}

// Cancel profile editing
function cancelProfileEdit() {
    if (!profileEditMode) {
        return;
    }
    
    console.log('Cancelling profile edit...');
    
    // Reset form to original values
    resetFormToOriginal();
    
    // Hide edit form with smooth animation
    hideEditForm();
    
    // Update UI state
    profileEditMode = false;
    
    // Show notification
    showNotification('Changes cancelled. Profile restored to original state.', 'info');
}

// Reset form to original values
function resetFormToOriginal() {
    document.getElementById('edit-full-name').value = originalProfileData.fullName;
    document.getElementById('edit-profession').value = originalProfileData.profession;
    document.getElementById('edit-company').value = originalProfileData.company;
    document.getElementById('edit-location').value = originalProfileData.location;
    document.getElementById('edit-bio').value = originalProfileData.bio;
    document.getElementById('edit-skills').value = originalProfileData.skills;
    document.getElementById('edit-experience').value = originalProfileData.experienceYears;
    
    // Reset validation errors
    clearValidationErrors();
    
    // Update character counter
    const charCounter = document.getElementById('bio-char-count');
    if (charCounter) {
        charCounter.textContent = originalProfileData.bio.length;
        charCounter.style.color = '#666';
    }
}

// Hide edit form with smooth animation
function hideEditForm() {
    const viewMode = document.getElementById('profile-view-mode');
    const editMode = document.getElementById('profile-edit-mode');
    const actionsView = document.getElementById('profile-actions-view');
    const actionsEdit = document.getElementById('profile-actions-edit');
    
    // Hide edit mode with slide out
    editMode.style.animation = 'slideOutDown 0.3s ease-out forwards';
    
    setTimeout(() => {
        editMode.style.display = 'none';
        
        // Show view mode with fade in
        viewMode.style.display = 'block';
        viewMode.style.animation = 'fadeIn 0.4s ease-out forwards';
        
        // Update actions
        actionsEdit.classList.remove('show');
        setTimeout(() => {
            actionsEdit.style.display = 'none';
            actionsView.style.display = 'flex';
        }, 300);
    }, 300);
}

// Save profile changes
async function saveProfileChanges() {
    if (!profileEditMode) {
        return;
    }
    
    console.log('Saving profile changes...');
    
    // Validate form
    if (!validateProfileForm()) {
        return;
    }
    
    // Show loading state
    const saveBtn = document.querySelector('.edit-form-actions .btn-primary');
    const originalText = saveBtn.innerHTML;
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    saveBtn.classList.add('loading');
    saveBtn.disabled = true;
    
    try {
        // Collect form data
        const profileData = collectProfileFormData();
        
        // Send to backend
        const response = await fetch('/api/update-profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(profileData)
        });
        
        if (response.ok) {
            const result = await response.json();
            
            // Update UI with new data
            updateProfileUI(profileData);
            
            // Show success animation
            const editForm = document.getElementById('profile-edit-mode');
            editForm.classList.add('success');
            
            // Hide edit form
            setTimeout(() => {
                hideEditForm();
                profileEditMode = false;
                
                // Show success notification
                showNotification('Profile updated successfully!', 'success');
            }, 600);
            
        } else {
            throw new Error('Failed to update profile');
        }
        
    } catch (error) {
        console.error('Error updating profile:', error);
        showNotification('Failed to update profile. Please try again.', 'error');
        
        // Reset button
        saveBtn.innerHTML = originalText;
        saveBtn.classList.remove('loading');
        saveBtn.disabled = false;
    }
}

// Validate profile form
function validateProfileForm() {
    clearValidationErrors();
    
    let isValid = true;
    
    // Validate full name (required)
    const fullName = document.getElementById('edit-full-name').value.trim();
    if (!fullName) {
        showValidationError('name-error', 'Full name is required');
        isValid = false;
    } else if (fullName.length < 2) {
        showValidationError('name-error', 'Full name must be at least 2 characters');
        isValid = false;
    }
    
    // Validate experience years (numeric)
    const experience = document.getElementById('edit-experience').value;
    if (experience && (isNaN(experience) || experience < 0 || experience > 50)) {
        showValidationError('experience-error', 'Experience must be a number between 0 and 50');
        isValid = false;
    }
    
    // Validate bio length
    const bio = document.getElementById('edit-bio').value;
    if (bio.length > 500) {
        showNotification('Bio is too long. Please keep it under 500 characters.', 'error');
        isValid = false;
    }
    
    return isValid;
}

// Show validation error
function showValidationError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

// Clear all validation errors
function clearValidationErrors() {
    const errorElements = document.querySelectorAll('.validation-error');
    errorElements.forEach(element => {
        element.textContent = '';
        element.style.display = 'none';
    });
}

// Collect profile form data
function collectProfileFormData() {
    return {
        full_name: document.getElementById('edit-full-name').value.trim(),
        title: document.getElementById('edit-profession').value.trim(),
        company: document.getElementById('edit-company').value.trim(),
        location: document.getElementById('edit-location').value.trim(),
        experience_years: parseInt(document.getElementById('edit-experience').value) || 0,
        bio: document.getElementById('edit-bio').value.trim(),
        skills: document.getElementById('edit-skills').value.trim()
    };
}

// Update profile UI with new data
function updateProfileUI(profileData) {
    // Update profile name
    const profileName = document.querySelector('.profile-name');
    if (profileName) {
        profileName.textContent = profileData.full_name;
    }
    
    // Update profession
    const profileHeadline = document.querySelector('.profile-headline');
    if (profileHeadline) {
        profileHeadline.textContent = profileData.title || 'Professional';
    }
    
    // Update company
    const profileCompany = document.querySelector('.profile-company');
    if (profileCompany) {
        profileCompany.innerHTML = `<i class="fas fa-building"></i> ${profileData.company || 'Company'}`;
    }
    
    // Update location
    const profileLocation = document.querySelector('.profile-location');
    if (profileLocation) {
        profileLocation.innerHTML = `<i class="fas fa-map-marker-alt"></i> ${profileData.location || 'Location'}`;
    }
    
    // Update bio
    const aboutText = document.querySelector('.about-text');
    if (aboutText) {
        aboutText.textContent = profileData.bio || 'No bio added yet. Click edit to add your professional summary.';
    }
    
    // Update experience years
    const experienceStat = document.querySelector('.stat-item:nth-child(3) .stat-number');
    if (experienceStat) {
        experienceStat.textContent = profileData.experience_years;
    }
    
    // Update skills
    if (profileData.skills) {
        updateSkillsDisplay(profileData.skills);
    }
    
    // Update skills count
    const skillsCount = document.querySelector('.stat-item:nth-child(4) .stat-number');
    if (skillsCount) {
        const skillsArray = profileData.skills ? profileData.skills.split(',').filter(s => s.trim()) : [];
        skillsCount.textContent = skillsArray.length;
    }
}

// Update skills display
function updateSkillsDisplay(skillsString) {
    const skillsContainer = document.querySelector('.skills-container');
    if (skillsContainer) {
        const skills = skillsString.split(',').filter(s => s.trim());
        
        if (skills.length > 0) {
            skillsContainer.innerHTML = skills.map(skill => 
                `<span class="skill-tag">${skill.trim()}</span>`
            ).join('');
        } else {
            skillsContainer.innerHTML = '<p class="no-content">No skills added yet. Click + to add your professional skills.</p>';
        }
    }
}

// Enhanced Profile Management Functions
function handleProfileImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        // Validate file type
        if (!file.type.match('image/(jpeg|jpg|png)')) {
            showNotification('Please select a valid image file (JPG or PNG)', 'error');
            return;
        }
        
        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showNotification('Image size should be less than 5MB', 'error');
            return;
        }
        
        // Show loading state
        const profileImage = document.getElementById('profileImage');
        profileImage.classList.add('loading');
        
        // Upload image
        uploadProfileImage(file);
    }
}

// Export functions for global access
window.toggleMainProfileEditForm = toggleMainProfileEditForm;
window.cancelProfileEdit = cancelProfileEdit;
window.saveProfileChanges = saveProfileChanges;
window.handleProfileImageUpload = handleProfileImageUpload;

// Simple profile picture upload modal controller
window.profilePictureUpload = {
    openModal() {
        const modal = document.getElementById('profilePicModal');
        if (modal) modal.style.display = 'block';
    },
    closeModal() {
        const modal = document.getElementById('profilePicModal');
        if (modal) modal.style.display = 'none';
        const input = document.getElementById('profilePicInput');
        if (input) input.value = '';
    },
    onFileChange(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            showNotification('Image must be under 2MB', 'error');
            e.target.value = '';
            return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
            const preview = document.getElementById('profilePicPreview');
            if (preview) preview.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    },
    upload() {
        const input = document.getElementById('profilePicInput');
        if (!input || !input.files || !input.files[0]) {
            showNotification('Please choose an image', 'error');
            return;
        }
        const btn = document.getElementById('uploadProfilePicBtn');
        if (btn) btn.disabled = true;
        const form = new FormData();
        form.append('profile_picture', input.files[0]);
        fetch('/api/upload-profile-picture', { method: 'POST', body: form })
            .then(r => r.json())
            .then(data => {
                if (data && data.success && data.file_url) {
                    const img = document.getElementById('profileImage');
                    if (img) img.src = data.file_url;
                    const preview = document.getElementById('profilePicPreview');
                    if (preview) preview.src = data.file_url;
                    showNotification('Profile photo updated', 'success');
                    this.closeModal();
                } else {
                    showNotification(data?.message || 'Upload failed', 'error');
                }
            })
            .catch(() => showNotification('Upload failed', 'error'))
            .finally(() => { if (btn) btn.disabled = false; });
    }
};

// Notification System
function showNotification(message, type = 'info', duration = 5000) {
    const notificationSystem = document.getElementById('notification-system');
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Get icon based on type
    const icon = getNotificationIcon(type);
    
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas ${icon}"></i>
        </div>
        <div class="notification-message">${message}</div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to notification system
    notificationSystem.appendChild(notification);
    
    // Auto-remove after duration
    setTimeout(() => {
        if (notification.parentElement) {
            notification.classList.add('hide');
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }
    }, duration);
    
    return notification;
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'info': return 'fa-info-circle';
        default: return 'fa-info-circle';
    }
}

// Export notification function
window.showNotification = showNotification;

// Streak Calendar Functions
let currentCalendarYear = new Date().getFullYear();
let currentCalendarMonth = new Date().getMonth() + 1;

// Initialize streak calendar when page loads
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('calendarGrid')) {
        initializeStreakCalendar();
        loadStreakStats();
    }
});

function initializeStreakCalendar() {
    renderCalendar(currentCalendarYear, currentCalendarMonth);
}

function renderCalendar(year, month) {
    const calendarGrid = document.getElementById('calendarGrid');
    const calendarMonth = document.getElementById('calendarMonth');
    
    if (!calendarGrid || !calendarMonth) return;
    
    // Update month display
    const date = new Date(year, month - 1, 1);
    calendarMonth.textContent = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    // Clear existing calendar
    calendarGrid.innerHTML = '';
    
    // Add day headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        calendarGrid.appendChild(dayHeader);
    });
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    
    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day other-month';
        calendarGrid.appendChild(emptyDay);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        
        // Check if this is today
        const today = new Date();
        if (year === today.getFullYear() && month === today.getMonth() + 1 && day === today.getDate()) {
            dayElement.classList.add('today');
        }
        
        calendarGrid.appendChild(dayElement);
    }
    
    // Load calendar data for this month
    loadCalendarData(year, month);
}

function loadCalendarData(year, month) {
    fetch(`/streaks/get-calendar-data?year=${year}&month=${month}`)
        .then(response => response.json())
        .then(data => {
            if (data.calendar_data) {
                updateCalendarWithData(data.calendar_data);
            }
        })
        .catch(error => {
            console.error('Error loading calendar data:', error);
        });
}

function updateCalendarWithData(calendarData) {
    const calendarGrid = document.getElementById('calendarGrid');
    if (!calendarGrid) return;
    
    // Skip day headers (first 7 elements)
    const dayElements = Array.from(calendarGrid.children).slice(7);
    
    calendarData.forEach((dayData, index) => {
        if (index < dayElements.length) {
            const dayElement = dayElements[index];
            
            // Remove existing activity classes
            dayElement.classList.remove('has-activity');
            
            // Add activity class if there's activity on this day
            if (dayData.has_activity) {
                dayElement.classList.add('has-activity');
                
                // Add tooltip with streak info
                dayElement.title = `Streak: ${dayData.streak_count} days`;
            }
        }
    });
}

function previousMonth() {
    if (currentCalendarMonth === 1) {
        currentCalendarMonth = 12;
        currentCalendarYear--;
    } else {
        currentCalendarMonth--;
    }
    renderCalendar(currentCalendarYear, currentCalendarMonth);
}

function nextMonth() {
    if (currentCalendarMonth === 12) {
        currentCalendarMonth = 1;
        currentCalendarYear++;
    } else {
        currentCalendarMonth++;
    }
    renderCalendar(currentCalendarYear, currentCalendarMonth);
}

function loadStreakStats() {
    fetch('/streaks/get-streak-stats')
        .then(response => response.json())
        .then(data => {
            updateStreakStats(data);
        })
        .catch(error => {
            console.error('Error loading streak stats:', error);
        });
}

function updateStreakStats(data) {
    const currentStreakElement = document.getElementById('currentStreak');
    const longestStreakElement = document.getElementById('longestStreak');
    const todayActivitiesElement = document.getElementById('todayActivities');
    
    if (currentStreakElement) {
        currentStreakElement.textContent = data.total_current_streak || 0;
    }
    
    if (longestStreakElement) {
        longestStreakElement.textContent = data.total_longest_streak || 0;
    }
    
    if (todayActivitiesElement) {
        todayActivitiesElement.textContent = data.today_activities || 0;
    }
}

function showLogActivityModal() {
    const modal = document.getElementById('logActivityModal');
    if (modal) {
        modal.style.display = 'flex';
        // Reset form
        document.getElementById('activityType').value = 'general';
        document.getElementById('activityDescription').value = '';
    }
}

function closeLogActivityModal() {
    const modal = document.getElementById('logActivityModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function logActivity() {
    const activityType = document.getElementById('activityType').value;
    const description = document.getElementById('activityDescription').value;
    
    if (!activityType) {
        showNotification('Please select an activity type', 'error');
        return;
    }
    
    // Show loading state
    const logButton = document.querySelector('.btn-primary');
    const originalText = logButton.textContent;
    logButton.textContent = 'Logging...';
    logButton.disabled = true;
    
    fetch('/streaks/log-activity', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `activity_type=${encodeURIComponent(activityType)}&description=${encodeURIComponent(description)}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.message) {
            showNotification(data.message, 'success');
            closeLogActivityModal();
            
            // Refresh calendar and stats
            renderCalendar(currentCalendarYear, currentCalendarMonth);
            loadStreakStats();
        } else {
            showNotification('Error logging activity', 'error');
        }
    })
    .catch(error => {
        console.error('Error logging activity:', error);
        showNotification('Error logging activity', 'error');
    })
    .finally(() => {
        // Reset button state
        logButton.textContent = originalText;
        logButton.disabled = false;
    });
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('logActivityModal');
    if (modal && event.target === modal) {
        closeLogActivityModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeLogActivityModal();
    }
});

// Export streak functions for global access
window.previousMonth = previousMonth;
window.nextMonth = nextMonth;
window.showLogActivityModal = showLogActivityModal;
window.closeLogActivityModal = closeLogActivityModal;
window.logActivity = logActivity;