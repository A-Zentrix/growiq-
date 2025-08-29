// Modern Profile Section JavaScript - Enhanced interactions and smooth animations

// Profile Image Editor
function openImageEditor() {
    // Create a file input element
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/jpeg,image/jpg,image/png';
    fileInput.style.display = 'none';
    
    // Add change event listener
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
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
    });
    
    // Trigger file selection
    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
}

// Upload profile image
async function uploadProfileImage(file) {
    const formData = new FormData();
    formData.append('profile_image', file);
    
    try {
        const response = await fetch('/api/upload-profile-image', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            
            // Update profile image
            const profileImage = document.getElementById('profileImage');
            profileImage.src = result.profile_image_url;
            profileImage.classList.remove('loading');
            
            showNotification('Profile image updated successfully!', 'success');
            
            // Add success animation
            profileImage.style.transform = 'scale(1.1)';
            setTimeout(() => {
                profileImage.style.transform = 'scale(1)';
            }, 200);
            
        } else {
            throw new Error('Failed to upload image');
        }
    } catch (error) {
        console.error('Error uploading image:', error);
        showNotification('Failed to upload image. Please try again.', 'error');
        
        // Remove loading state
        const profileImage = document.getElementById('profileImage');
        profileImage.classList.remove('loading');
    }
}

// Cover Photo Editor
function openCoverEditor() {
    // Create a file input element for cover photo
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/jpeg,image/jpg,image/png';
    fileInput.style.display = 'none';
    
    // Add change event listener
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.match('image/(jpeg|jpg|png)')) {
                showNotification('Please select a valid image file (JPG or PNG)', 'error');
                return;
            }
            
            // Validate file size (max 10MB for cover photos)
            if (file.size > 10 * 1024 * 1024) {
                showNotification('Cover photo size should be less than 10MB', 'error');
                return;
            }
            
            // Show loading state
            const coverPhoto = document.querySelector('.cover-photo-modern');
            coverPhoto.classList.add('loading');
            
            // Upload cover photo
            uploadCoverPhoto(file);
        }
    });
    
    // Trigger file selection
    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
}

// Upload cover photo
async function uploadCoverPhoto(file) {
    const formData = new FormData();
    formData.append('cover_photo', file);
    
    try {
        const response = await fetch('/api/upload-cover-photo', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            
            // Update cover photo background
            const coverPhoto = document.querySelector('.cover-photo-modern');
            coverPhoto.style.backgroundImage = `url(${result.cover_photo_url})`;
            coverPhoto.style.backgroundSize = 'cover';
            coverPhoto.style.backgroundPosition = 'center';
            coverPhoto.classList.remove('loading');
            
            showNotification('Cover photo updated successfully!', 'success');
            
            // Add success animation
            coverPhoto.style.transform = 'scale(1.02)';
            setTimeout(() => {
                coverPhoto.style.transform = 'scale(1)';
            }, 200);
            
        } else {
            throw new Error('Failed to upload cover photo');
        }
    } catch (error) {
        console.error('Error uploading cover photo:', error);
        showNotification('Failed to upload cover photo. Please try again.', 'error');
        
        // Remove loading state
        const coverPhoto = document.querySelector('.cover-photo-modern');
        coverPhoto.classList.remove('loading');
    }
}

// Enhanced Profile Edit Toggle
function toggleProfileEdit() {
    // Show notification that edit mode is enabled
    showNotification('Edit mode enabled! Click on any section to edit.', 'info');
    
    // Add editing state to profile section
    const profileSection = document.getElementById('profile-section');
    profileSection.classList.add('editing');
    
    // Highlight all edit buttons to show they're active
    const editButtons = document.querySelectorAll('.edit-btn-modern');
    editButtons.forEach(btn => {
        btn.style.background = '#3b82f6';
        btn.style.color = 'white';
        btn.style.transform = 'scale(1.1)';
    });
    
    // Add click event listeners to all edit buttons if not already added
    editButtons.forEach(btn => {
        if (!btn.hasAttribute('data-edit-listener')) {
            btn.setAttribute('data-edit-listener', 'true');
            btn.addEventListener('click', function() {
                const sectionName = this.closest('.content-card-modern').querySelector('h3').textContent.toLowerCase();
                if (sectionName.includes('about')) {
                    editAboutSection();
                } else if (sectionName.includes('experience')) {
                    editExperienceSection();
                } else if (sectionName.includes('education')) {
                    editEducationSection();
                } else if (sectionName.includes('skills')) {
                    editSkillsSection();
                } else if (sectionName.includes('certifications')) {
                    editCertificationsSection();
                } else if (sectionName.includes('interests')) {
                    editInterestsSection();
                }
            });
        }
    });
}

// Enhanced Section Editing
function editSection(sectionName) {
    const section = document.querySelector(`[data-section="${sectionName}"]`);
    if (!section) return;
    
    // Add editing state
    section.classList.add('editing');
    
    // Show inline editor based on section type
    switch (sectionName) {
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
    }
}

// Edit Experience Section
function editExperienceSection() {
    const experienceContent = document.querySelector('.content-card-modern:nth-child(2) .card-content-modern');
    const currentText = experienceContent.textContent.trim();
    
    // Create inline editor
    const editor = document.createElement('div');
    editor.className = 'inline-editor-modern';
    editor.innerHTML = `
        <div class="editor-header">
            <h4>Edit Experience</h4>
            <div class="editor-actions">
                <button class="btn-modern secondary small" onclick="saveExperienceSection()">
                    <i class="fas fa-check"></i> Save
                </button>
                <button class="btn-modern secondary small" onclick="cancelEdit('experience')">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </div>
        <textarea class="edit-textarea-modern" maxlength="1000" placeholder="Describe your work experience...">${currentText}</textarea>
        <div class="char-count-modern">
            <span class="current-count">${currentText.length}</span>/1000
        </div>
    `;
    
    // Replace content with editor
    experienceContent.style.display = 'none';
    experienceContent.parentNode.insertBefore(editor, experienceContent.nextSibling);
    
    // Focus on textarea
    const textarea = editor.querySelector('.edit-textarea-modern');
    textarea.focus();
    
    // Add character count functionality
    textarea.addEventListener('input', function() {
        const currentCount = this.value.length;
        const charCount = editor.querySelector('.current-count');
        charCount.textContent = currentCount;
        
        if (currentCount > 900) {
            charCount.style.color = '#ef4444';
        } else if (currentCount > 800) {
            charCount.style.color = '#f59e0b';
        } else {
            charCount.style.color = '#6b7280';
        }
    });
}

// Edit Education Section
function editEducationSection() {
    const educationContent = document.querySelector('.content-card-modern:nth-child(3) .card-content-modern');
    const currentText = educationContent.textContent.trim();
    
    // Create inline editor
    const editor = document.createElement('div');
    editor.className = 'inline-editor-modern';
    editor.innerHTML = `
        <div class="editor-header">
            <h4>Edit Education</h4>
            <div class="editor-actions">
                <button class="btn-modern secondary small" onclick="saveEducationSection()">
                    <i class="fas fa-check"></i> Save
                </button>
                <button class="btn-modern secondary small" onclick="cancelEdit('education')">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </div>
        <textarea class="edit-textarea-modern" maxlength="500" placeholder="Describe your educational background...">${currentText}</textarea>
        <div class="char-count-modern">
            <span class="current-count">${currentText.length}</span>/500
        </div>
    `;
    
    // Replace content with editor
    educationContent.style.display = 'none';
    educationContent.parentNode.insertBefore(editor, educationContent.nextSibling);
    
    // Focus on textarea
    const textarea = editor.querySelector('.edit-textarea-modern');
    textarea.focus();
    
    // Add character count functionality
    textarea.addEventListener('input', function() {
        const currentCount = this.value.length;
        const charCount = editor.querySelector('.current-count');
        charCount.textContent = currentCount;
        
        if (currentCount > 450) {
            charCount.style.color = '#ef4444';
        } else if (currentCount > 400) {
            charCount.style.color = '#f59e0b';
        } else {
            charCount.style.color = '#6b7280';
        }
    });
}

// Edit Skills Section
function editSkillsSection() {
    const skillsContent = document.querySelector('.content-card-modern:nth-child(4) .card-content-modern');
    const currentText = skillsContent.textContent.trim();
    
    // Create inline editor
    const editor = document.createElement('div');
    editor.className = 'inline-editor-modern';
    editor.innerHTML = `
        <div class="editor-header">
            <h4>Edit Skills</h4>
            <div class="editor-actions">
                <button class="btn-modern secondary small" onclick="saveSkillsSection()">
                    <i class="fas fa-check"></i> Save
                </button>
                <button class="btn-modern secondary small" onclick="cancelEdit('skills')">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </div>
        <input type="text" class="edit-input-modern" value="${currentText}" placeholder="Enter skills separated by commas..." maxlength="200">
        <div class="char-count-modern">
            <span class="current-count">${currentText.length}</span>/200
        </div>
        <small>Enter skills separated by commas (e.g., JavaScript, Python, Project Management)</small>
    `;
    
    // Replace content with editor
    skillsContent.style.display = 'none';
    skillsContent.parentNode.insertBefore(editor, skillsContent.nextSibling);
    
    // Focus on input
    const input = editor.querySelector('.edit-input-modern');
    input.focus();
    
    // Add character count functionality
    input.addEventListener('input', function() {
        const currentCount = this.value.length;
        const charCount = editor.querySelector('.current-count');
        charCount.textContent = currentCount;
        
        if (currentCount > 180) {
            charCount.style.color = '#ef4444';
        } else if (currentCount > 160) {
            charCount.style.color = '#f59e0b';
        } else {
            charCount.style.color = '#6b7280';
        }
    });
}

// Edit Certifications Section
function editCertificationsSection() {
    const certificationsContent = document.querySelector('.content-card-modern:nth-child(5) .card-content-modern');
    const currentText = certificationsContent.textContent.trim();
    
    // Create inline editor
    const editor = document.createElement('div');
    editor.className = 'inline-editor-modern';
    editor.innerHTML = `
        <div class="editor-header">
            <h4>Edit Certifications</h4>
            <div class="editor-actions">
                <button class="btn-modern secondary small" onclick="saveCertificationsSection()">
                    <i class="fas fa-check"></i> Save
                </button>
                <button class="btn-modern secondary small" onclick="cancelEdit('certifications')">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </div>
        <textarea class="edit-textarea-modern" maxlength="500" placeholder="List your professional certifications...">${currentText}</textarea>
        <div class="char-count-modern">
            <span class="current-count">${currentText.length}</span>/500
        </div>
    `;
    
    // Replace content with editor
    certificationsContent.style.display = 'none';
    certificationsContent.parentNode.insertBefore(editor, certificationsContent.nextSibling);
    
    // Focus on textarea
    const textarea = editor.querySelector('.edit-textarea-modern');
    textarea.focus();
    
    // Add character count functionality
    textarea.addEventListener('input', function() {
        const currentCount = this.value.length;
        const charCount = editor.querySelector('.current-count');
        charCount.textContent = currentCount;
        
        if (currentCount > 450) {
            charCount.style.color = '#ef4444';
        } else if (currentCount > 400) {
            charCount.style.color = '#f59e0b';
        } else {
            charCount.style.color = '#6b7280';
        }
    });
}

// Edit Interests Section
function editInterestsSection() {
    const interestsContent = document.querySelector('.content-card-modern:nth-child(6) .card-content-modern');
    const currentText = interestsContent.textContent.trim();
    
    // Create inline editor
    const editor = document.createElement('div');
    editor.className = 'inline-editor-modern';
    editor.innerHTML = `
        <div class="editor-header">
            <h4>Edit Interests</h4>
            <div class="editor-actions">
                <button class="btn-modern secondary small" onclick="saveInterestsSection()">
                    <i class="fas fa-check"></i> Save
                </button>
                <button class="btn-modern secondary small" onclick="cancelEdit('interests')">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </div>
        <input type="text" class="edit-input-modern" value="${currentText}" placeholder="Enter interests separated by commas..." maxlength="200">
        <div class="char-count-modern">
            <span class="current-count">${currentText.length}</span>/200
        </div>
        <small>Enter interests separated by commas (e.g., AI, Sustainability, Innovation)</small>
    `;
    
    // Replace content with editor
    interestsContent.style.display = 'none';
    interestsContent.parentNode.insertBefore(editor, interestsContent.nextSibling);
    
    // Focus on input
    const input = editor.querySelector('.edit-input-modern');
    input.focus();
    
    // Add character count functionality
    input.addEventListener('input', function() {
        const currentCount = this.value.length;
        const charCount = editor.querySelector('.current-count');
        charCount.textContent = currentCount;
        
        if (currentCount > 180) {
            charCount.style.color = '#ef4444';
        } else if (currentCount > 160) {
            charCount.style.color = '#f59e0b';
        } else {
            charCount.style.color = '#6b7280';
        }
    });
}

// Enhanced About Section Editor
function editAboutSection() {
    const aboutContent = document.querySelector('.content-card-modern.featured .card-content-modern');
    const currentText = aboutContent.textContent.trim();
    
    // Create inline editor
    const editor = document.createElement('div');
    editor.className = 'inline-editor-modern';
    editor.innerHTML = `
        <div class="editor-header">
            <h4>Edit About</h4>
            <div class="editor-actions">
                <button class="btn-modern secondary small" onclick="saveAboutSection()">
                    <i class="fas fa-check"></i> Save
                </button>
                <button class="btn-modern secondary small" onclick="cancelEdit('about')">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </div>
        <textarea class="edit-textarea-modern" maxlength="500" placeholder="Tell us about yourself...">${currentText}</textarea>
        <div class="char-count-modern">
            <span class="current-count">${currentText.length}</span>/500
        </div>
    `;
    
    // Replace content with editor
    aboutContent.style.display = 'none';
    aboutContent.parentNode.insertBefore(editor, aboutContent.nextSibling);
    
    // Focus on textarea
    const textarea = editor.querySelector('.edit-textarea-modern');
    textarea.focus();
    
    // Add character count functionality
    textarea.addEventListener('input', function() {
        const currentCount = this.value.length;
        const charCount = editor.querySelector('.current-count');
        charCount.textContent = currentCount;
        
        if (currentCount > 450) {
            charCount.style.color = '#ef4444';
        } else if (currentCount > 400) {
            charCount.style.color = '#f59e0b';
        } else {
            charCount.style.color = '#6b7280';
        }
    });
}

// Save About Section
async function saveAboutSection() {
    const editor = document.querySelector('.inline-editor-modern');
    const textarea = editor.querySelector('.edit-textarea-modern');
    const newText = textarea.value.trim();
    
    if (!newText) {
        showNotification('About section cannot be empty', 'error');
        return;
    }
    
    try {
        // Show loading state
        const saveBtn = editor.querySelector('button');
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        saveBtn.disabled = true;
        
        // Update profile
        const response = await fetch('/api/update-profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                bio: newText
            })
        });
        
        if (response.ok) {
            // Update content
            const aboutContent = document.querySelector('.content-card-modern.featured .card-content-modern');
            aboutContent.textContent = newText;
            aboutContent.style.display = 'block';
            
            // Remove editor
            editor.remove();
            
            // Show success message
            showNotification('About section updated successfully!', 'success');
            
            // Add success animation
            aboutContent.style.transform = 'scale(1.02)';
            setTimeout(() => {
                aboutContent.style.transform = 'scale(1)';
            }, 200);
            
        } else {
            throw new Error('Failed to update about section');
        }
        
    } catch (error) {
        console.error('Error updating about section:', error);
        showNotification('Failed to update about section. Please try again.', 'error');
        
        // Reset button
        const saveBtn = editor.querySelector('button');
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
    }
}

// Save Experience Section
async function saveExperienceSection() {
    const editor = document.querySelector('.inline-editor-modern');
    const textarea = editor.querySelector('.edit-textarea-modern');
    const newText = textarea.value.trim();
    
    try {
        // Show loading state
        const saveBtn = editor.querySelector('button');
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        saveBtn.disabled = true;
        
        // Update profile
        const response = await fetch('/api/update-profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                experience: newText
            })
        });
        
        if (response.ok) {
            // Update content
            const experienceContent = document.querySelector('.content-card-modern:nth-child(2) .card-content-modern');
            experienceContent.textContent = newText;
            experienceContent.style.display = 'block';
            
            // Remove editor
            editor.remove();
            
            // Show success message
            showNotification('Experience section updated successfully!', 'success');
            
            // Add success animation
            experienceContent.style.transform = 'scale(1.02)';
            setTimeout(() => {
                experienceContent.style.transform = 'scale(1)';
            }, 200);
            
        } else {
            throw new Error('Failed to update experience section');
        }
        
    } catch (error) {
        console.error('Error updating experience section:', error);
        showNotification('Failed to update experience section. Please try again.', 'error');
        
        // Reset button
        const saveBtn = editor.querySelector('button');
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
    }
}

// Save Education Section
async function saveEducationSection() {
    const editor = document.querySelector('.inline-editor-modern');
    const textarea = editor.querySelector('.edit-textarea-modern');
    const newText = textarea.value.trim();
    
    try {
        // Show loading state
        const saveBtn = editor.querySelector('button');
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        saveBtn.disabled = true;
        
        // Update profile
        const response = await fetch('/api/update-profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                education: newText
            })
        });
        
        if (response.ok) {
            // Update content
            const educationContent = document.querySelector('.content-card-modern:nth-child(3) .card-content-modern');
            educationContent.textContent = newText;
            educationContent.style.display = 'block';
            
            // Remove editor
            editor.remove();
            
            // Show success message
            showNotification('Education section updated successfully!', 'success');
            
            // Add success animation
            educationContent.style.transform = 'scale(1.02)';
            setTimeout(() => {
                educationContent.style.transform = 'scale(1)';
            }, 200);
            
        } else {
            throw new Error('Failed to update education section');
        }
        
    } catch (error) {
        console.error('Error updating education section:', error);
        showNotification('Failed to update education section. Please try again.', 'error');
        
        // Reset button
        const saveBtn = editor.querySelector('button');
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
    }
}

// Save Skills Section
async function saveSkillsSection() {
    const editor = document.querySelector('.inline-editor-modern');
    const input = editor.querySelector('.edit-input-modern');
    const newText = input.value.trim();
    
    try {
        // Show loading state
        const saveBtn = editor.querySelector('button');
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        saveBtn.disabled = true;
        
        // Update profile
        const response = await fetch('/api/update-profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                skills: newText
            })
        });
        
        if (response.ok) {
            // Update content
            const skillsContent = document.querySelector('.content-card-modern:nth-child(4) .card-content-modern');
            skillsContent.textContent = newText;
            skillsContent.style.display = 'block';
            
            // Remove editor
            editor.remove();
            
            // Show success message
            showNotification('Skills section updated successfully!', 'success');
            
            // Add success animation
            skillsContent.style.transform = 'scale(1.02)';
            setTimeout(() => {
                skillsContent.style.transform = 'scale(1)';
            }, 200);
            
        } else {
            throw new Error('Failed to update skills section');
        }
        
    } catch (error) {
        console.error('Error updating skills section:', error);
        showNotification('Failed to update skills section. Please try again.', 'error');
        
        // Reset button
        const saveBtn = editor.querySelector('button');
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
    }
}

// Save Certifications Section
async function saveCertificationsSection() {
    const editor = document.querySelector('.inline-editor-modern');
    const textarea = editor.querySelector('.edit-textarea-modern');
    const newText = textarea.value.trim();
    
    try {
        // Show loading state
        const saveBtn = editor.querySelector('button');
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        saveBtn.disabled = true;
        
        // Update profile
        const response = await fetch('/api/update-profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                certifications: newText
            })
        });
        
        if (response.ok) {
            // Update content
            const certificationsContent = document.querySelector('.content-card-modern:nth-child(5) .card-content-modern');
            certificationsContent.textContent = newText;
            certificationsContent.style.display = 'block';
            
            // Remove editor
            editor.remove();
            
            // Show success message
            showNotification('Certifications section updated successfully!', 'success');
            
            // Add success animation
            certificationsContent.style.transform = 'scale(1.02)';
            setTimeout(() => {
                certificationsContent.style.transform = 'scale(1)';
            }, 200);
            
        } else {
            throw new Error('Failed to update certifications section');
        }
        
    } catch (error) {
        console.error('Error updating certifications section:', error);
        showNotification('Failed to update certifications section. Please try again.', 'error');
        
        // Reset button
        const saveBtn = editor.querySelector('button');
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
    }
}

// Save Interests Section
async function saveInterestsSection() {
    const editor = document.querySelector('.inline-editor-modern');
    const input = editor.querySelector('.edit-input-modern');
    const newText = input.value.trim();
    
    try {
        // Show loading state
        const saveBtn = editor.querySelector('button');
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        saveBtn.disabled = true;
        
        // Update profile
        const response = await fetch('/api/update-profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                interests: newText
            })
        });
        
        if (response.ok) {
            // Update content
            const interestsContent = document.querySelector('.content-card-modern:nth-child(6) .card-content-modern');
            interestsContent.textContent = newText;
            interestsContent.style.display = 'block';
            
            // Remove editor
            editor.remove();
            
            // Show success message
            showNotification('Interests section updated successfully!', 'success');
            
            // Add success animation
            interestsContent.style.transform = 'scale(1.02)';
            setTimeout(() => {
                interestsContent.style.transform = 'scale(1)';
            }, 200);
            
        } else {
            throw new Error('Failed to update interests section');
        }
        
    } catch (error) {
        console.error('Error updating interests section:', error);
        showNotification('Failed to update interests section. Please try again.', 'error');
        
        // Reset button
        const saveBtn = editor.querySelector('button');
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
    }
}

// Cancel Edit
function cancelEdit(sectionName) {
    const editor = document.querySelector('.inline-editor-modern');
    if (editor) {
        // Remove editor
        editor.remove();
        
        // Show original content based on section
        let contentElement;
        switch (sectionName) {
            case 'about':
                contentElement = document.querySelector('.content-card-modern.featured .card-content-modern');
                break;
            case 'experience':
                contentElement = document.querySelector('.content-card-modern:nth-child(2) .card-content-modern');
                break;
            case 'education':
                contentElement = document.querySelector('.content-card-modern:nth-child(3) .card-content-modern');
                break;
            case 'skills':
                contentElement = document.querySelector('.content-card-modern:nth-child(4) .card-content-modern');
                break;
            case 'certifications':
                contentElement = document.querySelector('.content-card-modern:nth-child(5) .card-content-modern');
                break;
            case 'interests':
                contentElement = document.querySelector('.content-card-modern:nth-child(6) .card-content-modern');
                break;
            default:
                contentElement = document.querySelector('.content-card-modern .card-content-modern');
        }
        
        if (contentElement) {
            contentElement.style.display = 'block';
        }
        
        // Remove editing state
        const section = document.querySelector(`[data-section="${sectionName}"]`);
        if (section) {
            section.classList.remove('editing');
        }
    }
}

// Enhanced Profile Actions
function shareProfile() {
    // Create share options
    const shareData = {
        title: 'Check out my professional profile',
        text: 'I found this amazing professional networking platform!',
        url: window.location.href
    };
    
    if (navigator.share) {
        navigator.share(shareData)
            .then(() => showNotification('Profile shared successfully!', 'success'))
            .catch(() => showNotification('Sharing cancelled', 'info'));
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(window.location.href)
            .then(() => showNotification('Profile link copied to clipboard!', 'success'))
            .catch(() => showNotification('Failed to copy link', 'error'));
    }
}

function downloadProfile() {
    // Show loading state
    const downloadBtn = document.querySelector('.btn-modern.secondary[onclick="downloadProfile()"]');
    const originalText = downloadBtn.innerHTML;
    downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
    downloadBtn.disabled = true;
    
    // Simulate PDF generation (replace with actual implementation)
    setTimeout(() => {
        // Reset button
        downloadBtn.innerHTML = originalText;
        downloadBtn.disabled = false;
        
        // Show success message
        showNotification('CV download started!', 'success');
        
        // Create download link (example)
        const link = document.createElement('a');
        link.href = '#';
        link.download = 'profile-cv.pdf';
        link.click();
    }, 2000);
}

function connectWithUser() {
    // Show loading state
    const connectBtn = document.querySelector('.btn-modern.secondary[onclick="connectWithUser()"]');
    const originalText = connectBtn.innerHTML;
    connectBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connecting...';
    connectBtn.disabled = true;
    
    // Simulate connection request
    setTimeout(() => {
        // Reset button
        connectBtn.innerHTML = originalText;
        connectBtn.disabled = false;
        
        // Show success message
        showNotification('Connection request sent successfully!', 'success');
        
        // Change button text
        connectBtn.innerHTML = '<i class="fas fa-check"></i> Requested';
        connectBtn.classList.add('connected');
    }, 1500);
}

// Enhanced Notifications
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification-modern');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification-modern ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 300);
    }, 5000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

// Enhanced Stats Animation
function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number-modern');
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.textContent);
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(current);
        }, 16);
    });
}

// Enhanced Hover Effects
function enhanceHoverEffects() {
    const cards = document.querySelectorAll('.content-card-modern');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
            this.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
            this.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
        });
    });
}

// Initialize Modern Profile Features
document.addEventListener('DOMContentLoaded', function() {
    // Animate stats on page load
    setTimeout(animateStats, 500);
    
    // Enhance hover effects
    enhanceHoverEffects();
    
    // Add smooth scrolling to all internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Add intersection observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe all content cards
    document.querySelectorAll('.content-card-modern').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease';
        observer.observe(card);
    });
});

// Export functions for global access
window.openImageEditor = openImageEditor;
window.openCoverEditor = openCoverEditor;
window.toggleProfileEdit = toggleProfileEdit;
window.editSection = editSection;
window.saveAboutSection = saveAboutSection;
window.saveExperienceSection = saveExperienceSection;
window.saveEducationSection = saveEducationSection;
window.saveSkillsSection = saveSkillsSection;
window.saveCertificationsSection = saveCertificationsSection;
window.saveInterestsSection = saveInterestsSection;
window.cancelEdit = cancelEdit;
window.shareProfile = shareProfile;
window.downloadProfile = downloadProfile;
window.connectWithUser = connectWithUser;
window.showNotification = showNotification;