// Jobs Section - Enhanced JavaScript Functionality

class JobsManager {
    constructor() {
        this.currentJobs = [];
        this.filters = {
            query: '',
            location: '',
            jobType: ''
        };
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.initializeSearch();
        this.setupJobBookmarks();
    }
    
    bindEvents() {
        // Search form submission
        const searchForm = document.getElementById('searchForm');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => this.handleSearch(e));
        }
        
        // Real-time search
        const searchInputs = document.querySelectorAll('#searchQuery, #searchLocation, #searchJobType');
        searchInputs.forEach(input => {
            input.addEventListener('input', debounce(() => this.handleRealTimeSearch(), 300));
        });
        
        // Job card interactions
        this.setupJobCardInteractions();
    }
    
    async handleSearch(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const params = new URLSearchParams();
        const jobsContainer = document.getElementById('jobsContainer');
        
        for (let [key, value] of formData.entries()) {
            if (value.trim()) {
                params.append(key, value.trim());
                this.filters[key] = value.trim();
            }
        }
        
        await this.performSearch(params);
    }
    
    async handleRealTimeSearch() {
        const searchQuery = document.getElementById('searchQuery')?.value || '';
        const searchLocation = document.getElementById('searchLocation')?.value || '';
        const searchJobType = document.getElementById('searchJobType')?.value || '';
        
        this.filters = { query: searchQuery, location: searchLocation, jobType: searchJobType };
        
        if (searchQuery || searchLocation || searchJobType) {
            await this.performSearch(new URLSearchParams(this.filters));
        }
    }
    
    async performSearch(params) {
        const jobsContainer = document.getElementById('jobsContainer');
        if (!jobsContainer) return;
        
        // Show loading state
        jobsContainer.classList.add('loading');
        
        try {
            const response = await fetch(`/jobs/search?${params.toString()}`);
            const result = await response.json();
            
            if (response.ok) {
                this.displayJobs(result.jobs);
                this.updateJobsCount(result.jobs.length);
                this.updateURL(params);
            } else {
                console.error('Search error:', result.detail);
                this.showError('Search failed. Please try again.');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.showError('Network error. Please check your connection.');
        } finally {
            jobsContainer.classList.remove('loading');
        }
    }
    
    displayJobs(jobs) {
        const container = document.getElementById('jobsContainer');
        if (!container) return;
        
        if (jobs.length === 0) {
            container.innerHTML = this.getNoJobsHTML();
            return;
        }
        
        container.innerHTML = jobs.map(job => this.createJobCardHTML(job)).join('');
        
        // Re-attach event listeners
        this.setupJobCardInteractions();
    }
    
    createJobCardHTML(job) {
        const postedDate = new Date(job.posted_at).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
        
        const deadlineHTML = job.application_deadline ? `
            <div class="detail-item">
                <div class="detail-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <span class="detail-text">Deadline: ${new Date(job.application_deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
        ` : '';
        
        const descriptionHTML = job.description ? `
            <p class="job-description">${job.description.length > 200 ? job.description.substring(0, 200) + '...' : job.description}</p>
        ` : '';
        
        const salaryHTML = job.salary_range ? `
            <div class="detail-item">
                <div class="detail-icon">
                    <i class="fas fa-dollar-sign"></i>
                </div>
                <span class="detail-text">${job.salary_range}</span>
            </div>
        ` : '';
        
        return `
            <div class="job-card" data-job-id="${job.id}">
                <div class="job-header">
                    <div class="job-info">
                        <h3>${this.escapeHTML(job.title)}</h3>
                        <p class="job-company">${this.escapeHTML(job.company)}</p>
                        <div class="job-location">
                            <i class="fas fa-map-marker-alt"></i>
                            ${this.escapeHTML(job.location)}
                        </div>
                    </div>
                    <span class="job-badge">${job.job_type.charAt(0).toUpperCase() + job.job_type.slice(1)}</span>
                </div>
                
                <div class="job-details">
                    ${salaryHTML}
                    <div class="detail-item">
                        <div class="detail-icon">
                            <i class="fas fa-calendar"></i>
                        </div>
                        <span class="detail-text">Posted ${postedDate}</span>
                    </div>
                    ${deadlineHTML}
                </div>
                
                ${descriptionHTML}
                
                <div class="job-actions">
                    <a href="/jobs/${job.id}" class="action-btn btn-primary">
                        <i class="fas fa-eye"></i>
                        View Details
                    </a>
                    <a href="/jobs/${job.id}/apply" class="action-btn btn-secondary">
                        <i class="fas fa-paper-plane"></i>
                        Apply Now
                    </a>
                    <button class="action-btn btn-secondary bookmark-btn" onclick="jobsManager.toggleBookmark(${job.id})" data-job-id="${job.id}">
                        <i class="fas fa-bookmark"></i>
                        Save
                    </button>
                </div>
            </div>
        `;
    }
    
    getNoJobsHTML() {
        return `
            <div class="no-jobs">
                <div class="no-jobs-icon">🔍</div>
                <h3>No jobs found</h3>
                <p>Try adjusting your search criteria or browse all available positions.</p>
                <a href="/jobs" class="hero-btn primary">
                    <i class="fas fa-list"></i>
                    View All Jobs
                </a>
            </div>
        `;
    }
    
    updateJobsCount(count) {
        const countElement = document.querySelector('.jobs-count');
        if (countElement) {
            countElement.textContent = `${count} job${count !== 1 ? 's' : ''} found`;
        }
    }
    
    updateURL(params) {
        const url = new URL(window.location);
        url.search = params.toString();
        window.history.pushState({}, '', url);
    }
    
    setupJobCardInteractions() {
        const jobCards = document.querySelectorAll('.job-card');
        
        jobCards.forEach(card => {
            // Hover effects
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-4px)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
            });
        });
    }
    
    setupJobBookmarks() {
        // Load saved bookmarks from localStorage
        this.loadBookmarks();
        
        // Update bookmark buttons
        this.updateBookmarkButtons();
    }
    
    toggleBookmark(jobId) {
        const bookmarks = this.getBookmarks();
        const index = bookmarks.indexOf(jobId);
        
        if (index > -1) {
            bookmarks.splice(index, 1);
            this.showNotification('💾 Job removed from saved jobs', 'success');
        } else {
            bookmarks.push(jobId);
            this.showNotification('💾 Job saved to your favorites', 'success');
        }
        
        localStorage.setItem('jobBookmarks', JSON.stringify(bookmarks));
        this.updateBookmarkButtons();
    }
    
    getBookmarks() {
        const stored = localStorage.getItem('jobBookmarks');
        return stored ? JSON.parse(stored) : [];
    }
    
    loadBookmarks() {
        this.bookmarks = this.getBookmarks();
    }
    
    updateBookmarkButtons() {
        const bookmarkBtns = document.querySelectorAll('.bookmark-btn');
        const bookmarks = this.getBookmarks();
        
        bookmarkBtns.forEach(btn => {
            const jobId = parseInt(btn.dataset.jobId);
            const isBookmarked = bookmarks.includes(jobId);
            
            if (isBookmarked) {
                btn.innerHTML = '<i class="fas fa-bookmark"></i> Saved';
                btn.classList.add('bookmarked');
            } else {
                btn.innerHTML = '<i class="fas fa-bookmark"></i> Save';
                btn.classList.remove('bookmarked');
            }
        });
    }
    
    initializeSearch() {
        // Load search parameters from URL
        const urlParams = new URLSearchParams(window.location.search);
        const query = urlParams.get('query');
        const location = urlParams.get('location');
        const jobType = urlParams.get('job_type');
        
        if (query || location || jobType) {
            if (query) document.getElementById('searchQuery').value = query;
            if (location) document.getElementById('searchLocation').value = location;
            if (jobType) document.getElementById('searchJobType').value = jobType;
            
            this.filters = { query: query || '', location: location || '', jobType: jobType || '' };
        }
    }
    
    showError(message) {
        this.showNotification(message, 'error');
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 2rem;
            right: 2rem;
            background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            z-index: 1001;
            font-weight: 500;
            max-width: 300px;
            animation: slideIn 0.3s ease;
        `;
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }
    
    escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize jobs manager when DOM is loaded
let jobsManager;

document.addEventListener('DOMContentLoaded', function() {
    jobsManager = new JobsManager();
    
    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .bookmark-btn.bookmarked {
            background: #10b981 !important;
            color: white !important;
            border-color: #10b981 !important;
        }
        
        .bookmark-btn.bookmarked:hover {
            background: #059669 !important;
            border-color: #059669 !important;
        }
    `;
    document.head.appendChild(style);
});

// Export for global access
window.jobsManager = jobsManager;
