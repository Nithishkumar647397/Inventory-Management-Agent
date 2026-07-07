// Global App Helper Script for AI Inventory Agent

// Theme management
function initTheme() {
    const currentTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);
}

function toggleTheme() {
    const activeTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = activeTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const icon = document.getElementById('theme-icon');
    if (!icon) return;
    if (theme === 'light') {
        icon.className = 'bi bi-moon-stars-fill';
    } else {
        icon.className = 'bi bi-sun-fill';
    }
}

// Session Validation
async function checkSession() {
    const currentPath = window.location.pathname;
    const isLoginPage = currentPath.endsWith('login.html') || currentPath === '/' || currentPath === '';

    try {
        const response = await fetch('/api/session-check', { method: 'GET' });
        
        if (response.ok) {
            const data = await response.json();
            // If logged in and on login page, redirect to dashboard
            if (isLoginPage) {
                window.location.href = 'dashboard.html';
            }
            // Display username in header
            const userDisplay = document.getElementById('username-display');
            if (userDisplay) {
                userDisplay.textContent = data.username || 'Admin';
            }
        } else {
            // Not logged in. Redirect to login page if not already there
            if (!isLoginPage) {
                window.location.href = 'login.html';
            }
        }
    } catch (error) {
        console.error('Session check failed:', error);
        if (!isLoginPage) {
            window.location.href = 'login.html';
        }
    }
}

// Perform Logout
async function logout() {
    try {
        const response = await fetch('/api/logout', { method: 'POST' });
        if (response.ok) {
            showToast('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1000);
        } else {
            showToast('Logout failed', 'danger');
        }
    } catch (error) {
        console.error('Logout error:', error);
        showToast('Connection error during logout', 'danger');
    }
}

// Toast Notifications Helper
function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `custom-toast glass-panel ${type}`;
    
    let iconClass = 'bi-check-circle-fill';
    if (type === 'danger') iconClass = 'bi-x-circle-fill';
    if (type === 'warning') iconClass = 'bi-exclamation-triangle-fill';

    toast.innerHTML = `
        <span class="toast-icon"><i class="bi ${iconClass}"></i></span>
        <div class="toast-body">${message}</div>
    `;

    container.appendChild(toast);
    
    // Trigger animation frame
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // Remove toast
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

// Helper: Format Currency
function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(value);
}

// Initialize listeners on load
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    
    // Skip session validation only for login pages to avoid redirects loop
    checkSession();

    // Bind theme switchers
    const toggleBtn = document.getElementById('theme-toggle-btn');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleTheme();
        });
    }

    // Bind logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Mark current sidebar item as active
    const currentPath = window.location.pathname;
    const sidebarLinks = document.querySelectorAll('#sidebar-wrapper .list-group-item');
    sidebarLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && currentPath.endsWith(href)) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
});
