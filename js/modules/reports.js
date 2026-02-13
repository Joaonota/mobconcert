window.ReportsModule = {
    render() {
        return `
            <div class="row g-4">
                <div class="col-md-6">
                    <div class="card p-5 border-0 h-100 text-center transition-transform">
                        <div class="rounded-circle bg-success bg-opacity-10 d-flex align-items-center justify-content-center mx-auto mb-4" style="width: 80px; height: 80px;">
                            <i class="fas fa-file-csv fa-2x text-success"></i>
                        </div>
                        <h5 class="fw-bold">Relatório de Vendas (CSV)</h5>
                        <p class="text-muted px-4">Exporte todas as vendas detalhadas para Excel ou outros sistemas de gestão.</p>
                        <button class="btn btn-primary bg-success border-0 px-4 mt-auto rounded-pill" onclick="App.modules.reports.exportSales()">
                            <i class="fas fa-download me-2"></i> EXPORTAR AGORA
                        </button>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card p-5 border-0 h-100 text-center transition-transform">
                        <div class="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center mx-auto mb-4" style="width: 80px; height: 80px;">
                            <i class="fas fa-box-open fa-2x text-primary"></i>
                        </div>
                        <h5 class="fw-bold">Inventário Pro (PDF)</h5>
                        <p class="text-muted px-4">Gere um documento profissional com a lista completa de produtos e valores em stock.</p>
                        <button class="btn btn-primary px-4 mt-auto rounded-pill" onclick="App.modules.reports.exportStock()">
                            <i class="fas fa-file-pdf me-2"></i> GERAR PDF STOCK
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    exportSales() {
        const sales = DB.get("sales") || [];
        if (!sales.length) return alert("Nenhuma venda para exportar.");

        let csv = "ID,Cliente,Total,Data,Pagamento\n";
        sales.forEach(s => {
            csv += `${s.id},${s.client_id || 'Venda Rapida'},${s.total},${s.date},${s.status}\n`;
        });

        const blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', `vendas_mobconcerts_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    },

    exportStock() {
        // Implement a dedicated stock print view
        const products = DB.get("products") || [];
        const config = DB.get("config");

        const content = `
            <div class="doc-container">
                <div class="text-center mb-5">
                    <img src="assets/logo.png" style="height: 60px" class="mb-3">
                    <h3 class="fw-bold">Relatório de Inventário</h3>
                    <p class="text-muted">Gerado em: ${new Date().toLocaleString()}</p>
                </div>
                
                <table class="table table-bordered align-middle">
                    <thead class="table-dark">
                        <tr>
                            <th>SKU</th>
                            <th>Produto</th>
                            <th>Categoria</th>
                            <th class="text-center">Stock</th>
                            <th class="text-end">P. Venda</th>
                            <th class="text-end">Total Valor</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${products.map(p => `
                            <tr>
                                <td>${p.sku}</td>
                                <td class="fw-bold">${p.name}</td>
                                <td>${p.category}</td>
                                <td class="text-center">${p.stock}</td>
                                <td class="text-end">${p.price_sale.toLocaleString()} MT</td>
                                <td class="text-end fw-bold">${(p.price_sale * p.stock).toLocaleString()} MT</td>
                            </tr>
                        `).join('')}
                    </tbody>
                    <tfoot>
                        <tr class="table-light">
                            <th colspan="5" class="text-end">Valor Total de Inventário:</th>
                            <th class="text-end fs-5 text-danger">${products.reduce((acc, p) => acc + (p.price_sale * p.stock), 0).toLocaleString()} MT</th>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;

        App.showModal("Relatório de Stock", content, `
            <button class="btn btn-secondary no-print" data-bs-dismiss="modal">Fechar</button>
            <button class="btn btn-danger no-print" onclick="window.print()"><i class="fas fa-print me-2"></i>Imprimir PDF</button>
        `);
    }
};
