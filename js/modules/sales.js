window.SalesModule = {
    render() {
        const sales = DB.get("sales") || [];
        const clients = DB.get("clients") || [];

        return `
            <div class="card p-4 border-0">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 class="m-0 fw-bold">Histórico de Vendas</h4>
                        <small class="text-muted">Controlo total de faturação e recibos</small>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle border-0">
                        <thead class="text-muted small text-uppercase">
                            <tr>
                                <th class="border-0 px-3">Fatura No</th>
                                <th class="border-0">Cliente</th>
                                <th class="border-0">Data</th>
                                <th class="border-0">Total</th>
                                <th class="border-0">Pagamento</th>
                                <th class="border-0 text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody class="border-top-0">
                            ${sales.sort((a, b) => new Date(b.date) - new Date(a.date)).map(s => `
                                <tr class="border-1 border-light">
                                    <td class="px-3">
                                        <span class="badge bg-light text-dark fw-bold border">${s.id}</span>
                                    </td>
                                    <td>
                                        <div class="fw-bold text-dark">${clients.find(c => c.id === s.client_id)?.name || 'Particular'}</div>
                                    </td>
                                    <td class="text-muted small">${new Date(s.date).toLocaleDateString()}</td>
                                    <td class="fw-bold fs-6">${s.total.toLocaleString()} MZN</td>
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <span class="rounded-circle bg-success" style="width: 8px; height: 8px;"></span>
                                            <span class="small fw-medium text-success">Pago</span>
                                        </div>
                                    </td>
                                    <td class="text-center">
                                        <div class="d-flex justify-content-center gap-1">
                                            <button class="btn btn-sm btn-light border-0 py-2 px-3" onclick="window.SalesModule.viewInvoice('${s.id}')" title="Ver Fatura">
                                                <i class="fas fa-file-invoice-dollar text-primary"></i>
                                            </button>
                                            <button class="btn btn-sm btn-light border-0 py-2 px-3" onclick="window.SalesModule.deleteSale('${s.id}')" title="Eliminar">
                                                <i class="fas fa-trash text-danger small"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    convertFromQuote(quote) {
        const sales = DB.get("sales") || [];
        const newSale = {
            ...quote,
            id: 'INV-' + Date.now().toString().slice(-6),
            status: 'Pago',
            date: new Date().toISOString()
        };
        sales.push(newSale);
        DB.save("sales", sales);

        // Update stock
        let products = DB.get("products") || [];
        newSale.items.forEach(item => {
            const pIdx = products.findIndex(p => p.id === item.id);
            if (pIdx > -1) {
                products[pIdx].stock -= item.qty;
            }
        });
        DB.save("products", products);

        App.loadPage('sales');
        alert("Fatura gerada com sucesso!");
    },

    viewInvoice(saleId) {
        const sales = DB.get("sales") || [];
        const sale = sales.find(s => s.id === saleId);
        const config = DB.get("config");
        const clients = DB.get("clients") || [];
        const client = clients.find(c => c.id === sale.client_id) || { name: 'Particular', nuit: '---', address: '---', phone: '---' };

        const invoiceHtml = `
            <div class="doc-container">
                <div class="doc-header">
                    <div class="doc-logo">
                        <img src="assets/logo.png" onerror="this.src='https://via.placeholder.com/150x60?text=Mobconcerts'">
                    </div>
                    <div class="doc-company-info">
                        <div class="fw-bold fs-5">${config.company.name}</div>
                        <div>Cel: ${config.company.phone}</div>
                        <div>Email: ${config.company.email}</div>
                        <div>Cidade da Beira | Nuit: 400 456 789</div>
                    </div>
                </div>

                <div class="doc-separator">
                    <span class="doc-type">FATURA RECIBO</span>
                </div>

                <div class="doc-info-grid">
                    <div class="doc-box border-0 bg-light p-4 rounded shadow-sm">
                        <div class="fw-bold mb-2 text-uppercase small text-muted">Dados do Cliente:</div>
                        <div class="h5 m-0 fw-bold text-dark">${client.name}</div>
                        <div class="small mt-2"><i class="fas fa-id-card me-2 opacity-50"></i>Nuit: ${client.nuit || '---'}</div>
                        <div class="small"><i class="fas fa-phone me-2 opacity-50"></i>Tel: ${client.phone}</div>
                        <div class="small text-truncate"><i class="fas fa-map-marker-alt me-2 opacity-50"></i>${client.address}</div>
                    </div>
                    <div class="doc-box border-0 bg-light p-4 rounded shadow-sm">
                        <div class="d-flex justify-content-between mb-2">
                            <span class="small fw-bold text-muted text-uppercase">Fatura No:</span>
                            <span class="badge bg-danger">${sale.id}</span>
                        </div>
                        <div class="d-flex justify-content-between mb-2">
                            <span class="small fw-bold text-muted text-uppercase">Data:</span>
                            <span class="fw-bold">${new Date(sale.date).toLocaleDateString()}</span>
                        </div>
                        <div class="d-flex justify-content-between">
                            <span class="small fw-bold text-muted text-uppercase">Estado:</span>
                            <span class="text-success fw-bold">LIQUIDADO</span>
                        </div>
                    </div>
                </div>

                <table class="doc-table mt-4">
                    <thead>
                        <tr>
                            <th style="width: 50px">Item</th>
                            <th>Designação</th>
                            <th class="text-center">Qtd</th>
                            <th class="text-end">Preço Unit</th>
                            <th class="text-end">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sale.items.map((item, idx) => `
                            <tr>
                                <td>${idx + 1}</td>
                                <td><div class="fw-bold">${item.name}</div><small class="text-muted">${item.sku}</small></td>
                                <td class="text-center">${item.qty}</td>
                                <td class="text-end">${item.price_sale.toLocaleString()} MZN</td>
                                <td class="text-end fw-bold">${(item.price_sale * item.qty).toLocaleString()} MZN</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                <div class="doc-totals mt-5">
                    <div class="d-flex justify-content-between py-1 border-bottom border-light">
                        <span class="text-muted">Subtotal:</span>
                        <span class="fw-medium">${sale.subtotal.toLocaleString()} MZN</span>
                    </div>
                    <div class="d-flex justify-content-between py-1 border-bottom border-light">
                        <span class="text-muted">IVA (${sale.iva_percent}%):</span>
                        <span class="fw-medium">${(sale.total - sale.subtotal).toLocaleString()} MZN</span>
                    </div>
                    <div class="d-flex justify-content-between py-3 mt-2 border-top border-dark border-2">
                        <span class="h5 m-0 fw-bold">TOTAL A PAGAR:</span>
                        <span class="h4 m-0 fw-bold text-danger">${sale.total.toLocaleString()} MZN</span>
                    </div>
                </div>

                <div class="row mt-5 pt-5">
                    <div class="col-6 text-center">
                        <div style="height: 60px"></div>
                        <div class="border-top mx-auto" style="width: 200px">ASSINATURA CLIENTE</div>
                    </div>
                    <div class="col-6 text-center">
                        <div class="mb-2">
                            <img src="assets/logo.png" style="height: 40px; opacity: 0.3" onerror="this.src=''">
                        </div>
                        <div class="border-top mx-auto" style="width: 200px">AUTO-FACTURAÇÃO</div>
                    </div>
                </div>

                <div class="doc-footer mt-5 pt-4 border-top border-light">
                   <div class="text-center w-100 opacity-50 small">
                        Obrigado pela sua preferência! O material levantado não é sujeito a devoluções.<br>
                        <strong>Mobconcerts & Soluções, Lda</strong>
                   </div>
                </div>
            </div>
        `;
        const footer = `
            <button class="btn btn-secondary no-print" data-bs-dismiss="modal">Fechar</button>
            <button class="btn btn-danger no-print" onclick="window.print()">
                <i class="fas fa-print me-2"></i> Imprimir Fatura
            </button>
        `;
        App.showModal("Visualização de Documento", invoiceHtml, footer);
    },

    deleteSale(id) {
        if (confirm("Deseja eliminar este registo de venda? (Atenção: Não repõe o stock automaticamente)")) {
            let sales = DB.get("sales") || [];
            sales = sales.filter(s => s.id !== id);
            DB.save("sales", sales);
            App.loadPage('sales');
        }
    }
};
