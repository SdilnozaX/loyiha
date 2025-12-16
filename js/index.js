
        let currentTicket = null;
        let paymentMethod = 'payme';

        document.addEventListener('DOMContentLoaded', function() {
            // Buy ticket buttons
            document.querySelectorAll('.buy-ticket').forEach(button => {
                button.addEventListener('click', function() {
                    const route = this.getAttribute('data-route');
                    const price = parseInt(this.getAttribute('data-price'));
                    
                    currentTicket = { route, price };
                    
                    document.getElementById('ticket-price').textContent = '₿ ' + price.toLocaleString();
                    const serviceFee = Math.round(price * 0.01);
                    document.getElementById('service-fee').textContent = '₿ ' + serviceFee.toLocaleString();
                    document.getElementById('total-price').textContent = '₿ ' + (price + serviceFee).toLocaleString();
                    
                    document.getElementById('payment-modal').style.display = 'flex';
                    
                    // Reset form
                    document.getElementById('passenger-name').value = '';
                    document.getElementById('passenger-phone').value = '';
                    document.getElementById('passenger-email').value = '';
                    document.getElementById('card-number').value = '';
                    document.getElementById('expiry-date').value = '';
                    document.getElementById('cvv').value = '';
                    document.getElementById('card-holder').value = '';
                    document.getElementById('agree-terms').checked = false;
                });
            });
            
            // Close modal
            document.querySelectorAll('.close').forEach(closeBtn => {
                closeBtn.addEventListener('click', function() {
                    document.getElementById('payment-modal').style.display = 'none';
                    document.getElementById('success-modal').style.display = 'none';
                });
            });
            
            // Payment method selection
            document.querySelectorAll('.payment-method').forEach(method => {
                method.addEventListener('click', function() {
                    document.querySelectorAll('.payment-method').forEach(m => {
                        m.classList.remove('active');
                    });
                    this.classList.add('active');
                    paymentMethod = this.getAttribute('data-method');
                    
                    // Show/hide card fields
                    const cardFields = document.getElementById('card-payment-fields');
                    if (paymentMethod === 'card') {
                        cardFields.style.display = 'block';
                    } else {
                        cardFields.style.display = 'none';
                    }
                });
            });
            
            // Card number formatting
            document.getElementById('card-number').addEventListener('input', function(e) {
                let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                let matches = value.match(/\d{4,16}/g);
                let match = matches && matches[0] || '';
                let parts = [];
                
                for (let i=0, len=match.length; i<len; i+=4) {
                    parts.push(match.substring(i, i+4));
                }
                
                if (parts.length) {
                    e.target.value = parts.join(' ');
                } else {
                    e.target.value = value;
                }
            });
            
            // Expiry date formatting
            document.getElementById('expiry-date').addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
            });
            
            // CVV formatting
            document.getElementById('cvv').addEventListener('input', function(e) {
                e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
            });
            
            // Confirm payment
            document.getElementById('confirm-payment').addEventListener('click', function() {
                const passengerName = document.getElementById('passenger-name').value.trim();
                const phone = document.getElementById('passenger-phone').value.trim();
                const email = document.getElementById('passenger-email').value.trim();
                const agreeTerms = document.getElementById('agree-terms').checked;
                
                if (!passengerName || !phone) {
                    showError('Iltimos, barcha majburiy maydonlarni to\'ldiring!');
                    return;
                }
                
                if (!agreeTerms) {
                    showError('Iltimos, foydalanish shartlariga rozilik bering!');
                    return;
                }
                
                if (paymentMethod === 'card') {
                    const cardNumber = document.getElementById('card-number').value.replace(/\s/g, '');
                    const expiryDate = document.getElementById('expiry-date').value;
                    const cvv = document.getElementById('cvv').value;
                    const cardHolder = document.getElementById('card-holder').value.trim();
                    
                    if (cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
                        showError('Iltimos, to\'g\'ri karta raqamini kiriting!');
                        return;
                    }
                    
                    if (!expiryDate || expiryDate.length !== 5) {
                        showError('Iltimos, to\'g\'ri amal qilish muddatini kiriting!');
                        return;
                    }
                    
                    if (cvv.length !== 3 || !/^\d+$/.test(cvv)) {
                        showError('Iltimos, to\'g\'ri CVV kodini kiriting!');
                        return;
                    }
                    
                    if (!cardHolder) {
                        showError('Iltimos, karta egasining ismini kiriting!');
                        return;
                    }
                }
                
                // Show loading
                const btn = this;
                const originalText = btn.innerHTML;
                btn.innerHTML = '<div class="loading"></div> To\'lov amalga oshirilmoqda...';
                btn.disabled = true;
                
                // Simulate payment processing
                setTimeout(() => {
                    processPayment(passengerName, phone, email);
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                }, 2000);
            });
            
            // Smooth scrolling for anchor links
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    if(targetId === '#') return;
                    
                    const targetElement = document.querySelector(targetId);
                    if(targetElement) {
                        window.scrollTo({
                            top: targetElement.offsetTop - 80,
                            behavior: 'smooth'
                        });
                    }
                });
            });
            
            // Close modal when clicking outside
            window.addEventListener('click', function(e) {
                if (e.target.classList.contains('modal')) {
                    e.target.style.display = 'none';
                }
            });
        });
        
        function processPayment(name, phone, email) {
            // Generate ticket
            const ticketId = 'TKT-' + Date.now();
            const ticket = {
                id: ticketId,
                passengerName: name,
                phone: phone,
                email: email,
                route: currentTicket.route,
                price: currentTicket.price,
                date: new Date().toISOString().split('T')[0],
                status: 'active',
                paymentMethod: paymentMethod
            };
            
            // Save to localStorage (simulate database)
            let tickets = JSON.parse(localStorage.getItem('tickets')) || [];
            tickets.push(ticket);
            localStorage.setItem('tickets', JSON.stringify(tickets));
            
            // Show success modal
            document.getElementById('success-passenger-name').textContent = name;
            document.getElementById('success-route').textContent = currentTicket.route;
            document.getElementById('success-price').textContent = '₿ ' + currentTicket.price.toLocaleString();
            document.getElementById('success-date').textContent = new Date().toLocaleDateString('uz-UZ');
            document.getElementById('success-ticket-id').textContent = ticketId;
            
            document.getElementById('payment-modal').style.display = 'none';
            document.getElementById('success-modal').style.display = 'flex';
            
            // Reset current ticket
            currentTicket = null;
        }
        
        function showError(message) {
            alert(message);
        }
        
        function printTicket() {
            alert('Chipta chop etish funksiyasi ishga tushdi! (Simulyatsiya)');
            // In real implementation, this would generate a PDF
        }
        
        function closeSuccessModal() {
            document.getElementById('success-modal').style.display = 'none';
        }
        
        // Phone number formatting
        document.getElementById('passenger-phone').addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.startsWith('998')) {
                value = '+' + value;
            } else if (value.startsWith('90')) {
                value = '+998' + value;
            }
            e.target.value = value;
        });
    