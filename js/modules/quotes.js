window.QuotesModule = {
    cart: [],

    async render() {
        const quotes = DB.get("quotes") || [];
        const products = DB.get("products") || [];
        const clients = DB.get("clients") || [];
        const config = DB.get("config");

        return `
            <div class="row g-4">
                <!-- Left: Quote Creation -->
                <div class="col-lg-8">
                    <div class="card p-4 border-0 mb-4 h-100">
                        <div class="d-flex justify-content-between align-items-center mb-4">
                            <h5 class="fw-bold m-0"><i class="fas fa-plus-circle text-danger me-2"></i> Nova Cotação</h5>
                            <span class="badge bg-light text-dark px-3 py-2">IVA Configurado: ${config.iva_percent}%</span>
                        </div>

                        <div class="row g-3 mb-4">
                            <div class="col-md-7">
                                <label class="form-label small fw-bold text-uppercase">Selecionar Cliente</label>
                                <select class="form-select form-select-lg border-0 bg-light shadow-none" id="quoteClient">
                                    <option value="">-- Escolher Cliente --</option>
                                    ${clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                                </select>
                            </div>
                            <div class="col-md-5">
                                <label class="form-label small fw-bold text-uppercase">Data de Emissão</label>
                                <input type="date" class="form-control form-select-lg border-0 bg-light shadow-none" id="quoteDate" value="${new Date().toISOString().split('T')[0]}">
                            </div>
                        </div>

                        <div class="table-responsive">
                            <table class="table table-hover align-middle border-0 mb-0">
                                <thead class="small text-muted text-uppercase">
                                    <tr>
                                        <th class="border-0">Item / Descrição</th>
                                        <th class="border-0 text-center">P. Unit</th>
                                        <th class="border-0 text-center">Qtd</th>
                                        <th class="border-0 text-end">Subtotal</th>
                                        <th class="border-0"></th>
                                    </tr>
                                </thead>
                                <tbody id="quoteCartItems" class="border-top-0">
                                    <!-- Dynamic Cart Items -->
                                </tbody>
                            </table>
                        </div>
                        
                        <div id="emptyCartMsg" class="text-center py-5">
                            <div class="text-muted opacity-25 mb-3"><i class="fas fa-shopping-basket fa-3x"></i></div>
                            <p class="text-muted small">Adicione produtos para começar a cotação.</p>
                        </div>
                    </div>
                </div>

                <!-- Right: Totals & Product Picker -->
                <div class="col-lg-4">
                    <div class="card p-4 border-0 mb-4 bg-dark text-white shadow-lg">
                        <h6 class="text-uppercase fw-bold text-white-50 mb-4 ls-1">Resumo da Cotação</h6>
                        
                        <div class="d-flex justify-content-between mb-2">
                            <span class="text-white-50">Subtotal:</span>
                            <span id="quoteSubtotal">0,00 MZN</span>
                        </div>
                        <div class="d-flex justify-content-between mb-4">
                            <span class="text-white-50">IVA (${config.iva_percent}%):</span>
                            <span id="quoteIVA">0,00 MZN</span>
                        </div>
                        
                        <hr class="border-white opacity-10">
                        
                        <div class="d-flex justify-content-between align-items-end mb-4">
                            <span class="text-white fw-bold">TOTAL GERAL:</span>
                            <h2 class="m-0 fw-bold text-danger" id="quoteTotal">0,00 MZN</h2>
                        </div>

                        <button class="btn btn-primary w-100 py-3 fw-bold" onclick="window.QuotesModule.generateQuote()">
                            <i class="fas fa-check-double me-2"></i> GERAR COTAÇÃO
                        </button>
                    </div>

                    <div class="card p-4 border-0">
                        <h6 class="fw-bold mb-3">Pesquisar Itens</h6>
                        <div class="input-group mb-3 bg-light rounded-pill px-3">
                            <span class="input-group-text bg-transparent border-0 text-muted"><i class="fas fa-search"></i></span>
                            <input type="text" class="form-control bg-transparent border-0 shadow-none py-2" placeholder="ID ou Nome do produto..." onkeyup="window.QuotesModule.filterProducts(this.value)">
                        </div>
                        <div class="list-group list-group-flush" id="productPicker" style="max-height: 250px; overflow-y: auto;">
                            ${products.map(p => `
                                <button type="button" class="list-group-item list-group-item-action border-0 px-0 d-flex justify-content-between align-items-center py-2" 
                                    onclick="window.QuotesModule.addToCart('${p.id}')">
                                    <div>
                                        <div class="fw-bold small">${p.name}</div>
                                        <small class="text-muted">${p.sku} | ${p.price_sale.toLocaleString()} MZN</small>
                                    </div>
                                    <i class="fas fa-plus-circle text-primary opacity-50"></i>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>

            <!-- History Section -->
            <div class="card p-4 border-0 mt-5">
                <h5 class="fw-bold mb-4">Histórico de Cotações</h5>
                <div class="table-responsive">
                    <table class="table table-hover align-middle">
                        <thead class="text-muted small text-uppercase">
                            <tr>
                                <th class="border-0">Documento</th>
                                <th class="border-0">Cliente</th>
                                <th class="border-0">Data</th>
                                <th class="border-0">Total</th>
                                <th class="border-0">Estado</th>
                                <th class="border-0 text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody class="border-top-0">
                            ${quotes.sort((a, b) => new Date(b.date) - new Date(a.date)).map(q => `
                                <tr class="border-1 border-light">
                                    <td><span class="badge bg-light text-dark fw-bold border">${q.id}</span></td>
                                    <td class="fw-medium">${clients.find(c => c.id === q.client_id)?.name || 'Particular'}</td>
                                    <td class="text-muted small">${new Date(q.date).toLocaleDateString()}</td>
                                    <td class="fw-bold">${q.total.toLocaleString()} MZN</td>
                                    <td>
                                        <span class="badge rounded-pill ${q.status === 'Aprovada' ? 'bg-success' : 'bg-warning'} px-3">
                                            ${q.status}
                                        </span>
                                    </td>
                                    <td class="text-center">
                                        <div class="d-flex justify-content-center gap-1">
                                            <button class="btn btn-sm btn-light py-2" onclick="window.QuotesModule.printQuote('${q.id}')">
                                                <i class="fas fa-print text-primary"></i>
                                            </button>
                                            ${q.status === 'Pendente' ? `
                                                <button class="btn btn-sm btn-light py-2" onclick="window.QuotesModule.approveQuote('${q.id}')">
                                                    <i class="fas fa-check-circle text-success"></i>
                                                </button>
                                            ` : ''}
                                            <button class="btn btn-sm btn-light py-2" onclick="window.QuotesModule.deleteQuote('${q.id}')">
                                                <i class="fas fa-trash text-danger"></i>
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

    afterRender() {
        this.updateCartUI();
    },

    addToCart(productId) {
        const products = DB.get("products") || [];
        const product = products.find(p => p.id === productId);

        if (product) {
            const existing = this.cart.find(i => i.id === productId);
            if (existing) {
                existing.qty++;
            } else {
                this.cart.push({ ...product, qty: 1 });
            }
            this.updateCartUI();
        }
    },

    updateCartUI() {
        const tbody = document.getElementById('quoteCartItems');
        const emptyMsg = document.getElementById('emptyCartMsg');
        if (!tbody) return;

        if (this.cart.length === 0) {
            emptyMsg.classList.remove('d-none');
            tbody.innerHTML = '';
        } else {
            emptyMsg.classList.add('d-none');
            tbody.innerHTML = this.cart.map((item, idx) => `
                <tr class="border-bottom border-light">
                    <td>
                        <div class="fw-bold">${item.name}</div>
                        <small class="text-muted">${item.sku}</small>
                    </td>
                    <td class="text-center">${item.price_sale.toLocaleString()} MZN</td>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm rounded-pill overflow-hidden border">
                            <button class="btn btn-light px-3" onclick="window.QuotesModule.updateQty(${idx}, -1)">-</button>
                            <span class="btn btn-white disabled border-start border-end fw-bold px-3">${item.qty}</span>
                            <button class="btn btn-light px-3" onclick="window.QuotesModule.updateQty(${idx}, 1)">+</button>
                        </div>
                    </td>
                    <td class="text-end fw-bold">${(item.price_sale * item.qty).toLocaleString()} MZN</td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-link text-danger" onclick="window.QuotesModule.removeFromCart(${idx})">
                            <i class="fas fa-times"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
        this.calculateTotals();
    },

    updateQty(idx, delta) {
        this.cart[idx].qty += delta;
        if (this.cart[idx].qty <= 0) {
            this.cart.splice(idx, 1);
        }
        this.updateCartUI();
    },

    removeFromCart(idx) {
        this.cart.splice(idx, 1);
        this.updateCartUI();
    },

    calculateTotals() {
        const config = DB.get("config");
        const subtotal = this.cart.reduce((acc, item) => acc + (item.price_sale * item.qty), 0);
        const iva = subtotal * (config.iva_percent / 100);
        const total = subtotal + iva;

        document.getElementById('quoteSubtotal').textContent = subtotal.toLocaleString() + ' MZN';
        document.getElementById('quoteIVA').textContent = iva.toLocaleString() + ' MZN';
        document.getElementById('quoteTotal').textContent = total.toLocaleString() + ' MZN';
    },

    async generateQuote() {
        const clientId = document.getElementById('quoteClient').value;
        const date = document.getElementById('quoteDate').value;
        const config = DB.get("config");

        if (this.cart.length === 0) return alert("Adicione produtos ao carrinho!");

        const subtotal = this.cart.reduce((acc, item) => acc + (item.price_sale * item.qty), 0);
        const iva = subtotal * (config.iva_percent / 100);
        const total = subtotal + iva;

        const newQuote = {
            id: 'QT-' + Date.now().toString().slice(-6),
            client_id: clientId,
            items: [...this.cart],
            subtotal,
            iva_percent: config.iva_percent,
            total,
            status: 'Pendente',
            date: date || new Date().toISOString()
        };

        const quotes = DB.get("quotes") || [];
        quotes.push(newQuote);
        await DB.save("quotes", quotes);

        this.cart = [];
        App.loadPage('quotes');
        alert("Cotação gerada com sucesso!");
    },

    printQuote(quoteId) {
        const quotes = DB.get("quotes") || [];
        const quote = quotes.find(q => q.id === quoteId);
        const config = DB.get("config");
        const clients = DB.get("clients") || [];
        const client = clients.find(c => c.id === quote.client_id) || { name: 'Particular', nuit: '---' };

        const quoteHtml = `
            <div class="doc-container">
                <div class="doc-header">
                    <div class="doc-logo">
                        <img src="assets/logo.png" onerror="this.src='https://via.placeholder.com/150x60?text=Mobconcerts'">
                    </div>
                    <div class="doc-company-info">
                        <div>+258 84 5905 969 | +258 87 5905 969</div>
                        <div>${config.company.email}</div>
                        <div>Cidade da Beira ( BAIXA )</div>
                    </div>
                </div>

                <div class="doc-separator">
                    <span class="doc-type">COTAÇÃO</span>
                </div>

                <div class="doc-info-grid">
                    <div class="doc-box border-0 bg-light p-4 rounded">
                        <div class="fw-bold mb-2 text-uppercase small text-muted">Exmo Sr(a):</div>
                        <div class="h5 m-0 fw-bold">${client.name}</div>
                        <div class="small mt-1">Nuit: ${client.nuit || '---'}</div>
                    </div>
                    <div class="doc-box border-0 bg-light p-4 rounded">
                        <div class="fw-bold mb-2 text-uppercase small text-muted">Data de entrega:</div>
                        <div class="h5 m-0 fw-bold">${new Date(quote.date).toLocaleDateString()}</div>
                        <div class="small mt-1">Validade: 15 dias</div>
                    </div>
                </div>

                <table class="doc-table">
                    <thead>
                        <tr>
                            <th style="width: 50px">Item</th>
                            <th>Descrição</th>
                            <th class="text-center">Qty</th>
                            <th class="text-end">P. Unit</th>
                            <th class="text-end">Sub total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${quote.items.map((item, idx) => `
                            <tr>
                                <td>${idx + 1}</td>
                                <td>${item.name} - ${item.sku}</td>
                                <td class="text-center">${item.qty}</td>
                                <td class="text-end">${item.price_sale.toLocaleString()} MZN</td>
                                <td class="text-end">${(item.price_sale * item.qty).toLocaleString()} MZN</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                <div class="doc-totals">
                    <div class="mb-2">
                        <span>Sub Total:</span>
                        <span>${quote.subtotal.toLocaleString()} MZN</span>
                    </div>
                    <div class="mb-3">
                        <span>IVA ${quote.iva_percent}%:</span>
                        <span>${(quote.total - quote.subtotal).toLocaleString()} MZN</span>
                    </div>
                    <div class="fw-bold fs-4 border-top mt-2 pt-3 text-danger">
                        <span>Valor Total:</span>
                        <span>${quote.total.toLocaleString()} MZN</span>
                    </div>
                </div>

                <div class="text-center mt-5 pt-5">
                    <p class="fst-italic opacity-75">Gratos pela preferência!</p>
                </div>

                <div class="doc-footer mt-5 pt-4 border-top border-2 border-dark">
                    <div class="doc-footer-meta">
                        <div><i class="fas fa-phone me-1"></i> ${config.company.phone}</div>
                        <div><i class="fas fa-envelope me-1"></i> ${config.company.email}</div>
                    </div>
                    <div class="text-center small">
                        Cidade da beira, Mercado Maquinino<br>
                        <strong>Mobconcerts & Soluções, Lda</strong>
                    </div>
                    <div class="doc-logo">
                        <img src="assets/logo.png" style="height: 40px" onerror="this.src='https://via.placeholder.com/100x30?text=Logo'">
                    </div>
                </div>
            </div>
        `;
        const footer = `
            <button class="btn btn-secondary no-print" data-bs-dismiss="modal">Fechar</button>
            <button class="btn btn-danger no-print" onclick="window.print()">
                <i class="fas fa-print"></i> Imprimir Cotação
            </button>
        `;
        App.showModal("Cotação Comercial", quoteHtml, footer);
    },

    async approveQuote(quoteId) {
        let quotes = DB.get("quotes") || [];
        const quoteIdx = quotes.findIndex(q => q.id === quoteId);

        if (quoteIdx > -1 && quotes[quoteIdx].status === 'Pendente') {
            if (confirm("Deseja aprovar esta cotação e gerar a venda/fatura?")) {
                quotes[quoteIdx].status = 'Aprovada';
                await DB.save("quotes", quotes);
                window.SalesModule.convertFromQuote(quotes[quoteIdx]);
            }
        }
    },

    async deleteQuote(id) {
        if (confirm("Deseja remover esta cotação?")) {
            let quotes = DB.get("quotes") || [];
            quotes = quotes.filter(q => q.id !== id);
            await DB.save("quotes", quotes);
            App.loadPage('quotes');
        }
    },

    filterProducts(val) {
        const products = DB.get("products") || [];
        const filtered = products.filter(p => p.name.toLowerCase().includes(val.toLowerCase()) || p.sku.toLowerCase().includes(val.toLowerCase()));
        document.getElementById('productPicker').innerHTML = filtered.map(p => `
            <button type="button" class="list-group-item list-group-item-action border-0 px-0 d-flex justify-content-between align-items-center py-2" 
                onclick="window.QuotesModule.addToCart('${p.id}')">
                <div>
                    <div class="fw-bold small">${p.name}</div>
                    <small class="text-muted">${p.sku} | ${p.price_sale.toLocaleString()} MZN</small>
                </div>
                <i class="fas fa-plus-circle text-primary opacity-50"></i>
            </button>
        `).join('');
    }
};
