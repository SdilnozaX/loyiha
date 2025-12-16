
        // Chart obyektlari
        let revenueChart, ticketsChart, routesRevenueChart, monthlyRevenueChart;

        document.addEventListener('DOMContentLoaded', function() {
            // Navigation between pages
            document.querySelectorAll('.sidebar-menu a').forEach(link => {
                link.addEventListener('click', function(e) {
                    if (this.getAttribute('href') === 'login.html') return;
                    
                    e.preventDefault();
                    const pageId = this.getAttribute('data-page') + '-page';
                    showPage(pageId);
                    document.getElementById('page-title').textContent = this.querySelector('span').textContent;
                    
                    // Update active menu item
                    document.querySelectorAll('.sidebar-menu a').forEach(item => {
                        item.classList.remove('active');
                    });
                    this.classList.add('active');
                    
                    // Sahifa o'zgarishida ma'lumotlarni yangilash
                    updatePageData(pageId);
                });
            });
            
            // Add route button
            document.getElementById('add-route-btn').addEventListener('click', function() {
                document.getElementById('route-modal-title').textContent = "Yangi yo'nalish qo'shish";
                document.getElementById('route-modal').style.display = 'flex';
                // Reset form
                document.getElementById('route-name').value = '';
                document.getElementById('route-price').value = '';
                document.getElementById('route-status').value = 'active';
            });
            
            // Save route
            document.getElementById('save-route').addEventListener('click', function() {
                const name = document.getElementById('route-name').value;
                const price = parseInt(document.getElementById('route-price').value);
                const status = document.getElementById('route-status').value;
                
                if (!name || !price) {
                    alert("Iltimos, barcha maydonlarni to'ldiring!");
                    return;
                }
                
                const routes = getRoutes();
                const newRoute = {
                    id: routes.length > 0 ? Math.max(...routes.map(r => r.id)) + 1 : 1,
                    name: name,
                    price: price,
                    status: status,
                    ticketCount: 0
                };
                
                routes.push(newRoute);
                localStorage.setItem('routes', JSON.stringify(routes));
                
                document.getElementById('route-modal').style.display = 'none';
                updateRoutesData();
                alert("Yo'nalish muvaffaqiyatli qo'shildi!");
            });
            
            // Close modal
            document.querySelectorAll('.close').forEach(closeBtn => {
                closeBtn.addEventListener('click', function() {
                    document.getElementById('route-modal').style.display = 'none';
                });
            });
            
            // Save settings
            document.getElementById('save-settings').addEventListener('click', function() {
                const settings = {
                    companyName: document.getElementById('company-name').value,
                    currency: document.getElementById('currency').value,
                    ticketFormat: document.getElementById('ticket-format').value,
                    autoReport: document.getElementById('auto-report').value
                };
                
                localStorage.setItem('settings', JSON.stringify(settings));
                alert("Sozlamalar muvaffaqiyatli saqlandi!");
            });
            
            // Search functionality
            document.getElementById('ticket-search').addEventListener('input', function() {
                filterTickets(this.value);
            });
            
            document.getElementById('passenger-search').addEventListener('input', function() {
                filterPassengers(this.value);
            });
            
            // Revenue period change
            document.getElementById('revenue-period').addEventListener('change', function() {
                updateRevenueChart(parseInt(this.value));
            });
            
            // Generate report
            document.getElementById('generate-report').addEventListener('click', function() {
                generateReport();
            });
            
            // Export report
            document.getElementById('export-report').addEventListener('click', function() {
                exportToExcel();
            });
            
            // Initialize data and charts
            initializeCharts();
            updateDashboardData();
            updateTicketsData();
            updateRoutesData();
            updatePassengersData();
            updateReportsData();
            loadSettings();
        });
        
        function showPage(pageId) {
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
            });
            document.getElementById(pageId).classList.add('active');
        }
        
        function updatePageData(pageId) {
            switch(pageId) {
                case 'dashboard-page':
                    updateDashboardData();
                    break;
                case 'tickets-page':
                    updateTicketsData();
                    break;
                case 'routes-page':
                    updateRoutesData();
                    break;
                case 'passengers-page':
                    updatePassengersData();
                    break;
                case 'reports-page':
                    updateReportsData();
                    break;
            }
        }
        
        // Ma'lumotlarni olish funksiyalari
        function getTickets() {
            return JSON.parse(localStorage.getItem('tickets')) || [];
        }
        
        function getRoutes() {
            return JSON.parse(localStorage.getItem('routes')) || [
                { id: 1, name: "Toshkent - Samarqand", price: 45000, status: "active", ticketCount: 0 },
                { id: 2, name: "Toshkent - Buxoro", price: 60000, status: "active", ticketCount: 0 },
                { id: 3, name: "Toshkent - Andijon", price: 75000, status: "active", ticketCount: 0 },
                { id: 4, name: "Toshkent - Farg'ona", price: 65000, status: "active", ticketCount: 0 },
                { id: 5, name: "Toshkent - Namangan", price: 70000, status: "active", ticketCount: 0 },
                { id: 6, name: "Samarqand - Buxoro", price: 35000, status: "active", ticketCount: 0 },
                { id: 7, name: "Buxoro - Xiva", price: 40000, status: "active", ticketCount: 0 },
                { id: 8, name: "Andijon - Farg'ona", price: 25000, status: "active", ticketCount: 0 }
            ];
        }
        
        function getPassengers() {
            const tickets = getTickets();
            const passengerMap = {};
            
            tickets.forEach(ticket => {
                if (!passengerMap[ticket.phone]) {
                    passengerMap[ticket.phone] = {
                        name: ticket.passengerName,
                        phone: ticket.phone,
                        email: ticket.email || '',
                        ticketCount: 0,
                        totalSpent: 0,
                        lastTrip: ticket.date
                    };
                }
                passengerMap[ticket.phone].ticketCount++;
                passengerMap[ticket.phone].totalSpent += ticket.price;
                if (new Date(ticket.date) > new Date(passengerMap[ticket.phone].lastTrip)) {
                    passengerMap[ticket.phone].lastTrip = ticket.date;
                }
            });
            
            return Object.values(passengerMap);
        }
        
        function initializeCharts() {
            // Revenue Chart
            const revenueCtx = document.getElementById('revenueChart').getContext('2d');
            revenueChart = new Chart(revenueCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Daromad (som)',
                        data: [],
                        borderColor: '#4361ee',
                        backgroundColor: 'rgba(67, 97, 238, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                drawBorder: false
                            }
                        },
                        x: {
                            grid: {
                                display: false
                            }
                        }
                    }
                }
            });
            
            // Tickets Chart
            const ticketsCtx = document.getElementById('ticketsChart').getContext('2d');
            ticketsChart = new Chart(ticketsCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Faol', 'Kutilmoqda', 'Bekor qilingan'],
                    datasets: [{
                        data: [0, 0, 0],
                        backgroundColor: [
                            '#4cc9f0',
                            '#f8961e',
                            '#f72585'
                        ],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
            
            // Routes Revenue Chart
            const routesRevenueCtx = document.getElementById('routesRevenueChart').getContext('2d');
            routesRevenueChart = new Chart(routesRevenueCtx, {
                type: 'bar',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Daromad (som)',
                        data: [],
                        backgroundColor: '#4361ee',
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
            
            // Monthly Revenue Chart
            const monthlyRevenueCtx = document.getElementById('monthlyRevenueChart').getContext('2d');
            monthlyRevenueChart = new Chart(monthlyRevenueCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Daromad (som)',
                        data: [],
                        borderColor: '#4cc9f0',
                        backgroundColor: 'rgba(76, 201, 240, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
            
            updateRevenueChart(7);
            updateTicketsChart();
            updateRoutesRevenueChart();
            updateMonthlyRevenueChart();
        }
        
        function updateDashboardData() {
            const tickets = getTickets();
            const passengers = getPassengers();
            const routes = getRoutes();
            
            // Umumiy statistika
            const totalTickets = tickets.length;
            const totalPassengers = passengers.length;
            const totalRevenue = tickets.reduce((sum, ticket) => sum + ticket.price, 0);
            const activeTransports = routes.filter(route => route.status === 'active').length;
            
            document.getElementById('total-tickets').textContent = totalTickets.toLocaleString();
            document.getElementById('total-passengers').textContent = totalPassengers.toLocaleString();
            document.getElementById('total-revenue').textContent = '₿ ' + totalRevenue.toLocaleString();
            document.getElementById('active-transports').textContent = activeTransports;
            
            // So'ngi chiptalar
            const recentTickets = tickets.slice(-5).reverse();
            let recentTicketsHtml = '';
            
            if (recentTickets.length > 0) {
                recentTicketsHtml = `
                    <table class="tickets-table">
                        <thead>
                            <tr>
                                <th>Chipta ID</th>
                                <th>Yo'lovchi</th>
                                <th>Yo'nalish</th>
                                <th>Narxi</th>
                                <th>Sana</th>
                                <th>Holati</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${recentTickets.map(ticket => `
                                <tr>
                                    <td>${ticket.id}</td>
                                    <td>${ticket.passengerName}</td>
                                    <td>${ticket.route}</td>
                                    <td>₿ ${ticket.price.toLocaleString()}</td>
                                    <td>${formatDate(ticket.date)}</td>
                                    <td><span class="status ${ticket.status}">${getStatusText(ticket.status)}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                recentTicketsHtml = `
                    <div class="empty-state">
                        <i class="fas fa-ticket-alt"></i>
                        <h3>Hali chiptalar mavjud emas</h3>
                        <p>Bosh sahifadan chipta sotib oling</p>
                    </div>
                `;
            }
            
            document.getElementById('recent-tickets-container').innerHTML = recentTicketsHtml;
        }
        
        function updateTicketsData() {
            const tickets = getTickets();
            let ticketsHtml = '';
            
            if (tickets.length > 0) {
                ticketsHtml = `
                    <table class="tickets-table">
                        <thead>
                            <tr>
                                <th>Chipta ID</th>
                                <th>Yo'lovchi</th>
                                <th>Telefon</th>
                                <th>Yo'nalish</th>
                                <th>Narxi</th>
                                <th>Sana</th>
                                <th>Holati</th>
                                <th>Amallar</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tickets.map(ticket => `
                                <tr>
                                    <td>${ticket.id}</td>
                                    <td>${ticket.passengerName}</td>
                                    <td>${ticket.phone}</td>
                                    <td>${ticket.route}</td>
                                    <td>₿ ${ticket.price.toLocaleString()}</td>
                                    <td>${formatDate(ticket.date)}</td>
                                    <td><span class="status ${ticket.status}">${getStatusText(ticket.status)}</span></td>
                                    <td>
                                        <div class="action-buttons">
                                            <button class="btn btn-small" onclick="editTicket('${ticket.id}')">Tahrirlash</button>
                                            <button class="btn btn-small btn-danger" onclick="deleteTicket('${ticket.id}')">O'chirish</button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                ticketsHtml = `
                    <div class="empty-state">
                        <i class="fas fa-ticket-alt"></i>
                        <h3>Hali chiptalar mavjud emas</h3>
                        <p>Bosh sahifadan chipta sotib oling</p>
                    </div>
                `;
            }
            
            document.getElementById('all-tickets-container').innerHTML = ticketsHtml;
        }
        
        function updateRoutesData() {
            const routes = getRoutes();
            const tickets = getTickets();
            
            // Yo'nalishlarga chiptalar sonini yangilash
            routes.forEach(route => {
                route.ticketCount = tickets.filter(ticket => ticket.route === route.name).length;
            });
            localStorage.setItem('routes', JSON.stringify(routes));
            
            const activeRoutes = routes.filter(route => route.status === 'active');
            const totalRoutes = routes.length;
            const avgPrice = routes.length > 0 ? routes.reduce((sum, route) => sum + route.price, 0) / routes.length : 0;
            
            document.getElementById('total-routes').textContent = totalRoutes;
            document.getElementById('active-routes').textContent = activeRoutes.length;
            document.getElementById('avg-price').textContent = '₿ ' + Math.round(avgPrice).toLocaleString();
            
            let routesHtml = '';
            
            if (routes.length > 0) {
                routesHtml = `
                    <table class="tickets-table">
                        <thead>
                            <tr>
                                <th>Yo'nalish</th>
                                <th>Narxi</th>
                                <th>Chiptalar soni</th>
                                <th>Holati</th>
                                <th>Amallar</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${routes.map(route => `
                                <tr>
                                    <td>${route.name}</td>
                                    <td>₿ ${route.price.toLocaleString()}</td>
                                    <td>${route.ticketCount}</td>
                                    <td><span class="status ${route.status}">${route.status === 'active' ? 'Faol' : 'Faol emas'}</span></td>
                                    <td>
                                        <div class="action-buttons">
                                            <button class="btn btn-small" onclick="editRoute(${route.id})">Tahrirlash</button>
                                            <button class="btn btn-small btn-danger" onclick="deleteRoute(${route.id})">O'chirish</button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                routesHtml = `
                    <div class="empty-state">
                        <i class="fas fa-route"></i>
                        <h3>Hali yo'nalishlar mavjud emas</h3>
                        <p>Yangi yo'nalish qo'shing</p>
                    </div>
                `;
            }
            
            document.getElementById('routes-container').innerHTML = routesHtml;
        }
        
        function updatePassengersData() {
            const passengers = getPassengers();
            
            document.getElementById('total-passengers-count').textContent = passengers.length;
            document.getElementById('active-passengers').textContent = passengers.filter(p => p.ticketCount > 0).length;
            document.getElementById('new-passengers').textContent = passengers.filter(p => {
                const lastTrip = new Date(p.lastTrip);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return lastTrip > weekAgo;
            }).length;
            
            let passengersHtml = '';
            
            if (passengers.length > 0) {
                passengersHtml = `
                    <table class="tickets-table">
                        <thead>
                            <tr>
                                <th>Ismi</th>
                                <th>Telefon</th>
                                <th>Chiptalar soni</th>
                                <th>Jami sarflangan</th>
                                <th>Oxirgi safar</th>
                                <th>Amallar</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${passengers.map(passenger => `
                                <tr>
                                    <td>${passenger.name}</td>
                                    <td>${passenger.phone}</td>
                                    <td>${passenger.ticketCount}</td>
                                    <td>₿ ${passenger.totalSpent.toLocaleString()}</td>
                                    <td>${formatDate(passenger.lastTrip)}</td>
                                    <td>
                                        <button class="btn btn-small" onclick="viewPassengerDetails('${passenger.phone}')">Ko'rish</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                passengersHtml = `
                    <div class="empty-state">
                        <i class="fas fa-users"></i>
                        <h3>Hali yo'lovchilar mavjud emas</h3>
                        <p>Bosh sahifadan chipta sotib olinganidan so'ng yo'lovchilar ro'yxati paydo bo'ladi</p>
                    </div>
                `;
            }
            
            document.getElementById('passengers-container').innerHTML = passengersHtml;
        }
        
        function updateReportsData() {
            const tickets = getTickets();
            
            // Kunlik, haftalik, oylik daromad
            const today = new Date().toISOString().split('T')[0];
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            const monthAgo = new Date();
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            
            const dailyRevenue = tickets
                .filter(t => t.date === today)
                .reduce((sum, t) => sum + t.price, 0);
                
            const weeklyRevenue = tickets
                .filter(t => new Date(t.date) >= weekAgo)
                .reduce((sum, t) => sum + t.price, 0);
                
            const monthlyRevenue = tickets
                .filter(t => new Date(t.date) >= monthAgo)
                .reduce((sum, t) => sum + t.price, 0);
                
            const avgTicketPrice = tickets.length > 0 ? 
                tickets.reduce((sum, t) => sum + t.price, 0) / tickets.length : 0;
            
            document.getElementById('daily-revenue').textContent = '₿ ' + dailyRevenue.toLocaleString();
            document.getElementById('weekly-revenue').textContent = '₿ ' + weeklyRevenue.toLocaleString();
            document.getElementById('monthly-revenue').textContent = '₿ ' + monthlyRevenue.toLocaleString();
            document.getElementById('avg-ticket-price').textContent = '₿ ' + Math.round(avgTicketPrice).toLocaleString();
        }
        
        function updateRevenueChart(days) {
            const tickets = getTickets();
            const labels = [];
            const data = [];
            
            for (let i = days - 1; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().split('T')[0];
                
                labels.push(formatDate(dateStr));
                const dayRevenue = tickets
                    .filter(t => t.date === dateStr)
                    .reduce((sum, t) => sum + t.price, 0);
                data.push(dayRevenue);
            }
            
            revenueChart.data.labels = labels;
            revenueChart.data.datasets[0].data = data;
            revenueChart.update();
        }
        
        function updateTicketsChart() {
            const tickets = getTickets();
            const active = tickets.filter(t => t.status === 'active').length;
            const pending = tickets.filter(t => t.status === 'pending').length;
            const cancelled = tickets.filter(t => t.status === 'cancelled').length;
            
            ticketsChart.data.datasets[0].data = [active, pending, cancelled];
            ticketsChart.update();
        }
        
        function updateRoutesRevenueChart() {
            const routes = getRoutes();
            const tickets = getTickets();
            
            const routeNames = routes.map(r => r.name);
            const routeRevenues = routes.map(route => {
                return tickets
                    .filter(t => t.route === route.name)
                    .reduce((sum, t) => sum + t.price, 0);
            });
            
            routesRevenueChart.data.labels = routeNames;
            routesRevenueChart.data.datasets[0].data = routeRevenues;
            routesRevenueChart.update();
        }
        
        function updateMonthlyRevenueChart() {
            const tickets = getTickets();
            const months = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
            const currentMonth = new Date().getMonth();
            const labels = months.slice(0, currentMonth + 1);
            const data = Array(currentMonth + 1).fill(0);
            
            tickets.forEach(ticket => {
                const month = new Date(ticket.date).getMonth();
                if (month <= currentMonth) {
                    data[month] += ticket.price;
                }
            });
            
            monthlyRevenueChart.data.labels = labels;
            monthlyRevenueChart.data.datasets[0].data = data;
            monthlyRevenueChart.update();
        }
        
        function filterTickets(searchTerm) {
            const tickets = getTickets();
            const filteredTickets = tickets.filter(ticket => 
                ticket.passengerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                ticket.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
                ticket.phone.includes(searchTerm)
            );
            
            let ticketsHtml = '';
            
            if (filteredTickets.length > 0) {
                ticketsHtml = `
                    <table class="tickets-table">
                        <thead>
                            <tr>
                                <th>Chipta ID</th>
                                <th>Yo'lovchi</th>
                                <th>Telefon</th>
                                <th>Yo'nalish</th>
                                <th>Narxi</th>
                                <th>Sana</th>
                                <th>Holati</th>
                                <th>Amallar</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredTickets.map(ticket => `
                                <tr>
                                    <td>${ticket.id}</td>
                                    <td>${ticket.passengerName}</td>
                                    <td>${ticket.phone}</td>
                                    <td>${ticket.route}</td>
                                    <td>₿ ${ticket.price.toLocaleString()}</td>
                                    <td>${formatDate(ticket.date)}</td>
                                    <td><span class="status ${ticket.status}">${getStatusText(ticket.status)}</span></td>
                                    <td>
                                        <div class="action-buttons">
                                            <button class="btn btn-small" onclick="editTicket('${ticket.id}')">Tahrirlash</button>
                                            <button class="btn btn-small btn-danger" onclick="deleteTicket('${ticket.id}')">O'chirish</button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                ticketsHtml = `
                    <div class="empty-state">
                        <i class="fas fa-search"></i>
                        <h3>Hech narsa topilmadi</h3>
                        <p>"${searchTerm}" so'rovi bo'yicha hech qanday chipta topilmadi</p>
                    </div>
                `;
            }
            
            document.getElementById('all-tickets-container').innerHTML = ticketsHtml;
        }
        
        function filterPassengers(searchTerm) {
            const passengers = getPassengers();
            const filteredPassengers = passengers.filter(passenger => 
                passenger.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                passenger.phone.includes(searchTerm)
            );
            
            let passengersHtml = '';
            
            if (filteredPassengers.length > 0) {
                passengersHtml = `
                    <table class="tickets-table">
                        <thead>
                            <tr>
                                <th>Ismi</th>
                                <th>Telefon</th>
                                <th>Chiptalar soni</th>
                                <th>Jami sarflangan</th>
                                <th>Oxirgi safar</th>
                                <th>Amallar</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredPassengers.map(passenger => `
                                <tr>
                                    <td>${passenger.name}</td>
                                    <td>${passenger.phone}</td>
                                    <td>${passenger.ticketCount}</td>
                                    <td>₿ ${passenger.totalSpent.toLocaleString()}</td>
                                    <td>${formatDate(passenger.lastTrip)}</td>
                                    <td>
                                        <button class="btn btn-small" onclick="viewPassengerDetails('${passenger.phone}')">Ko'rish</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                passengersHtml = `
                    <div class="empty-state">
                        <i class="fas fa-search"></i>
                        <h3>Hech narsa topilmadi</h3>
                        <p>"${searchTerm}" so'rovi bo'yicha hech qanday yo'lovchi topilmadi</p>
                    </div>
                `;
            }
            
            document.getElementById('passengers-container').innerHTML = passengersHtml;
        }
        
        function loadSettings() {
            const settings = JSON.parse(localStorage.getItem('settings')) || {
                companyName: "TransportAvto",
                currency: "₿",
                ticketFormat: "pdf",
                autoReport: "daily"
            };
            
            document.getElementById('company-name').value = settings.companyName;
            document.getElementById('currency').value = settings.currency;
            document.getElementById('ticket-format').value = settings.ticketFormat;
            document.getElementById('auto-report').value = settings.autoReport;
        }
        
        function generateReport() {
            const tickets = getTickets();
            const passengers = getPassengers();
            const routes = getRoutes();
            
            const report = {
                generatedAt: new Date().toLocaleString(),
                totalTickets: tickets.length,
                totalPassengers: passengers.length,
                totalRevenue: tickets.reduce((sum, t) => sum + t.price, 0),
                activeRoutes: routes.filter(r => r.status === 'active').length,
                dailyRevenue: tickets
                    .filter(t => t.date === new Date().toISOString().split('T')[0])
                    .reduce((sum, t) => sum + t.price, 0)
            };
            
            alert(`Hisobot yaratildi!\n\nSana: ${report.generatedAt}\nJami chiptalar: ${report.totalTickets}\nJami yo'lovchilar: ${report.totalPassengers}\nJami daromad: ₿ ${report.totalRevenue.toLocaleString()}\nKunlik daromad: ₿ ${report.dailyRevenue.toLocaleString()}`);
        }
        
        function exportToExcel() {
            alert("Excel fayliga eksport qilish funksiyasi ishga tushdi! (Simulyatsiya)");
        }
        
        // Yordamchi funksiyalar
        function formatDate(dateStr) {
            const date = new Date(dateStr);
            return date.toLocaleDateString('uz-UZ');
        }
        
        function getStatusText(status) {
            const statusMap = {
                'active': 'Faol',
                'pending': 'Kutilmoqda',
                'cancelled': 'Bekor qilingan'
            };
            return statusMap[status] || status;
        }
        
        // CRUD operatsiyalari
        function editTicket(ticketId) {
            alert(`Chiptani tahrirlash: ${ticketId} (Simulyatsiya)`);
        }
        
        function deleteTicket(ticketId) {
            if (confirm(`Haqiqatan ham "${ticketId}" chiptasini o'chirmoqchimisiz?`)) {
                const tickets = getTickets();
                const updatedTickets = tickets.filter(t => t.id !== ticketId);
                localStorage.setItem('tickets', JSON.stringify(updatedTickets));
                updateTicketsData();
                updateDashboardData();
                updatePassengersData();
                updateReportsData();
                alert("Chipta muvaffaqiyatli o'chirildi!");
            }
        }
        
        function editRoute(routeId) {
            const routes = getRoutes();
            const route = routes.find(r => r.id === routeId);
            if (route) {
                document.getElementById('route-modal-title').textContent = "Yo'nalishni tahrirlash";
                document.getElementById('route-name').value = route.name;
                document.getElementById('route-price').value = route.price;
                document.getElementById('route-status').value = route.status;
                document.getElementById('route-modal').style.display = 'flex';
                
                // Yangilangan yo'nalishni saqlash
                document.getElementById('save-route').onclick = function() {
                    route.name = document.getElementById('route-name').value;
                    route.price = parseInt(document.getElementById('route-price').value);
                    route.status = document.getElementById('route-status').value;
                    
                    localStorage.setItem('routes', JSON.stringify(routes));
                    document.getElementById('route-modal').style.display = 'none';
                    updateRoutesData();
                    updateReportsData();
                    alert("Yo'nalish muvaffaqiyatli yangilandi!");
                };
            }
        }
        
        function deleteRoute(routeId) {
            if (confirm("Haqiqatan ham bu yo'nalishni o'chirmoqchimisiz?")) {
                const routes = getRoutes();
                const updatedRoutes = routes.filter(r => r.id !== routeId);
                localStorage.setItem('routes', JSON.stringify(updatedRoutes));
                updateRoutesData();
                updateReportsData();
                alert("Yo'nalish muvaffaqiyatli o'chirildi!");
            }
        }
        
        function viewPassengerDetails(phone) {
            const passengers = getPassengers();
            const tickets = getTickets();
            const passenger = passengers.find(p => p.phone === phone);
            const passengerTickets = tickets.filter(t => t.phone === phone);
            
            if (passenger) {
                let details = `Yo'lovchi: ${passenger.name}\nTelefon: ${passenger.phone}\nChiptalar soni: ${passenger.ticketCount}\nJami sarflangan: ₿ ${passenger.totalSpent.toLocaleString()}\n\nChiptalar:\n`;
                
                passengerTickets.forEach(ticket => {
                    details += `- ${ticket.route} (${formatDate(ticket.date)}) - ₿ ${ticket.price.toLocaleString()}\n`;
                });
                
                alert(details);
            }
        }
    