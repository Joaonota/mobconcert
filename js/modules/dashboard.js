window.DashboardModule = {
    async render() {
        const products = DB.get("products") || [];
        const sales = DB.get("sales") || [];
        const quotes = DB.get("quotes") || [];

        const totalSalesVal = sales.reduce((acc, sale) => acc + (sale.total || 0), 0);
        const lowStock = products.filter(p => p.stock <= 5);

        return `
            <div class="row g-4 mb-5">
                <!-- Stat cards with premium look -->
                <div class="col-md-3">
                    <div class="card card-stats p-4 border-0">
                        <div class="d-flex align-items-center mb-3">
                            <div class="rounded-circle bg-danger bg-opacity-10 p-3 me-3" style="width: 48px; height: 48px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-coins text-danger"></i>
                            </div>
                            <small class="text-muted text-uppercase fw-bold" style="letter-spacing: 0.5px; font-size: 0.75rem;">Vendas Mês</small>
                        </div>
                        <h3 class="m-0 fw-bold">${totalSalesVal.toLocaleString()} MT</h3>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="card card-stats p-4 border-0">
                        <div class="d-flex align-items-center mb-3">
                            <div class="rounded-circle bg-primary bg-opacity-10 p-3 me-3" style="width: 48px; height: 48px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-file-invoice text-primary"></i>
                            </div>
                            <small class="text-muted text-uppercase fw-bold" style="letter-spacing: 0.5px; font-size: 0.75rem;">Cotações</small>
                        </div>
                        <h3 class="m-0 fw-bold">${quotes.length}</h3>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="card card-stats p-4 border-0">
                        <div class="d-flex align-items-center mb-3">
                            <div class="rounded-circle bg-success bg-opacity-10 p-3 me-3" style="width: 48px; height: 48px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-box text-success"></i>
                            </div>
                            <small class="text-muted text-uppercase fw-bold" style="letter-spacing: 0.5px; font-size: 0.75rem;">Produtos</small>
                        </div>
                        <h3 class="m-0 fw-bold">${products.length}</h3>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="card card-stats p-4 border-0">
                        <div class="d-flex align-items-center mb-3">
                            <div class="rounded-circle bg-warning bg-opacity-10 p-3 me-3" style="width: 48px; height: 48px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-exclamation-triangle text-warning"></i>
                            </div>
                            <small class="text-muted text-uppercase fw-bold" style="letter-spacing: 0.5px; font-size: 0.75rem;">Alertas Stock</small>
                        </div>
                        <h3 class="m-0 fw-bold text-danger">${lowStock.length}</h3>
                    </div>
                </div>
            </div>

            <div class="row g-4">
                <div class="col-md-8">
                    <div class="card p-4 h-100 border-0">
                        <h5 class="mb-4 fw-bold">Desempenho de Vendas</h5>
                        <div style="height: 300px">
                            <canvas id="salesChart"></canvas>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card p-4 h-100 border-0">
                        <h5 class="mb-4 fw-bold">Items em Rutura</h5>
                        <div class="list-group list-group-flush">
                            ${lowStock.length > 0 ? lowStock.map(p => `
                                <div class="list-group-item px-0 border-0 d-flex justify-content-between align-items-center py-3">
                                    <div>
                                        <div class="fw-bold small">${p.name}</div>
                                        <small class="text-muted">${p.sku}</small>
                                    </div>
                                    <span class="badge bg-danger rounded-pill px-3">${p.stock}</span>
                                </div>
                            `).join('') : '<p class="text-muted small py-3">Sem alertas no momento.</p>'}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    initCharts() {
        const ctx = document.getElementById('salesChart');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
                datasets: [{
                    label: 'Vendas (MT)',
                    data: [12000, 19000, 3000, 5000, 20000, 30000],
                    borderColor: '#d90429',
                    tension: 0.4,
                    fill: true,
                    backgroundColor: 'rgba(217, 4, 41, 0.05)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });
    }
};
