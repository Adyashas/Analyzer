document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. AUTH CHECK & LOGOUT LOGIC ---
    const userSession = localStorage.getItem('user_session');
    
    if (userSession) {
        // User is Logged In
        const loginBtn = document.querySelector('.btn-ghost');   // The "Log In" button
        const actionBtn = document.querySelector('.btn-accent'); // The "Get Demo" button

        // 1. Change "Log In" to "My Dashboard"
        if(loginBtn) {
            loginBtn.innerText = 'My Dashboard';
            loginBtn.href = 'dashboard.html'; 
        }

        // 2. Change "Get Demo" to "Log Out"
        if(actionBtn) {
            actionBtn.innerText = 'Log Out';
            actionBtn.href = '#';
            
            // 3. Attach Logout Functionality
            actionBtn.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Clear the session data
                localStorage.removeItem('user_session');
                
                // Refresh the page to reset the UI back to "Log In"
                window.location.reload(); 
            });
        }
    }

    // --- 2. DARK MODE LOGIC ---
    const toggleBtn = document.getElementById('theme-toggle');
    const body = document.body;
    
    // Check local storage for theme preference
    if (localStorage.getItem('theme') === 'dark') {
        body.setAttribute('data-theme', 'dark');
    }

    if(toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            if (body.getAttribute('data-theme') === 'dark') {
                body.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
            } else {
                body.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
            }
        });
    }

    // --- 3. SCROLL OBSERVER ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));

    // --- 4. FAQ ACCORDION ---
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const btn = item.querySelector('.faq-question');
        if(btn){
            btn.addEventListener('click', () => {
                faqItems.forEach(other => {
                    if(other !== item) other.classList.remove('active');
                });
                item.classList.toggle('active');
            });
        }
    });

    // --- 5. 3D TILT EFFECT ---
    const tiltCard = document.getElementById('tilt-card');
    if(tiltCard) {
        document.addEventListener('mousemove', (e) => {
            if(window.innerWidth < 768) return; 
            
            const rect = tiltCard.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            tiltCard.style.setProperty('--mouse-x', `${x}px`);
            tiltCard.style.setProperty('--mouse-y', `${y}px`);
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -3; 
            const rotateY = ((x - centerX) / centerX) * 3;

            tiltCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        tiltCard.addEventListener('mouseleave', () => {
            tiltCard.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
        });
    }

    // --- 6. SCANNER SIMULATION ---
    const form = document.getElementById('scan-form');
    if(form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const btn = document.getElementById('scan-btn');
            const overlay = document.getElementById('scan-overlay');
            const status = document.getElementById('scan-status');
            const specs = document.getElementById('tech-specs');
            const bar = document.getElementById('progress-bar');
            const results = document.getElementById('results-panel');
            const formContainer = document.querySelector('.input-container');
            
            overlay.classList.add('active');
            btn.disabled = true;
            formContainer.style.opacity = '0.5';
            results.classList.remove('show');
            
            const steps = [
                { pct: 15, msg: "Initializing Virtual Environment...", spec: "Booting Kernel v4.2" },
                { pct: 35, msg: "Simulating Color Blindness Models...", spec: "Protanopia / Deuteranopia Check" },
                { pct: 55, msg: "Verifying Keyboard Trap Risks...", spec: "Tab-index Analysis" },
                { pct: 75, msg: "Auditing ARIA for Screen Readers...", spec: "NVDA / VoiceOver Bridge Active" },
                { pct: 90, msg: "Compiling Compliance Report...", spec: "Mapping to WCAG 2.1 AA" },
                { pct: 100, msg: "Audit Complete.", spec: "Done" }
            ];
            
            let current = 0;
            
            const timer = setInterval(() => {
                if(current >= steps.length) {
                    clearInterval(timer);
                    finish();
                    return;
                }
                
                bar.style.width = steps[current].pct + '%';
                status.innerText = steps[current].msg;
                specs.innerText = steps[current].spec;
                current++;
                
            }, 800);
            
            function finish() {
                setTimeout(() => {
                    overlay.classList.remove('active');
                    btn.disabled = false;
                    formContainer.style.opacity = '1';
                    results.classList.add('show');
                    animateScore(68);
                }, 500);
            }
        });
    }
    
    function animateScore(target) {
        const circle = document.getElementById('score-circle');
        const text = document.getElementById('score-text');
        
        if(circle && text) {
            const dash = (target / 100) * 100;
            circle.style.strokeDasharray = `${dash}, 100`;
            
            let start = 0;
            const duration = 1500;
            const startTime = performance.now();
            
            function update(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const ease = 1 - Math.pow(1 - progress, 3);
                text.textContent = Math.floor(start + (target - start) * ease);
                if(progress < 1) requestAnimationFrame(update);
            }
            requestAnimationFrame(update);
        }
    }
    
    // --- 7. MOUSE PARALLAX ---
    document.addEventListener('mousemove', (e) => {
        const x = (window.innerWidth - e.pageX) / 50;
        const y = (window.innerHeight - e.pageY) / 50;
        const b1 = document.querySelector('.blob-1');
        const b2 = document.querySelector('.blob-2');
        if(b1) b1.style.transform = `translate(${x}px, ${y}px)`;
        if(b2) b2.style.transform = `translate(${-x}px, ${-y}px)`;
    });
});