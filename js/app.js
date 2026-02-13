// App State
window.App = {
    modules: {
        dashboard: window.DashboardModule,
        products: window.ProductsModule,
        clients: window.ClientsModule,
        quotes: window.QuotesModule,
        sales: window.SalesModule,
        reports: window.ReportsModule,
        settings: window.SettingsModule
    },

    init() {
        this.bindEvents();
        this.loadPage('dashboard');
    },

    bindEvents() {
        // Navigation
        document.querySelectorAll('#sidebar .nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.getAttribute('data-page');
                this.loadPage(page);

                // Active state
                document.querySelectorAll('#sidebar .nav-link').forEach(l => l.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });

        // Config Link
        document.querySelectorAll('[data-page="settings"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadPage('settings');
            });
        });
    },

    async loadPage(pageId) {
        const viewport = document.getElementById('app-viewport');
        const title = document.getElementById('page-title');

        // Update Title
        title.innerText = pageId.charAt(0).toUpperCase() + pageId.slice(1);

        // Render Module
        if (this.modules[pageId]) {
            viewport.innerHTML = this.modules[pageId].render();
            if (this.modules[pageId].initCharts) {
                this.modules[pageId].initCharts();
            }
            if (this.modules[pageId].afterRender) {
                this.modules[pageId].afterRender();
            }
        } else {
            viewport.innerHTML = `
                <div class="alert alert-info py-5 text-center">
                    <i class="fas fa-tools fa-3x mb-3 text-muted"></i>
                    <h4>Módulo ${pageId} em desenvolvimento</h4>
                    <p class="text-muted">Estamos a preparar esta funcionalidade para si.</p>
                </div>
            `;
        }
    },

    // Global Modal Helper
    showModal(title, content, footerButtons = '') {
        document.getElementById('modalTitle').innerText = title;
        document.getElementById('modalBody').innerHTML = content;
        document.getElementById('modalFooter').innerHTML = footerButtons || `
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Fechar</button>
        `;
        const modal = new bootstrap.Modal(document.getElementById('globalModal'));
        modal.show();
        return modal;
    }
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    window.App.init();
});
