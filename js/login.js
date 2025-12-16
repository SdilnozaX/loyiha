
        let currentTab = 'user-login';

        document.addEventListener('DOMContentLoaded', function() {
            // Tab navigation
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const tabId = this.getAttribute('data-tab');
                    
                    // Update active tab
                    document.querySelectorAll('.tab-btn').forEach(b => {
                        b.classList.remove('active');
                    });
                    this.classList.add('active');
                    
                    // Show corresponding form
                    document.querySelectorAll('.login-form').forEach(form => {
                        form.classList.remove('active');
                    });
                    document.getElementById(tabId).classList.add('active');
                    
                    currentTab = tabId;
                });
            });

            // User login form
            document.getElementById('user-login').addEventListener('submit', function(e) {
                e.preventDefault();
                const phone = document.getElementById('user-phone').value;
                const password = document.getElementById('user-password').value;
                
                // Simple validation
                if (!phone || !password) {
                    showError('Iltimos, barcha maydonlarni to\'ldiring!');
                    return;
                }

                // Show loading
                const btn = this.querySelector('button[type="submit"]');
                const originalText = btn.innerHTML;
                btn.innerHTML = '<div class="loading"></div> Kirish amalga oshirilmoqda...';
                btn.disabled = true;

                // Simulate login process
                setTimeout(() => {
                    // For user login, redirect to home page
                    window.location.href = 'index.html';
                }, 1500);
            });

            // Admin login form
            document.getElementById('admin-login').addEventListener('submit', function(e) {
                e.preventDefault();
                const username = document.getElementById('admin-username').value;
                const password = document.getElementById('admin-password').value;
                
                // Simple authentication
                if (username === 'admin' && password === 'admin') {
                    // Show loading
                    const btn = this.querySelector('button[type="submit"]');
                    const originalText = btn.innerHTML;
                    btn.innerHTML = '<div class="loading"></div> Kirish amalga oshirilmoqda...';
                    btn.disabled = true;

                    // Simulate login process
                    setTimeout(() => {
                        window.location.href = 'admin.html';
                    }, 1500);
                } else {
                    showError('Noto\'g\'ri foydalanuvchi nomi yoki parol!');
                }
            });

            // User registration
            document.getElementById('user-register').addEventListener('click', function(e) {
                e.preventDefault();
                
                // Show loading animation
                const link = this;
                const originalText = link.innerHTML;
                link.innerHTML = '<div class="loading"></div> Ro\'yxatdan o\'tilmoqda...';
                
                // Simulate registration process
                setTimeout(() => {
                    // Redirect to home page after registration
                    window.location.href = 'index.html';
                }, 2000);
            });

            // Phone number formatting
            document.getElementById('user-phone').addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.startsWith('998')) {
                    value = '+' + value;
                } else if (value.startsWith('90')) {
                    value = '+998' + value;
                } else if (value.length > 0 && !value.startsWith('+')) {
                    value = '+998' + value;
                }
                e.target.value = value;
            });

            // Auto-focus username field for admin
            document.getElementById('admin-username').focus();
        });

        function togglePassword(inputId) {
            const input = document.getElementById(inputId);
            const toggle = input.parentNode.querySelector('.password-toggle i');
            
            if (input.type === 'password') {
                input.type = 'text';
                toggle.classList.remove('fa-eye');
                toggle.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                toggle.classList.remove('fa-eye-slash');
                toggle.classList.add('fa-eye');
            }
        }

        function showError(message) {
            // Create error modal
            const errorDiv = document.createElement('div');
            errorDiv.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #f8d7da;
                color: #721c24;
                padding: 15px 20px;
                border-radius: 10px;
                border: 1px solid #f5c6cb;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                z-index: 10000;
                max-width: 300px;
                animation: slideInRight 0.3s ease;
            `;
            
            errorDiv.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i>
                    <span>${message}</span>
                </div>
            `;
            
            document.body.appendChild(errorDiv);
            
            // Remove error after 5 seconds
            setTimeout(() => {
                errorDiv.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    document.body.removeChild(errorDiv);
                }, 300);
            }, 5000);
        }

        // Add CSS for animations
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    