document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. GLOBAL AUTH CHECK ---
    const userSession = localStorage.getItem('user_session');
    if (!userSession) {
        window.location.href = 'login.html'; // Redirect if not logged in
        return;
    }

    const user = JSON.parse(userSession);
    const name = user.name || "User";
    
    // Update Greeting & Sidebar Name
    const greetingEl = document.getElementById('user-greeting');
    if(greetingEl) greetingEl.innerText = `Welcome back, ${name.split(' ')[0]}`;
    
    const navNameEl = document.getElementById('nav-user-name');
    if(navNameEl) navNameEl.innerText = name;

    // Update Avatar
    const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const avatarEl = document.getElementById('nav-avatar');
    if(avatarEl) avatarEl.innerText = initials || 'US';

    // --- 2. DARK MODE TOGGLE ---
    const body = document.body;
    const themeBtn = document.getElementById('dash-theme-toggle');
    
    if (localStorage.getItem('theme') === 'dark') body.setAttribute('data-theme', 'dark');

    if(themeBtn) {
        themeBtn.addEventListener('click', () => {
            if (body.getAttribute('data-theme') === 'dark') {
                body.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
            } else {
                body.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
            }
            if(window.updateChartTheme) window.updateChartTheme(); 
        });
    }

    // --- 3. REAL-TIME SCANNER (SOCKET.IO) ---
    const socket = io(); 

    const scanBtn = document.getElementById('scan-btn');
    const urlInput = document.getElementById('scan-url');
    const progressContainer = document.getElementById('scan-progress-container');
    const progressBar = document.getElementById('scan-bar');
    const statusText = document.getElementById('scan-status');
    const percentText = document.getElementById('scan-percent');
    // Safe selectors in case elements are missing
    const spinner = scanBtn ? scanBtn.querySelector('.spinner') : null;
    const btnText = scanBtn ? scanBtn.querySelector('span') : null;

    if(scanBtn && urlInput) {
        scanBtn.addEventListener('click', () => {
            const url = urlInput.value.trim();
            if (!url) return alert("Please enter a valid URL");

            // 1. Reset UI State
            progressContainer.style.display = 'block';
            progressBar.style.width = '0%';
            percentText.innerText = '0%';
            statusText.innerText = 'Initializing scanner...';
            statusText.style.color = 'var(--text-muted)';
            
            // 2. Lock Button
            scanBtn.disabled = true;
            if(btnText) btnText.style.display = 'none';
            if(spinner) spinner.style.display = 'block';

            // 3. Add temporary "Scanning" row
            addTableRow(url, 'Now', '-', 'Scanning...');

            // 4. Send signal to Backend
            socket.emit('start-scan', url);
        });
    }

    // --- UPDATED PROGRESS HANDLER (Fixes Infinite Spinner) ---
    socket.on('scan-progress', (data) => {
        progressBar.style.width = data.percent + '%';
        percentText.innerText = data.percent + '%';
        statusText.innerText = data.status;

        // CASE 1: SUCCESS (100%)
        if (data.percent >= 100) {
            stopLoader();
            
            statusText.innerText = "Audit Complete!";
            statusText.style.color = "#10b981"; // Green
            
            // Use the REAL score from backend, or default to 92 if missing
            const finalScore = data.resultData ? data.resultData.score : 92;
            const issues = data.resultData ? data.resultData.categories : null;
            
            updateLastTableRowScore(finalScore, issues); 
        }
        
        // CASE 2: FAILURE (Error Message)
        if (data.status && data.status.toLowerCase().includes('error')) {
            stopLoader();
            statusText.style.color = "#ef4444"; // Red
            alert("Scan Failed: " + data.status);
            
            // Update table row to show error
            const row = document.querySelector('#scan-list-body tr');
            if(row) {
                row.cells[3].innerHTML = `<span class="status-pill" style="background: #fee2e2; color: #ef4444;">Failed</span>`;
            }
        }
    });

    // Helper to stop spinner and enable button
    function stopLoader() {
        if(scanBtn) scanBtn.disabled = false;
        if(btnText) btnText.style.display = 'block';
        if(spinner) spinner.style.display = 'none';
    }

    // --- 4. CHART.JS SETUP ---
    const ctx = document.getElementById('scoreChart');
    let scoreChart;

    if (ctx) {
        const ctx2d = ctx.getContext('2d');
        
        function initChart() {
            const isDark = body.getAttribute('data-theme') === 'dark';
            const gridColor = isDark ? '#333333' : '#E2E8F0';
            const textColor = isDark ? '#94A3B8' : '#64748B';

            if(scoreChart) scoreChart.destroy();

            scoreChart = new Chart(ctx2d, {
                type: 'line',
                data: {
                    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                    datasets: [{
                        label: 'Accessibility Score',
                        data: [65, 72, 70, 81, 86, 92, 94],
                        borderColor: '#2563EB',
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: '#fff',
                        pointBorderColor: '#2563EB',
                        pointRadius: 5
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false }, title: { display: false } },
                    scales: {
                        y: { beginAtZero: true, max: 100, grid: { color: gridColor }, ticks: { color: textColor } },
                        x: { grid: { display: false }, ticks: { color: textColor } }
                    }
                }
            });
        }
        initChart();
        window.updateChartTheme = initChart;
    }

    // --- 5. LOGOUT ---
    const logoutBtn = document.getElementById('logout-btn');
    if(logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if(confirm("Are you sure you want to sign out?")) {
                localStorage.removeItem('user_session');
                window.location.href = 'index.html';
            }
        });
    }
    
    // --- 6. SEARCH FILTER ---
    const searchBox = document.getElementById('searchBox');
    if(searchBox) {
        searchBox.addEventListener('keyup', function() {
            const val = this.value.toLowerCase();
            const rows = document.querySelectorAll('#scan-list-body tr');
            rows.forEach(row => {
                const text = row.innerText.toLowerCase();
                row.style.display = text.includes(val) ? '' : 'none';
            });
        });
    }
});

// Helper: Add a row to the table
function addTableRow(url, date, score, status) {
    const tbody = document.getElementById('scan-list-body');
    const row = document.createElement('tr');
    const displayUrl = url.replace(/(^\w+:|^)\/\//, '');

    row.innerHTML = `
        <td style="padding: 1rem; color: var(--text-main);"><strong>${displayUrl}</strong></td>
        <td style="padding: 1rem; color: var(--text-muted);">${date}</td>
        <td style="padding: 1rem;"><div class="score-placeholder">-</div></td>
        <td style="padding: 1rem;"><span class="status-pill status-progress">Scanning...</span></td>
        <td style="padding: 1rem;">
            <button class="icon-btn" disabled><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></button>
        </td>
    `;
    tbody.prepend(row);
}

// Helper: Update the top row when scan finishes
function updateLastTableRowScore(score, issues) {
    const row = document.querySelector('#scan-list-body tr');
    if(row) {
        // Color Coding logic
        let color = '#10B981'; // Green
        let bg = '#dcfce7';
        if(score < 50) { color = '#EF4444'; bg = '#fee2e2'; }
        else if(score < 80) { color = '#F59E0B'; bg = '#fef3c7'; }

        // Update Score Circle
        const scoreCell = row.cells[2];
        scoreCell.innerHTML = `<div class="score-circle" style="width: 32px; height: 32px; background: ${bg}; color: ${color}; border: 1px solid ${color}; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.85rem;">${score}</div>`;
        
        // Update Status Pill
        const statusCell = row.cells[3];
        statusCell.innerHTML = `<span class="status-pill status-complete" style="background: #e0f2fe; color: #0369a1; padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: 600;">Completed</span>`;
        
        // Enable Action Button & Log Report
        const btn = row.cells[4].querySelector('button');
        if(btn) {
            btn.disabled = false;
            btn.style.cursor = 'pointer';
            btn.style.color = 'var(--primary)';
            
            // Allow clicking to see details
            btn.onclick = () => {
                console.log("📊 FULL AUDIT REPORT:", issues);
                alert(`Audit Score: ${score}\n\nCheck your browser console (F12) for the detailed list of accessibility issues!`);
            };
        }
    }
}