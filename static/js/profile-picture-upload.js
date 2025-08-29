/**
 * Profile Picture Upload Module
 * 
 * Features:
 * - Drag & drop support
 * - File validation
 * - Preview functionality
 * - Progress indicators
 * - Error handling
 * - Automatic UI updates
 */

class ProfilePictureUpload {
    constructor(options = {}) {
        this.options = {
            uploadEndpoint: '/api/upload-profile-picture',
            maxFileSize: 2 * 1024 * 1024, // 2MB
            allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
            allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
            ...options
        };
        
        this.currentFile = null;
        this.isUploading = false;
        this.uploadProgress = 0;
        
        this.init();
    }
    
    init() {
        this.createUploadModal();
        this.bindEvents();
        this.setupDragAndDrop();
    }
    
    createUploadModal() {
        const modalHTML = `
            <div id="profilePictureModal" class="profile-picture-modal" style="display: none;">
                <div class="modal-overlay"></div>
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Update Profile Picture</h3>
                        <button class="close-btn" onclick="profilePictureUpload.closeModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="modal-body">
                        <div class="upload-area" id="uploadArea">
                            <div class="upload-placeholder">
                                <i class="fas fa-cloud-upload-alt"></i>
                                <h4>Drag & Drop your image here</h4>
                                <p>or click to browse</p>
                                <small>Supports: JPG, PNG, WebP (Max 2MB)</small>
                            </div>
                            <input type="file" id="profilePictureInput" accept="image/*" style="display: none;">
                        </div>
                        
                        <div class="preview-area" id="previewArea" style="display: none;">
                            <div class="preview-container">
                                <img id="imagePreview" src="" alt="Preview">
                                <div class="preview-controls">
                                    <button class="btn btn-secondary" onclick="profilePictureUpload.rotateImage(-90)">
                                        <i class="fas fa-undo"></i> Rotate Left
                                    </button>
                                    <button class="btn btn-secondary" onclick="profilePictureUpload.rotateImage(90)">
                                        <i class="fas fa-redo"></i> Rotate Right
                                    </button>
                                    <button class="btn btn-secondary" onclick="profilePictureUpload.resetImage()">
                                        <i class="fas fa-refresh"></i> Reset
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div class="progress-area" id="progressArea" style="display: none;">
                            <div class="progress-bar">
                                <div class="progress-fill" id="progressFill"></div>
                            </div>
                            <p class="progress-text">Uploading... <span id="progressPercent">0%</span></p>
                        </div>
                        
                        <div class="error-area" id="errorArea" style="display: none;">
                            <div class="error-message" id="errorMessage"></div>
                        </div>
                    </div>
                    
                    <div class="modal-footer">
                        <button class="btn btn-secondary" onclick="profilePictureUpload.closeModal()">
                            Cancel
                        </button>
                        <button class="btn btn-primary" id="uploadBtn" onclick="profilePictureUpload.uploadPicture()" disabled>
                            Upload Picture
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to body if it doesn't exist
        if (!document.getElementById('profilePictureModal')) {
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }
    }
    
    bindEvents() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('profilePictureInput');
        
        if (uploadArea) {
            uploadArea.addEventListener('click', () => fileInput.click());
        }
        
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        }
    }
    
    setupDragAndDrop() {
        const uploadArea = document.getElementById('uploadArea');
        
        if (!uploadArea) return;
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, this.preventDefaults, false);
        });
        
        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                uploadArea.classList.add('drag-over');
            });
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                uploadArea.classList.remove('drag-over');
            });
        });
        
        uploadArea.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            
            if (files.length > 0) {
                this.handleFileSelect({ target: { files } });
            }
        });
    }
    
    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        // Validate file
        const validation = this.validateFile(file);
        if (!validation.valid) {
            this.showError(validation.message);
            return;
        }
        
        this.currentFile = file;
        this.showPreview(file);
        this.enableUploadButton();
        this.hideError();
    }
    
    validateFile(file) {
        // Check file size
        if (file.size > this.options.maxFileSize) {
            return {
                valid: false,
                message: `File size must be less than ${this.formatFileSize(this.options.maxFileSize)}`
            };
        }
        
        // Check file type
        if (!this.options.allowedTypes.includes(file.type)) {
            return {
                valid: false,
                message: 'Only JPG, PNG, and WebP images are allowed'
            };
        }
        
        // Check file extension
        const extension = '.' + file.name.split('.').pop().toLowerCase();
        if (!this.options.allowedExtensions.includes(extension)) {
            return {
                valid: false,
                message: 'Invalid file extension'
            };
        }
        
        return { valid: true };
    }
    
    showPreview(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const previewArea = document.getElementById('previewArea');
            const imagePreview = document.getElementById('imagePreview');
            
            imagePreview.src = e.target.result;
            previewArea.style.display = 'block';
            
            // Reset rotation
            imagePreview.style.transform = 'rotate(0deg)';
        };
        reader.readAsDataURL(file);
    }
    
    rotateImage(degrees) {
        const imagePreview = document.getElementById('imagePreview');
        if (!imagePreview) return;
        
        const currentRotation = parseInt(imagePreview.style.transform.replace(/[^\d-]/g, '') || 0);
        const newRotation = currentRotation + degrees;
        imagePreview.style.transform = `rotate(${newRotation}deg)`;
    }
    
    resetImage() {
        const imagePreview = document.getElementById('imagePreview');
        if (imagePreview) {
            imagePreview.style.transform = 'rotate(0deg)';
        }
    }
    
    async uploadPicture() {
        if (!this.currentFile || this.isUploading) return;
        
        this.isUploading = true;
        this.showProgress();
        this.disableUploadButton();
        
        const formData = new FormData();
        formData.append('profile_picture', this.currentFile);
        
        try {
            const response = await fetch(this.options.uploadEndpoint, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.onUploadSuccess(result);
            } else {
                this.onUploadError(result.message);
            }
        } catch (error) {
            console.error('Upload error:', error);
            this.onUploadError('Network error occurred. Please try again.');
        } finally {
            this.isUploading = false;
            this.hideProgress();
        }
    }
    
    onUploadSuccess(result) {
        // Update all profile pictures on the page
        this.updateAllProfilePictures(result.file_url);
        
        // Show success message
        this.showSuccessMessage(result.message);
        
        // Close modal after delay
        setTimeout(() => {
            this.closeModal();
        }, 1500);
    }
    
    onUploadError(message) {
        this.showError(message);
        this.enableUploadButton();
    }
    
    updateAllProfilePictures(fileUrl) {
        // Update all profile picture elements
        const profilePictures = document.querySelectorAll('.profile-avatar img, .profile-pic, [data-profile-pic]');
        profilePictures.forEach(img => {
            img.src = fileUrl;
        });
        
        // Update any data attributes
        const profileElements = document.querySelectorAll('[data-profile-pic]');
        profileElements.forEach(element => {
            element.setAttribute('data-profile-pic', fileUrl);
        });
        
        // Trigger custom event for other components
        const event = new CustomEvent('profilePictureUpdated', {
            detail: { fileUrl }
        });
        document.dispatchEvent(event);
    }
    
    showProgress() {
        const progressArea = document.getElementById('progressArea');
        if (progressArea) {
            progressArea.style.display = 'block';
        }
        
        // Simulate progress (in real implementation, you'd use XMLHttpRequest for progress)
        this.simulateProgress();
    }
    
    simulateProgress() {
        this.uploadProgress = 0;
        const progressFill = document.getElementById('progressFill');
        const progressPercent = document.getElementById('progressPercent');
        
        const interval = setInterval(() => {
            this.uploadProgress += Math.random() * 15;
            if (this.uploadProgress >= 100) {
                this.uploadProgress = 100;
                clearInterval(interval);
            }
            
            if (progressFill) progressFill.style.width = `${this.uploadProgress}%`;
            if (progressPercent) progressPercent.textContent = `${Math.round(this.uploadProgress)}%`;
        }, 100);
    }
    
    hideProgress() {
        const progressArea = document.getElementById('progressArea');
        if (progressArea) {
            progressArea.style.display = 'none';
        }
    }
    
    showError(message) {
        const errorArea = document.getElementById('errorArea');
        const errorMessage = document.getElementById('errorMessage');
        
        if (errorArea && errorMessage) {
            errorMessage.textContent = message;
            errorArea.style.display = 'block';
        }
    }
    
    hideError() {
        const errorArea = document.getElementById('errorArea');
        if (errorArea) {
            errorArea.style.display = 'none';
        }
    }
    
    showSuccessMessage(message) {
        // You can integrate this with your existing notification system
        if (window.showNotification) {
            window.showNotification(message, 'success');
        } else {
            alert(message); // Fallback
        }
    }
    
    enableUploadButton() {
        const uploadBtn = document.getElementById('uploadBtn');
        if (uploadBtn) {
            uploadBtn.disabled = false;
            uploadBtn.textContent = 'Upload Picture';
        }
    }
    
    disableUploadButton() {
        const uploadBtn = document.getElementById('uploadBtn');
        if (uploadBtn) {
            uploadBtn.disabled = true;
            uploadBtn.textContent = 'Uploading...';
        }
    }
    
    openModal() {
        const modal = document.getElementById('profilePictureModal');
        if (modal) {
            modal.style.display = 'flex';
            this.resetModal();
        }
    }
    
    closeModal() {
        const modal = document.getElementById('profilePictureModal');
        if (modal) {
            modal.style.display = 'none';
            this.resetModal();
        }
    }
    
    resetModal() {
        this.currentFile = null;
        this.isUploading = false;
        this.uploadProgress = 0;
        
        // Reset file input
        const fileInput = document.getElementById('profilePictureInput');
        if (fileInput) fileInput.value = '';
        
        // Hide areas
        this.hideProgress();
        this.hideError();
        
        // Hide preview
        const previewArea = document.getElementById('previewArea');
        if (previewArea) previewArea.style.display = 'none';
        
        // Disable upload button
        this.disableUploadButton();
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Create global instance
const profilePictureUpload = new ProfilePictureUpload();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProfilePictureUpload;
}
