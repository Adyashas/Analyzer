console.log("🚀 Auth Client Script Loaded! (Real API Version)"); 

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. GLOBAL THEME SYNC ---
    const body = document.body;
    const themeBtn = document.getElementById('auth-theme-toggle');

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
        });
    }

    // --- 2. PASSWORD TOGGLE ---
    const togglePassword = document.getElementById('toggle-password');
    const passwordInput = document.getElementById('password');

    if(togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Toggle Icon
            if(type === 'text') {
                togglePassword.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
            } else {
                togglePassword.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
            }
        });
    }

    // --- 3. STRENGTH METER ---
    const strengthMeter = document.getElementById('strength-meter');
    const strengthBar = document.getElementById('strength-bar');
    const strengthText = document.getElementById('strength-text');

    if(strengthMeter && passwordInput) {
        passwordInput.addEventListener('input', () => {
            const val = passwordInput.value;
            strengthMeter.style.display = val.length > 0 ? 'block' : 'none';
            strengthText.style.display = val.length > 0 ? 'block' : 'none';

            let strength = 0;
            if (val.length > 5) strength++;
            if (val.length > 8) strength++;
            if (/[A-Z]/.test(val)) strength++;
            if (/[0-9]/.test(val)) strength++;
            if (/[^A-Za-z0-9]/.test(val)) strength++;

            let color = '#EF4444'; // Red
            let width = '20%';
            let label = 'Weak';

            if(strength >= 4) {
                color = '#10B981'; // Green
                width = '100%';
                label = 'Strong';
            } else if (strength >= 2) {
                color = '#F59E0B'; // Yellow
                width = '60%';
                label = 'Medium';
            }

            if(strengthBar) {
                strengthBar.style.backgroundColor = color;
                strengthBar.style.width = width;
            }
            if(strengthText) {
                strengthText.innerText = label;
                strengthText.style.color = color;
            }
        });
    }

    // --- 4. REGISTER FORM (CONNECTED TO BACKEND) ---
    const registerForm = document.getElementById('register-form');
    if(registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log("🖱️ Sign Up Clicked - Sending to Server...");

            const btn = document.getElementById('signup-btn');
            const fullName = document.getElementById('fullname').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            btn.classList.add('loading');
            btn.disabled = true;

            try {
                // REAL FETCH CALL
                const response = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ fullName, email, password })
                });

                const data = await response.json();

                if (!response.ok) throw new Error(data.error || 'Registration failed');

                alert('✅ Account created! Please log in.');
                window.location.href = 'login.html';

            } catch (err) {
                console.error(err);
                alert('Error: ' + err.message);
                btn.classList.remove('loading');
                btn.disabled = false;
            }
        });
    }

    // --- 5. LOGIN FORM (CONNECTED TO BACKEND) ---
    const loginForm = document.getElementById('login-form');
    if(loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            console.log("🖱️ Sign In Clicked - Sending to Server...");

            const btn = document.getElementById('signin-btn');
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            btn.classList.add('loading');
            btn.disabled = true;

            try {
                // REAL FETCH CALL
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (!response.ok) throw new Error(data.error || 'Login failed');

                // Success!
                localStorage.setItem('user_session', JSON.stringify(data.user));
                window.location.href = 'dashboard.html'; 

            } catch (err) {
                console.error(err);
                alert('Error: ' + err.message);
                btn.classList.remove('loading');
                btn.disabled = false;
            }
        });
    }
});