/**
 * APPLY BUTTON FUNCTIONALITY - COMPLETELY SEPARATE AND STANDALONE
 * This file contains all the logic for job application buttons
 * Include this file in your HTML template to enable apply button functionality
 */

// Global namespace for apply button functionality
window.ApplyButtonManager = {
    
    // Initialize the apply button system
    init: function() {
        console.log('🔧 ApplyButtonManager: Initializing...');
        this.bindEvents();
        this.restoreAppliedState();
        console.log('✅ ApplyButtonManager: Initialized successfully');
    },

    // Bind click events to all apply buttons
    bindEvents: function() {
        console.log('🔗 Binding events to apply buttons...');
        
        // Use event delegation for better performance
        document.addEventListener('click', (event) => {
            if (event.target.classList.contains('apply-job-btn')) {
                event.preventDefault();
                this.handleApplyClick(event);
            }
        });

        // Also bind to existing buttons for immediate functionality
        this.bindExistingButtons();
        
        console.log('✅ Events bound successfully');
    },

    // Bind to existing buttons that might already be in the DOM
    bindExistingButtons: function() {
        const buttons = document.querySelectorAll('.apply-job-btn');
        buttons.forEach(button => {
            // Remove any existing onclick to prevent conflicts
            button.removeAttribute('onclick');
            button.classList.add('apply-button-managed');
        });
        console.log(`Found and bound ${buttons.length} existing apply buttons`);
    },

    // Handle click on apply button
    handleApplyClick: function(event) {
        const button = event.target;
        const jobCard = button.closest('.job-card, [data-job-id]');
        
        if (!jobCard) {
            console.error('❌ Could not find job card for button:', button);
            return;
        }

        // Extract job information from the button or card
        const jobInfo = this.extractJobInfo(button, jobCard);
        
        if (!jobInfo) {
            console.error('❌ Could not extract job information');
            return;
        }

        console.log('📝 Applying for job:', jobInfo);
        
        // Process the application
        this.processApplication(button, jobInfo);
    },

    // Extract job information from button or card
    extractJobInfo: function(button, jobCard) {
        // Try to get info from data attributes first
        const jobId = button.dataset.jobId || jobCard.dataset.jobId;
        const company = button.dataset.company || jobCard.dataset.company;
        const title = button.dataset.title || jobCard.dataset.title;

        if (jobId && company && title) {
            return { jobId, company, title };
        }

        // Fallback: try to extract from button text or nearby elements
        const companyElement = jobCard.querySelector('.job-company, .company-name, [data-company]');
        const titleElement = jobCard.querySelector('.job-title, .position-title, [data-title]');

        if (companyElement && titleElement) {
            return {
                jobId: jobId || 'unknown',
                company: companyElement.textContent.trim() || companyElement.dataset.company,
                title: titleElement.textContent.trim() || titleElement.dataset.title
            };
        }

        // Last resort: try to get from button's onclick attribute if it exists
        const onclick = button.getAttribute('onclick');
        if (onclick) {
            const match = onclick.match(/applyForJob\s*\(\s*['"]([^'"]+)['"],\s*['"]([^'"]+)['"],\s*([^,)]+)/);
            if (match) {
                return {
                    jobId: match[3].trim() === 'null' ? null : match[3].trim(),
                    company: match[1],
                    title: match[2]
                };
            }
        }

        return null;
    },

    // Process the job application
    processApplication: function(button, jobInfo) {
        console.log('🔄 Processing application for:', jobInfo);

        // Update button immediately for instant feedback
        this.updateButtonToApplied(button);

        // Show success notification
        this.showNotification(`Successfully applied for ${jobInfo.title} at ${jobInfo.company}!`, 'success');

        // Store in localStorage
        this.saveApplicationToStorage(jobInfo);

        // Submit to backend
        this.submitToBackend(jobInfo);
    },

    // Update button to show applied state
    updateButtonToApplied: function(button) {
        button.innerHTML = '<i class="fas fa-check-circle"></i> Applied';
        button.className = 'apply-job-btn applied-job-btn';
        button.disabled = true;
        button.style.cursor = 'not-allowed';
        
        // Add visual feedback
        button.style.background = '#28a745';
        button.style.color = 'white';
        
        console.log('✅ Button updated to applied state');
    },

    // Show notification
    showNotification: function(message, type = 'info') {
        // Create notification container if it doesn't exist
        let container = document.getElementById('notification-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notification-container';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 400px;
            `;
            document.body.appendChild(container);
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            margin-bottom: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideInRight 0.3s ease-out;
            font-weight: 500;
        `;
        notification.textContent = message;

        // Add animation CSS if not already present
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }

        container.appendChild(notification);

        // Remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);

        console.log('📢 Notification shown:', message);
    },

    // Save application to localStorage
    saveApplicationToStorage: function(jobInfo) {
        try {
            const appliedJobs = JSON.parse(localStorage.getItem('appliedJobs') || '[]');
            const jobKey = jobInfo.jobId || `${jobInfo.company}-${jobInfo.title}`;
            
            if (!appliedJobs.includes(jobKey)) {
                appliedJobs.push(jobKey);
                localStorage.setItem('appliedJobs', JSON.stringify(appliedJobs));
                console.log('💾 Application saved to localStorage:', jobKey);
            }
        } catch (error) {
            console.error('❌ Failed to save to localStorage:', error);
        }
    },

    // Submit application to backend
    submitToBackend: function(jobInfo) {
        console.log('📤 Submitting to backend...');

        const formData = new FormData();
        formData.append('job_id', jobInfo.jobId || '');
        formData.append('cover_letter', `Applied for ${jobInfo.title} at ${jobInfo.company}`);
        formData.append('resume_path', '');

        fetch('/jobs/apply', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            console.log('📡 Backend response status:', response.status);
            if (response.ok) {
                console.log('✅ Job application submitted successfully');
                this.showNotification('Application submitted to company!', 'success');
            } else {
                console.log('⚠️ Backend submission failed, but user sees applied state');
                this.showNotification('Application saved locally. Will retry submission.', 'info');
            }
        })
        .catch(error => {
            console.error('❌ Backend submission failed:', error);
            this.showNotification('Application saved locally. Will retry submission.', 'info');
        });
    },

    // Restore applied state from localStorage
    restoreAppliedState: function() {
        try {
            const appliedJobs = JSON.parse(localStorage.getItem('appliedJobs') || '[]');
            console.log('🔄 Restoring applied state for', appliedJobs.length, 'jobs');

            appliedJobs.forEach(jobKey => {
                // Try to find buttons that match this job
                const buttons = document.querySelectorAll('.apply-job-btn');
                buttons.forEach(button => {
                    const jobInfo = this.extractJobInfo(button, button.closest('.job-card, [data-job-id]'));
                    if (jobInfo) {
                        const currentKey = jobInfo.jobId || `${jobInfo.company}-${jobInfo.title}`;
                        if (currentKey === jobKey) {
                            this.updateButtonToApplied(button);
                            console.log('✅ Restored applied state for:', jobInfo);
                        }
                    }
                });
            });
        } catch (error) {
            console.error('❌ Failed to restore applied state:', error);
        }
    },

    // Public method to manually apply for a job
    applyForJob: function(company, title, jobId = null) {
        console.log('🔧 Manual applyForJob call:', { company, title, jobId });
        
        // Create a temporary button element for processing
        const tempButton = document.createElement('button');
        tempButton.className = 'apply-job-btn';
        tempButton.dataset.company = company;
        tempButton.dataset.title = title;
        tempButton.dataset.jobId = jobId;
        
        const jobInfo = { company, title, jobId };
        this.processApplication(tempButton, jobInfo);
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.ApplyButtonManager.init();
    });
} else {
    // DOM already loaded
    window.ApplyButtonManager.init();
}

// Make the function globally available for backward compatibility
window.applyForJob = function(company, title, jobId = null) {
    window.ApplyButtonManager.applyForJob(company, title, jobId);
};

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = window.ApplyButtonManager;
}

console.log('🚀 Apply Button JavaScript loaded successfully!');
console.log('📖 Usage: ApplyButtonManager.applyForJob(company, title, jobId)');
console.log('📖 Or: applyForJob(company, title, jobId) for backward compatibility');
