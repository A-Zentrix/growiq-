/**
 * HR Dashboard JavaScript
 * Handles all interactive functionality for the HR management dashboard
 */

// Global variables
let currentPage = 1;
let currentFilters = {};
let selectedApplications = new Set();
let applicationsData = [];
let candidatesData = [];

// Initialize HR Dashboard
function initializeHRDashboard() {
    console.log('Initializing HR Dashboard...');
    
    // Load initial data
    loadApplications();
    initializeChart();
    
    // Set up event listeners
    setupEventListeners();
    
    // Show default section
    showHRSection('overview');
}

// Section Management
function showHRSection(sectionName) {
    console.log(`Switching to section: ${sectionName}`);
    
    // Hide all sections
    document.querySelectorAll('.hr-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    const sectionElement = document.getElementById(`${sectionName}-section`);
    if (sectionElement) {
        sectionElement.classList.add('active');
    }
    
    // Add active class to corresponding nav link
    const navLink = document.querySelector(`[onclick="showHRSection('${sectionName}')"]`);
    if (navLink) {
        navLink.classList.add('active');
    }
    
    // Load section-specific data
    switch (sectionName) {
        case 'applications':
            loadApplications();
            break;
        case 'candidates':
            loadCandidates();
            break;
        case 'jobs':
            // Jobs are loaded server-side
            break;
        case 'overview':
            // Overview is loaded server-side
            break;
    }
}

// Applications Management
async function loadApplications(page = 1) {
    try {
        console.log(`Loading applications page ${page}...`);
        
        const params = new URLSearchParams({
            limit: 20,
            offset: (page - 1) * 20,
            ...currentFilters
        });
        
        const response = await fetch(`/hr/applications?${params}`);
        const data = await response.json();
        
        if (data.status === 'success') {
            applicationsData = data.applications;
            currentPage = page;
            renderApplicationsTable(data);
            updatePagination(data);
        } else {
            throw new Error('Failed to load applications');
        }
    } catch (error) {
        console.error('Error loading applications:', error);
        showAlert('Error loading applications. Please try again.', 'error');
    }
}

function renderApplicationsTable(data) {
    const tbody = document.getElementById('applications-tbody');
    if (!tbody) return;
    
    if (data.applications.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px;">
                    <div class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <p>No applications found</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.applications.map(app => `
        <tr>
            <td>
                <input type="checkbox" value="${app.id}" onchange="toggleApplicationSelection(${app.id})">
            </td>
            <td>
                <div class="applicant-info">
                    <img src="${app.applicant.profile_image}" alt="Profile" class="applicant-avatar">
                    <div class="applicant-details">
                        <h4>${app.applicant.name}</h4>
                        <p>${app.applicant.title || 'No title'}</p>
                        <span class="application-time">${app.applicant.email}</span>
                    </div>
                </div>
            </td>
            <td>
                <strong>${app.job.title}</strong><br>
                <small>${app.job.company}</small>
            </td>
            <td>${formatDate(app.applied_at)}</td>
            <td>
                <span class="status-badge ${app.status}">${capitalizeFirst(app.status)}</span>
            </td>
            <td>
                ${app.hr_rating ? `
                    <div class="rating">
                        ${'★'.repeat(app.hr_rating)}${'☆'.repeat(5 - app.hr_rating)}
                    </div>
                ` : '<span class="text-muted">Not rated</span>'}
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="viewApplication(${app.id})">
                        <i class="fas fa-eye"></i>
                        View
                    </button>
                    <button class="btn btn-sm btn-outline" onclick="updateApplicationStatus(${app.id})">
                        <i class="fas fa-edit"></i>
                        Update
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updatePagination(data) {
    const totalPages = Math.ceil(data.total_count / 20);
    
    // Update pagination info
    const paginationInfo = document.getElementById('pagination-info');
    if (paginationInfo) {
        const start = data.offset + 1;
        const end = Math.min(data.offset + data.applications.length, data.total_count);
        paginationInfo.textContent = `Showing ${start}-${end} of ${data.total_count} applications`;
    }
    
    // Update page info
    const pageInfo = document.getElementById('page-info');
    if (pageInfo) {
        pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    }
    
    // Update navigation buttons
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    if (prevBtn) {
        prevBtn.disabled = currentPage <= 1;
    }
    
    if (nextBtn) {
        nextBtn.disabled = currentPage >= totalPages;
    }
}

// Application Detail Modal
async function viewApplication(applicationId) {
    try {
        console.log(`Viewing application ${applicationId}`);
        
        const response = await fetch(`/hr/applications/${applicationId}`);
        const data = await response.json();
        
        if (data.status === 'success') {
            renderApplicationModal(data);
            showModal('application-modal');
        } else {
            throw new Error('Failed to load application details');
        }
    } catch (error) {
        console.error('Error loading application details:', error);
        showAlert('Error loading application details. Please try again.', 'error');
    }
}

function renderApplicationModal(data) {
    const modalBody = document.getElementById('application-modal-body');
    if (!modalBody) return;
    
    const app = data.application;
    const applicant = data.applicant;
    const job = data.job;
    
    modalBody.innerHTML = `
        <div class="application-detail">
            <!-- Applicant Profile -->
            <div class="profile-section">
                <div class="profile-header">
                    <img src="${applicant.profile_image}" alt="Profile" class="profile-large">
                    <div class="profile-info">
                        <h2>${applicant.full_name}</h2>
                        <p class="title">${applicant.title || 'No title specified'}</p>
                        <p class="company">${applicant.company || 'No company specified'}</p>
                        <p class="location"><i class="fas fa-map-marker-alt"></i> ${applicant.location || 'Location not specified'}</p>
                    </div>
                </div>
                
                <div class="profile-details">
                    <div class="detail-row">
                        <strong>Email:</strong> 
                        <a href="mailto:${applicant.email}">${applicant.email}</a>
                    </div>
                    ${applicant.phone ? `
                        <div class="detail-row">
                            <strong>Phone:</strong> 
                            <a href="tel:${applicant.phone}">${applicant.phone}</a>
                        </div>
                    ` : ''}
                    ${applicant.experience_years ? `
                        <div class="detail-row">
                            <strong>Experience:</strong> ${applicant.experience_years} years
                        </div>
                    ` : ''}
                    ${applicant.website ? `
                        <div class="detail-row">
                            <strong>Website:</strong> 
                            <a href="${applicant.website}" target="_blank">${applicant.website}</a>
                        </div>
                    ` : ''}
                    ${applicant.linkedin_url ? `
                        <div class="detail-row">
                            <strong>LinkedIn:</strong> 
                            <a href="${applicant.linkedin_url}" target="_blank">View Profile</a>
                        </div>
                    ` : ''}
                </div>
                
                ${applicant.bio ? `
                    <div class="bio-section">
                        <h4>About</h4>
                        <p>${applicant.bio}</p>
                    </div>
                ` : ''}
                
                ${applicant.skills ? `
                    <div class="skills-section">
                        <h4>Skills</h4>
                        <div class="skills-list">
                            ${JSON.parse(applicant.skills || '[]').map(skill => 
                                `<span class="skills-tag">${skill}</span>`
                            ).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
            
            <!-- Application Details -->
            <div class="application-section">
                <h3>Application Details</h3>
                
                <div class="detail-row">
                    <strong>Position:</strong> ${job.title}
                </div>
                <div class="detail-row">
                    <strong>Company:</strong> ${job.company}
                </div>
                <div class="detail-row">
                    <strong>Applied Date:</strong> ${formatDate(app.applied_at)}
                </div>
                <div class="detail-row">
                    <strong>Current Status:</strong> 
                    <span class="status-badge ${app.status}">${capitalizeFirst(app.status)}</span>
                </div>
                
                ${app.cover_letter ? `
                    <div class="cover-letter-section">
                        <h4>Cover Letter</h4>
                        <div class="cover-letter-content">
                            ${app.cover_letter.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                ` : ''}
                
                ${app.resume_path ? `
                    <div class="resume-section">
                        <h4>Resume</h4>
                        <a href="${app.resume_path}" target="_blank" class="btn btn-outline">
                            <i class="fas fa-download"></i>
                            Download Resume
                        </a>
                    </div>
                ` : ''}
                
                ${app.hr_rating ? `
                    <div class="rating-section">
                        <h4>HR Rating</h4>
                        <div class="rating-display">
                            ${'★'.repeat(app.hr_rating)}${'☆'.repeat(5 - app.hr_rating)}
                            <span class="rating-text">${app.hr_rating}/5</span>
                        </div>
                    </div>
                ` : ''}
                
                ${app.notes ? `
                    <div class="notes-section">
                        <h4>HR Notes</h4>
                        <div class="notes-content">
                            ${app.notes.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                ` : ''}
            </div>
            
            <!-- Quick Actions -->
            <div class="modal-actions">
                <button class="btn btn-primary" onclick="updateApplicationStatus(${app.id})">
                    <i class="fas fa-edit"></i>
                    Update Status
                </button>
                <button class="btn btn-outline" onclick="scheduleInterview(${app.id})">
                    <i class="fas fa-calendar-plus"></i>
                    Schedule Interview
                </button>
                <button class="btn btn-outline" onclick="downloadApplicationPDF(${app.id})">
                    <i class="fas fa-file-pdf"></i>
                    Export PDF
                </button>
            </div>
        </div>
    `;
}

// Application Status Update
async function updateApplicationStatus(applicationId, newStatus = null, notes = null) {
    if (!newStatus) {
        // Show status update modal
        showStatusUpdateModal(applicationId);
        return;
    }
    
    try {
        const response = await fetch(`/hr/applications/${applicationId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                status: newStatus,
                notes: notes || ''
            })
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
            showAlert('Application status updated successfully!', 'success');
            loadApplications(currentPage); // Reload current page
            closeAllModals();
        } else {
            throw new Error(data.detail || 'Failed to update status');
        }
    } catch (error) {
        console.error('Error updating application status:', error);
        showAlert('Error updating application status. Please try again.', 'error');
    }
}

function showStatusUpdateModal(applicationId) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Update Application Status</h3>
                <button class="modal-close" onclick="closeModal(this)">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form onsubmit="submitStatusUpdate(event, ${applicationId})">
                    <div class="form-group">
                        <label for="status-update">New Status:</label>
                        <select id="status-update" required>
                            <option value="">Select Status</option>
                            <option value="pending">Pending</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="interview">Interview</option>
                            <option value="rejected">Rejected</option>
                            <option value="hired">Hired</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="hr-rating">HR Rating (1-5):</label>
                        <select id="hr-rating">
                            <option value="">No rating</option>
                            <option value="1">1 - Poor</option>
                            <option value="2">2 - Fair</option>
                            <option value="3">3 - Good</option>
                            <option value="4">4 - Very Good</option>
                            <option value="5">5 - Excellent</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="update-notes">Notes:</label>
                        <textarea id="update-notes" rows="4" placeholder="Add your notes about this application..."></textarea>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-outline" onclick="closeModal(this)">Cancel</button>
                        <button type="submit" class="btn btn-primary">Update Status</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function submitStatusUpdate(event, applicationId) {
    event.preventDefault();
    
    const status = document.getElementById('status-update').value;
    const rating = document.getElementById('hr-rating').value;
    const notes = document.getElementById('update-notes').value;
    
    if (!status) {
        showAlert('Please select a status', 'error');
        return;
    }
    
    const updateData = {
        status: status,
        notes: notes
    };
    
    if (rating) {
        updateData.hr_rating = parseInt(rating);
    }
    
    fetch(`/hr/applications/${applicationId}/status`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            showAlert('Application status updated successfully!', 'success');
            loadApplications(currentPage);
            closeAllModals();
        } else {
            throw new Error(data.detail || 'Failed to update status');
        }
    })
    .catch(error => {
        console.error('Error updating application status:', error);
        showAlert('Error updating application status. Please try again.', 'error');
    });
}

// Bulk Actions
function toggleSelectAll() {
    const selectAll = document.getElementById('select-all');
    const checkboxes = document.querySelectorAll('tbody input[type="checkbox"]');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
        if (selectAll.checked) {
            selectedApplications.add(parseInt(checkbox.value));
        } else {
            selectedApplications.delete(parseInt(checkbox.value));
        }
    });
    
    updateBulkActionsVisibility();
}

function toggleApplicationSelection(applicationId) {
    if (selectedApplications.has(applicationId)) {
        selectedApplications.delete(applicationId);
    } else {
        selectedApplications.add(applicationId);
    }
    
    updateBulkActionsVisibility();
}

function updateBulkActionsVisibility() {
    const bulkActions = document.querySelector('.bulk-actions');
    if (bulkActions) {
        bulkActions.style.display = selectedApplications.size > 0 ? 'flex' : 'none';
    }
}

function clearSelection() {
    selectedApplications.clear();
    document.querySelectorAll('tbody input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    document.getElementById('select-all').checked = false;
    updateBulkActionsVisibility();
}

function bulkUpdateStatus() {
    if (selectedApplications.size === 0) {
        showAlert('Please select applications to update', 'error');
        return;
    }
    
    showModal('bulk-action-modal');
}

// Candidates Management
async function loadCandidates(filters = {}) {
    try {
        console.log('Loading candidates...');
        
        const params = new URLSearchParams({
            limit: 50,
            offset: 0,
            ...filters
        });
        
        const response = await fetch(`/hr/candidates?${params}`);
        const data = await response.json();
        
        if (data.status === 'success') {
            candidatesData = data.candidates;
            renderCandidatesGrid(data.candidates);
        } else {
            throw new Error('Failed to load candidates');
        }
    } catch (error) {
        console.error('Error loading candidates:', error);
        showAlert('Error loading candidates. Please try again.', 'error');
    }
}

function renderCandidatesGrid(candidates) {
    const grid = document.getElementById('candidates-grid');
    if (!grid) return;
    
    if (candidates.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>No candidates found</h3>
                <p>Try adjusting your search criteria</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = candidates.map(candidate => `
        <div class="candidate-card">
            <div class="candidate-header">
                <img src="${candidate.profile_image}" alt="Profile" class="candidate-avatar">
                <div class="candidate-info">
                    <h3>${candidate.name}</h3>
                    <p>${candidate.title || 'No title'}</p>
                </div>
            </div>
            
            <div class="candidate-details">
                ${candidate.company ? `
                    <div class="candidate-detail">
                        <i class="fas fa-building"></i>
                        ${candidate.company}
                    </div>
                ` : ''}
                ${candidate.location ? `
                    <div class="candidate-detail">
                        <i class="fas fa-map-marker-alt"></i>
                        ${candidate.location}
                    </div>
                ` : ''}
                ${candidate.experience_years ? `
                    <div class="candidate-detail">
                        <i class="fas fa-clock"></i>
                        ${candidate.experience_years} years experience
                    </div>
                ` : ''}
                <div class="candidate-detail">
                    <i class="fas fa-file-alt"></i>
                    ${candidate.applications_count} application(s)
                </div>
            </div>
            
            ${candidate.skills ? `
                <div class="candidate-skills">
                    ${JSON.parse(candidate.skills || '[]').slice(0, 5).map(skill => 
                        `<span class="skills-tag">${skill}</span>`
                    ).join('')}
                </div>
            ` : ''}
            
            <div class="candidate-actions">
                <button class="btn btn-sm btn-primary" onclick="viewCandidateProfile(${candidate.id})">
                    <i class="fas fa-user"></i>
                    View Profile
                </button>
                <button class="btn btn-sm btn-outline" onclick="viewCandidateApplications(${candidate.id})">
                    <i class="fas fa-file-alt"></i>
                    Applications
                </button>
            </div>
        </div>
    `).join('');
}

// Search and Filter Functions
function filterApplications() {
    const statusFilter = document.getElementById('status-filter').value;
    const jobFilter = document.getElementById('job-filter').value;
    
    currentFilters = {};
    
    if (statusFilter) {
        currentFilters.status = statusFilter;
    }
    
    if (jobFilter) {
        currentFilters.job_id = jobFilter;
    }
    
    loadApplications(1); // Reset to page 1 when filtering
}

function searchCandidates() {
    const searchTerm = document.getElementById('candidate-search').value;
    
    const filters = {};
    if (searchTerm) {
        filters.search = searchTerm;
    }
    
    loadCandidates(filters);
}

function handleCandidateSearch(event) {
    if (event.key === 'Enter') {
        searchCandidates();
    }
}

function applyAdvancedFilters() {
    const skills = document.getElementById('skills-filter').value;
    const experience = document.getElementById('experience-filter').value;
    const location = document.getElementById('location-filter').value;
    
    const filters = {};
    
    if (skills) {
        filters.skills = skills;
    }
    
    if (experience) {
        filters.experience_min = experience;
    }
    
    if (location) {
        filters.location = location;
    }
    
    loadCandidates(filters);
}

// Chart Initialization
function initializeChart() {
    const ctx = document.getElementById('applicationsChart');
    if (!ctx) return;
    
    // Sample data - in a real app, this would come from the backend
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Applications Received',
                data: [12, 19, 3, 5, 2, 3],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Modal Management
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(element) {
    const modal = element.closest('.modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function closeApplicationModal() {
    const modal = document.getElementById('application-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function closeBulkActionModal() {
    const modal = document.getElementById('bulk-action-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    
    // Remove dynamically created modals
    document.querySelectorAll('.modal:not([id])').forEach(modal => {
        modal.remove();
    });
}

// Event Listeners
function setupEventListeners() {
    // Close modals when clicking outside
    document.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
    
    // Handle escape key
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeAllModals();
        }
    });
    
    // Bulk action form submission
    const bulkActionForm = document.getElementById('bulk-action-form');
    if (bulkActionForm) {
        bulkActionForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            const status = document.getElementById('bulk-status').value;
            const notes = document.getElementById('bulk-notes').value;
            
            if (!status) {
                showAlert('Please select a status', 'error');
                return;
            }
            
            try {
                const response = await fetch('/hr/applications/bulk-action', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        application_ids: Array.from(selectedApplications),
                        action: 'update_status',
                        status: status,
                        notes: notes
                    })
                });
                
                const data = await response.json();
                
                if (data.status === 'success') {
                    showAlert(`${data.updated_count} applications updated successfully!`, 'success');
                    loadApplications(currentPage);
                    clearSelection();
                    closeBulkActionModal();
                } else {
                    throw new Error(data.detail || 'Failed to update applications');
                }
            } catch (error) {
                console.error('Error performing bulk action:', error);
                showAlert('Error updating applications. Please try again.', 'error');
            }
        });
    }
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function showAlert(message, type = 'info') {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <div class="alert-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="alert-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add alert styles if not already added
    if (!document.querySelector('#alert-styles')) {
        const style = document.createElement('style');
        style.id = 'alert-styles';
        style.textContent = `
            .alert {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 16px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                z-index: 10000;
                max-width: 400px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                animation: slideIn 0.3s ease-out;
            }
            
            .alert-success {
                background: #d1fae5;
                border-left: 4px solid #10b981;
                color: #065f46;
            }
            
            .alert-error {
                background: #fee2e2;
                border-left: 4px solid #ef4444;
                color: #dc2626;
            }
            
            .alert-info {
                background: #dbeafe;
                border-left: 4px solid #3b82f6;
                color: #1e40af;
            }
            
            .alert-content {
                display: flex;
                align-items: center;
                gap: 8px;
            }
            
            .alert-close {
                background: none;
                border: none;
                cursor: pointer;
                padding: 4px;
                opacity: 0.7;
            }
            
            .alert-close:hover {
                opacity: 1;
            }
            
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
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(alert);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (alert.parentElement) {
            alert.remove();
        }
    }, 5000);
}

// Additional Functions (Placeholder implementations)
function viewJobApplications(jobId) {
    showHRSection('applications');
    
    // Set job filter
    const jobFilter = document.getElementById('job-filter');
    if (jobFilter) {
        jobFilter.value = jobId;
        filterApplications();
    }
}

function editJob(jobId) {
    window.location.href = `/jobs/edit/${jobId}`;
}

function scheduleInterview(applicationId) {
    showAlert('Interview scheduling feature coming soon!', 'info');
}

function downloadApplicationPDF(applicationId) {
    showAlert('PDF export feature coming soon!', 'info');
}

function exportApplications() {
    showAlert('Export functionality coming soon!', 'info');
}

function viewCandidateProfile(candidateId) {
    window.open(`/profile/${candidateId}`, '_blank');
}

function viewCandidateApplications(candidateId) {
    showAlert('Candidate application history coming soon!', 'info');
}

// Global exposure for HTML onclick handlers
window.showHRSection = showHRSection;
window.loadApplications = loadApplications;
window.viewApplication = viewApplication;
window.updateApplicationStatus = updateApplicationStatus;
window.toggleSelectAll = toggleSelectAll;
window.toggleApplicationSelection = toggleApplicationSelection;
window.clearSelection = clearSelection;
window.bulkUpdateStatus = bulkUpdateStatus;
window.filterApplications = filterApplications;
window.searchCandidates = searchCandidates;
window.handleCandidateSearch = handleCandidateSearch;
window.applyAdvancedFilters = applyAdvancedFilters;
window.closeApplicationModal = closeApplicationModal;
window.closeBulkActionModal = closeBulkActionModal;
window.viewJobApplications = viewJobApplications;
window.editJob = editJob;
window.scheduleInterview = scheduleInterview;
window.downloadApplicationPDF = downloadApplicationPDF;
window.exportApplications = exportApplications;
window.viewCandidateProfile = viewCandidateProfile;
window.viewCandidateApplications = viewCandidateApplications;
window.submitStatusUpdate = submitStatusUpdate;
window.closeModal = closeModal;
