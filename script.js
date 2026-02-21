// ============================================
// COMPLETE JAVASCRIPT FOR AUTO-UPDATING GOVERNMENT JOBS PORTAL
// ============================================

// Data storage
let jobDatabase = {
    jobs: [],
    results: [],
    admitCards: [],
    answerKeys: [],
    notifications: []
};

// Track last update time
let lastUpdateTime = new Date();

// ============================================
// HELPER FUNCTIONS
// ============================================

// Format date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    try {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-IN', options);
    } catch (e) {
        return dateString;
    }
}

// Calculate days remaining
function daysRemaining(dateString) {
    if (!dateString) return null;
    try {
        const targetDate = new Date(dateString);
        const today = new Date();
        const diffTime = targetDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    } catch (e) {
        return null;
    }
}

// Show toast notification
function showToast(title, message) {
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = `
        <div class="toast-content">
            <strong>${title}</strong>
            <p>${message}</p>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Update all counts
function updateCounts() {
    document.getElementById('totalJobs').textContent = jobDatabase.jobs.length || 0;
    document.getElementById('totalResults').textContent = jobDatabase.results.length || 0;
    document.getElementById('totalAdmits').textContent = jobDatabase.admitCards.length || 0;
    
    document.getElementById('jobCount').textContent = jobDatabase.jobs.length || 0;
    document.getElementById('resultCount').textContent = jobDatabase.results.length || 0;
    document.getElementById('admitCount').textContent = jobDatabase.admitCards.length || 0;
    
    document.getElementById('categoryJobs').innerHTML = `${jobDatabase.jobs.length || 0} new vacancies`;
    document.getElementById('categoryResults').innerHTML = `${jobDatabase.results.length || 0} new results`;
    document.getElementById('categoryAdmits').innerHTML = `${jobDatabase.admitCards.length || 0} new admit cards`;
    document.getElementById('categoryKeys').innerHTML = `${jobDatabase.answerKeys.length || 0} new keys`;
    
    document.getElementById('totalUpdates').textContent = 
        (jobDatabase.jobs.length || 0) + (jobDatabase.results.length || 0) + 
        (jobDatabase.admitCards.length || 0) + (jobDatabase.answerKeys.length || 0);
    
    document.getElementById('notificationCount').textContent = jobDatabase.notifications.length || 0;
}

// Update last updated time
function updateLastUpdated() {
    const now = new Date();
    document.getElementById('updateTime').textContent = now.toLocaleTimeString();
    document.getElementById('lastUpdated').textContent = now.toLocaleString();
}

// ============================================
// DATA LOADING FUNCTIONS
// ============================================

// Load data from JSON files
async function loadData() {
    try {
        console.log('📥 Loading data from files...');
        
        // Try to load from individual files
        const jobsResponse = await fetch('data/jobs.json');
        if (jobsResponse.ok) {
            jobDatabase.jobs = await jobsResponse.json();
            console.log(`✅ Loaded ${jobDatabase.jobs.length} jobs`);
        }
        
        const resultsResponse = await fetch('data/results.json');
        if (resultsResponse.ok) {
            jobDatabase.results = await resultsResponse.json();
            console.log(`✅ Loaded ${jobDatabase.results.length} results`);
        }
        
        const admitResponse = await fetch('data/admit-cards.json');
        if (admitResponse.ok) {
            jobDatabase.admitCards = await admitResponse.json();
            console.log(`✅ Loaded ${jobDatabase.admitCards.length} admit cards`);
        }
        
        const notifResponse = await fetch('data/notifications.json');
        if (notifResponse.ok) {
            jobDatabase.notifications = await notifResponse.json();
            console.log(`✅ Loaded ${jobDatabase.notifications.length} notifications`);
        }
        
        const keysResponse = await fetch('data/answer-keys.json');
        if (keysResponse.ok) {
            jobDatabase.answerKeys = await keysResponse.json();
            console.log(`✅ Loaded ${jobDatabase.answerKeys.length} answer keys`);
        }
        
        // Fallback to main updates.json
        if (jobDatabase.jobs.length === 0 && jobDatabase.results.length === 0) {
            const mainResponse = await fetch('data/updates.json');
            if (mainResponse.ok) {
                const data = await mainResponse.json();
                jobDatabase = data;
                console.log('✅ Loaded data from main updates.json');
            }
        }
        
        updateCounts();
        updateLastUpdated();
        
        // Refresh the current page
        refreshCurrentPage();
        
    } catch (error) {
        console.error('❌ Error loading data:', error);
    }
}

// Refresh current page based on URL
function refreshCurrentPage() {
    const path = window.location.pathname;
    
    if (path.includes('jobs.html')) {
        loadJobs();
        setupJobFilters();
    } else if (path.includes('results.html')) {
        loadResults();
    } else if (path.includes('admit-cards.html')) {
        loadAdmitCards();
    } else if (path.includes('answer-keys.html')) {
        loadAnswerKeys();
    } else {
        loadUpdates();
        loadNotifications();
    }
}

// ============================================
// PAGE-SPECIFIC LOADING FUNCTIONS
// ============================================

// Load latest updates on homepage
function loadUpdates() {
    const container = document.getElementById('updatesContainer');
    if (!container) return;
    
    if (jobDatabase.jobs.length === 0 && jobDatabase.results.length === 0) {
        container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading updates...</div>';
        return;
    }
    
    // Get latest items from all categories
    const allItems = [
        ...jobDatabase.jobs.slice(0, 3).map(j => ({...j, type: 'job'})),
        ...jobDatabase.results.slice(0, 3).map(r => ({...r, type: 'result'})),
        ...jobDatabase.admitCards.slice(0, 3).map(a => ({...a, type: 'admit'})),
        ...jobDatabase.answerKeys.slice(0, 2).map(k => ({...k, type: 'key'}))
    ];
    
    // Sort by posted date (newest first)
    allItems.sort((a, b) => {
        const dateA = a.postedDate || a.resultDate || a.examDate || '2000-01-01';
        const dateB = b.postedDate || b.resultDate || b.examDate || '2000-01-01';
        return new Date(dateB) - new Date(dateA);
    });
    
    let html = '';
    allItems.slice(0, 6).forEach(item => {
        const typeClass = item.type;
        const deadlineDays = item.lastDate ? daysRemaining(item.lastDate) : null;
        
        html += `
            <div class="update-card ${typeClass}">
                ${item.isNew ? '<span class="new-badge">NEW</span>' : ''}
                <span class="update-type-badge ${typeClass}">${(item.type || 'job').toUpperCase()}</span>
                <h3 class="update-title">${item.title || 'Untitled'}</h3>
                <div class="update-meta">
                    <span><i class="fas fa-building"></i> ${item.organization || 'N/A'}</span>
                    <span><i class="fas fa-calendar-alt"></i> ${formatDate(item.postedDate || item.resultDate || item.examDate)}</span>
                </div>
                <p>${item.description || 'No description available'}</p>
                ${deadlineDays && deadlineDays > 0 ? 
                    `<div class="update-deadline"><i class="fas fa-clock"></i> ${deadlineDays} days left</div>` : 
                    deadlineDays && deadlineDays < 0 ? 
                    '<div class="update-deadline" style="background:#f8d7da;color:#721c24;">Closed</div>' : ''}
                <div class="update-actions">
                    ${item.applyLink ? `<a href="${item.applyLink}" target="_blank" class="btn btn-apply"><i class="fas fa-external-link-alt"></i> Apply</a>` : ''}
                    ${item.resultLink ? `<a href="${item.resultLink}" target="_blank" class="btn btn-view"><i class="fas fa-trophy"></i> View Result</a>` : ''}
                    ${item.admitLink ? `<a href="${item.admitLink}" target="_blank" class="btn btn-download"><i class="fas fa-download"></i> Admit Card</a>` : ''}
                    ${item.keyLink ? `<a href="${item.keyLink}" target="_blank" class="btn btn-view"><i class="fas fa-key"></i> Answer Key</a>` : ''}
                </div>
            </div>
        `;
    });
    
    if (allItems.length === 0) {
        html = '<div class="no-results"><i class="fas fa-info-circle"></i><h3>No updates available</h3></div>';
    }
    
    container.innerHTML = html;
}

// Load notifications
function loadNotifications() {
    const container = document.getElementById('notificationList');
    if (!container) return;
    
    if (jobDatabase.notifications.length === 0) {
        container.innerHTML = '<div class="text-center text-muted">No new notifications</div>';
        return;
    }
    
    let html = '';
    jobDatabase.notifications.slice(0, 5).forEach(notif => {
        const time = notif.timestamp ? new Date(notif.timestamp).toLocaleTimeString() : '';
        html += `
            <div class="notification-item" onclick="window.open('${notif.link || '#'}', '_blank')">
                <div class="d-flex justify-content-between">
                    <span><i class="fas fa-${notif.icon || 'bell'}"></i> ${notif.title || 'Update'}</span>
                    ${notif.isNew ? '<span class="new-badge">NEW</span>' : ''}
                </div>
                <small>${notif.description || ''}</small>
                <small class="text-muted d-block">${time}</small>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Load jobs page
function loadJobs() {
    const grid = document.getElementById('jobsGrid');
    if (!grid) return;
    
    if (jobDatabase.jobs.length === 0) {
        grid.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading jobs...</div>';
        return;
    }
    
    let html = '';
    jobDatabase.jobs.forEach(job => {
        const deadlineDays = job.lastDate ? daysRemaining(job.lastDate) : null;
        
        html += `
            <div class="item-card">
                ${job.isNew ? '<span class="new-badge">NEW</span>' : ''}
                <div class="item-header">
                    <h3 class="item-title">${job.title || 'Untitled'}</h3>
                </div>
                <div class="item-org">
                    <i class="fas fa-building"></i> ${job.organization || 'N/A'}
                    ${job.department ? `<span class="badge bg-secondary ms-2">${job.department}</span>` : ''}
                </div>
                <div class="item-date">
                    <i class="fas fa-calendar-plus"></i> Posted: ${formatDate(job.postedDate)}
                </div>
                <div class="item-details">
                    <p><i class="fas fa-map-marker-alt"></i> Location: ${job.state || 'All India'}</p>
                    <p><i class="fas fa-graduation-cap"></i> Qualification: ${job.qualification || 'As per notification'}</p>
                    <p><i class="fas fa-users"></i> Vacancies: ${job.vacancies || 'Various'}</p>
                    <p><i class="fas fa-hourglass-end"></i> Last Date: ${formatDate(job.lastDate)}</p>
                </div>
                <div class="update-actions">
                    <a href="${job.applyLink || '#'}" target="_blank" class="btn btn-apply">
                        <i class="fas fa-external-link-alt"></i> Apply Online
                    </a>
                </div>
            </div>
        `;
    });
    
    grid.innerHTML = html;
    document.getElementById('totalJobCount').textContent = jobDatabase.jobs.length;
}

// Load results page
function loadResults() {
    const grid = document.getElementById('resultsGrid');
    if (!grid) return;
    
    if (jobDatabase.results.length === 0) {
        grid.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading results...</div>';
        return;
    }
    
    let html = '';
    jobDatabase.results.forEach(result => {
        html += `
            <div class="item-card">
                ${result.isNew ? '<span class="new-badge">NEW</span>' : ''}
                <div class="item-header">
                    <h3 class="item-title">${result.title || 'Untitled'}</h3>
                </div>
                <div class="item-org">
                    <i class="fas fa-building"></i> ${result.organization || 'N/A'}
                </div>
                <div class="item-date">
                    <i class="fas fa-calendar-check"></i> Result Date: ${formatDate(result.resultDate)}
                </div>
                <p class="mt-2">${result.description || 'No description available'}</p>
                <div class="update-actions mt-3">
                    <a href="${result.resultLink || '#'}" target="_blank" class="btn btn-view">
                        <i class="fas fa-trophy"></i> Check Result
                    </a>
                </div>
            </div>
        `;
    });
    
    grid.innerHTML = html;
    document.getElementById('totalResultCount').textContent = jobDatabase.results.length;
}

// Load admit cards page
function loadAdmitCards() {
    const grid = document.getElementById('admitGrid');
    if (!grid) return;
    
    if (jobDatabase.admitCards.length === 0) {
        grid.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading admit cards...</div>';
        return;
    }
    
    let html = '';
    jobDatabase.admitCards.forEach(admit => {
        html += `
            <div class="item-card">
                ${admit.isNew ? '<span class="new-badge">NEW</span>' : ''}
                <div class="item-header">
                    <h3 class="item-title">${admit.title || 'Untitled'}</h3>
                </div>
                <div class="item-org">
                    <i class="fas fa-building"></i> ${admit.organization || 'N/A'}
                </div>
                <div class="item-date">
                    <i class="fas fa-calendar-alt"></i> Exam Date: ${formatDate(admit.examDate)}
                </div>
                <p class="mt-2">${admit.description || 'No description available'}</p>
                <div class="update-actions mt-3">
                    <a href="${admit.admitLink || '#'}" target="_blank" class="btn btn-download">
                        <i class="fas fa-download"></i> Download Admit Card
                    </a>
                </div>
            </div>
        `;
    });
    
    grid.innerHTML = html;
    document.getElementById('totalAdmitCount').textContent = jobDatabase.admitCards.length;
}

// Load answer keys page
function loadAnswerKeys() {
    const grid = document.getElementById('keyGrid');
    if (!grid) return;
    
    if (jobDatabase.answerKeys.length === 0) {
        grid.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading answer keys...</div>';
        return;
    }
    
    let html = '';
    jobDatabase.answerKeys.forEach(key => {
        html += `
            <div class="item-card">
                ${key.isNew ? '<span class="new-badge">NEW</span>' : ''}
                <div class="item-header">
                    <h3 class="item-title">${key.title || 'Untitled'}</h3>
                </div>
                <div class="item-org">
                    <i class="fas fa-building"></i> ${key.organization || 'N/A'}
                </div>
                <p class="mt-2">${key.description || 'No description available'}</p>
                <div class="update-actions mt-3">
                    <a href="${key.keyLink || '#'}" target="_blank" class="btn btn-view">
                        <i class="fas fa-key"></i> Download Answer Key
                    </a>
                </div>
            </div>
        `;
    });
    
    grid.innerHTML = html;
    document.getElementById('totalKeyCount').textContent = jobDatabase.answerKeys.length;
}

// ============================================
// FILTER AND SEARCH FUNCTIONS
// ============================================

// Setup job filters
function setupJobFilters() {
    const deptFilter = document.getElementById('deptFilter');
    const stateFilter = document.getElementById('stateFilter');
    const sortFilter = document.getElementById('sortFilter');
    const jobSearch = document.getElementById('jobSearch');
    
    if (deptFilter) deptFilter.addEventListener('change', filterJobs);
    if (stateFilter) stateFilter.addEventListener('change', filterJobs);
    if (sortFilter) sortFilter.addEventListener('change', filterJobs);
    if (jobSearch) jobSearch.addEventListener('keyup', filterJobs);
}

// Filter jobs on jobs page
function filterJobs() {
    const dept = document.getElementById('deptFilter')?.value || 'all';
    const state = document.getElementById('stateFilter')?.value || 'all';
    const sort = document.getElementById('sortFilter')?.value || 'latest';
    const search = document.getElementById('jobSearch')?.value.toLowerCase() || '';
    
    let filtered = [...jobDatabase.jobs];
    
    // Filter by department
    if (dept !== 'all') {
        filtered = filtered.filter(job => job.department === dept);
    }
    
    // Filter by state
    if (state !== 'all') {
        filtered = filtered.filter(job => job.state === state || job.state === 'All India');
    }
    
    // Filter by search
    if (search) {
        filtered = filtered.filter(job => 
            (job.title || '').toLowerCase().includes(search) ||
            (job.organization || '').toLowerCase().includes(search) ||
            (job.description || '').toLowerCase().includes(search)
        );
    }
    
    // Sort
    if (sort === 'latest') {
        filtered.sort((a, b) => new Date(b.postedDate || 0) - new Date(a.postedDate || 0));
    } else if (sort === 'deadline') {
        filtered.sort((a, b) => new Date(a.lastDate || 0) - new Date(b.lastDate || 0));
    } else if (sort === 'popular') {
        filtered.sort((a, b) => (b.views || 0) - (a.views || 0));
    }
    
    // Display filtered jobs
    const grid = document.getElementById('jobsGrid');
    if (!grid) return;
    
    let html = '';
    filtered.forEach(job => {
        html += `
            <div class="item-card">
                ${job.isNew ? '<span class="new-badge">NEW</span>' : ''}
                <div class="item-header">
                    <h3 class="item-title">${job.title || 'Untitled'}</h3>
                </div>
                <div class="item-org">
                    <i class="fas fa-building"></i> ${job.organization || 'N/A'}
                </div>
                <div class="item-date">
                    <i class="fas fa-calendar-plus"></i> Posted: ${formatDate(job.postedDate)}
                </div>
                <div class="item-details">
                    <p><i class="fas fa-map-marker-alt"></i> ${job.state || 'All India'}</p>
                    <p><i class="fas fa-hourglass-end"></i> Last Date: ${formatDate(job.lastDate)}</p>
                </div>
                <div class="update-actions">
                    <a href="${job.applyLink || '#'}" target="_blank" class="btn btn-apply">Apply</a>
                </div>
            </div>
        `;
    });
    
    if (filtered.length === 0) {
        grid.innerHTML = '<div class="no-results"><i class="fas fa-search"></i><h3>No jobs found</h3></div>';
    } else {
        grid.innerHTML = html;
    }
    
    document.getElementById('totalJobCount').textContent = filtered.length;
}

// Search function from homepage
function searchJobs() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    if (!query) {
        alert('Please enter a search term');
        return;
    }
    
    // Store search query in session storage
    sessionStorage.setItem('searchQuery', query);
    window.location.href = 'jobs.html';
}

// Handle filter buttons on homepage
function setupFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            // Filter logic here - could redirect to jobs page with filter
            if (filter !== 'all') {
                window.location.href = `jobs.html?filter=${filter}`;
            } else {
                window.location.href = 'jobs.html';
            }
        });
    });
}

// ============================================
// AUTO-UPDATE FUNCTION
// ============================================

async function autoUpdate() {
    console.log('🔄 Auto-update checking for new data...');
    
    try {
        // Add cache-busting parameter
        const timestamp = new Date().getTime();
        
        // Try to fetch fresh data with cache busting
        const response = await fetch(`data/updates.json?t=${timestamp}`);
        if (response.ok) {
            const freshData = await response.json();
            
            // Check if there are new items
            const oldJobCount = jobDatabase.jobs.length;
            const newJobCount = freshData.jobs?.length || 0;
            
            if (newJobCount > oldJobCount) {
                showToast('📢 New Jobs Available', `${newJobCount - oldJobCount} new job notifications added!`);
            }
            
            // Update the database
            jobDatabase = freshData;
            
            // Reload the current page
            refreshCurrentPage();
            updateCounts();
            updateLastUpdated();
            
            console.log('✅ Auto-update completed');
        } else {
            // If updates.json fails, try individual files
            await loadData();
        }
    } catch (error) {
        console.error('❌ Auto-update failed:', error);
    }
    
    // Schedule next update
    setTimeout(autoUpdate, 300000); // Check every 5 minutes
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initializing Government Jobs Portal...');
    
    // Load data
    await loadData();
    
    // Check for search query in URL
    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get('search');
    if (searchParam && document.getElementById('jobSearch')) {
        document.getElementById('jobSearch').value = searchParam;
        filterJobs();
    }
    
    // Check for filter in URL
    const filterParam = urlParams.get('filter');
    if (filterParam) {
        const filterBtn = document.querySelector(`.filter-btn[data-filter="${filterParam}"]`);
        if (filterBtn) filterBtn.click();
    }
    
    // Check for stored search query
    const searchQuery = sessionStorage.getItem('searchQuery');
    if (searchQuery && window.location.pathname.includes('jobs.html')) {
        document.getElementById('jobSearch').value = searchQuery;
        sessionStorage.removeItem('searchQuery');
        filterJobs();
    }
    
    // Setup filter buttons on homepage
    setupFilterButtons();
    
    // Start auto-update
    setTimeout(autoUpdate, 300000); // First update in 5 minutes
    
    // Update time every second
    setInterval(updateLastUpdated, 1000);
});