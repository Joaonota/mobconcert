window.SalesModule = {
    cart: [],

    async render() {
        const sales = DB.get("sales") || [];
        const products = DB.get("products") || [];
        const clients = DB.get("clients") || [];
        const config = DB.get("config");

        return `
            <div class="row g-4 mb-5">
                <!-- Left: Sale Creation (POS) -->
                <div class="col-lg-8">
                    <div class="card p-4 border-0 h-100">
                        <div class="d-flex justify-content-between align-items-center mb-4">
                            <h5 class="fw-bold m-0 text-danger"><i class="fas fa-shopping-cart me-2"></i> Ponto de Venda (POS)</h5>
                            <span class="badge bg-light text-dark px-3 py-2 fw-medium border small">Modo: Venda Direta</span>
                        </div>

                        <div class="row g-3 mb-4">
                            <div class="col-md-7">
                                <label class="form-label small fw-bold text-uppercase opacity-75">Cliente (Opcional)</label>
                                <select class="form-select form-select-lg border-0 bg-light shadow-none" id="saleClient">
                                    <option value="">-- Cliente Casual / Particular --</option>
                                    ${clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                                </select>
                            </div>
                            <div class="col-md-5">
                                <label class="form-label small fw-bold text-uppercase opacity-75">Data da Venda</label>
                                <input type="date" class="form-control form-select-lg border-0 bg-light shadow-none" id="saleDate" value="${new Date().toISOString().split('T')[0]}">
                            </div>
                        </div>

                        <div class="table-responsive">
                            <table class="table table-hover align-middle border-0 mb-0">
                                <thead class="small text-muted text-uppercase">
                                    <tr>
                                        <th class="border-0">Item / Serviço</th>
                                        <th class="border-0 text-center">P. Unit</th>
                                        <th class="border-0 text-center" style="width: 120px;">Qtd</th>
                                        <th class="border-0 text-end">Subtotal</th>
                                        <th class="border-0"></th>
                                    </tr>
                                </thead>
                                <tbody id="saleCartItems" class="border-top-0">
                                    <!-- Dynamic Cart Items -->
                                </tbody>
                            </table>
                        </div>
                        
                        <div id="saleEmptyCartMsg" class="text-center py-5">
                            <div class="text-muted opacity-25 mb-3"><i class="fas fa-cash-register fa-3x"></i></div>
                            <p class="text-muted small">Registo de venda vazio. Comece a adicionar produtos.</p>
                        </div>
                    </div>
                </div>

                <!-- Right: Totals & Product Picker -->
                <div class="col-lg-4">
                    <div class="card p-4 border-0 mb-4 bg-danger text-white shadow-lg overflow-hidden position-relative" style="min-height: 250px;">
                        <i class="fas fa-receipt position-absolute opacity-10" style="font-size: 10rem; right: -20px; bottom: -20px;"></i>
                        
                        <div class="position-relative z-1">
                            <h6 class="text-uppercase fw-bold text-white-50 mb-4 ls-1">Resumo do Pagamento</h6>
                            
                            <div class="d-flex justify-content-between mb-2">
                                <span class="text-white-50">Subtotal:</span>
                                <span id="saleSubtotal" class="fw-medium">0,00 MZN</span>
                            </div>
                            <div class="d-flex justify-content-between mb-4">
                                <span class="text-white-50">IVA (${config.iva_percent}%):</span>
                                <span id="saleIVA" class="fw-medium">0,00 MZN</span>
                            </div>
                            
                            <hr class="border-white opacity-20">
                            
                            <div class="d-flex justify-content-between align-items-end mb-4">
                                <span class="text-white fw-bold">TOTAL A RECEBER:</span>
                                <h2 class="m-0 fw-bold" id="saleTotal">0,00 MZN</h2>
                            </div>

                            <button class="btn btn-white w-100 py-3 fw-bold text-danger bg-white border-0 shadow-lg" onclick="window.SalesModule.processSale()">
                                <i class="fas fa-check-circle me-2"></i> FINALIZAR E ABATER STOCK
                            </button>
                        </div>
                    </div>

                    <div class="card p-4 border-0 shadow-sm">
                        <h6 class="fw-bold mb-3 d-flex align-items-center"><i class="fas fa-search me-2 text-danger small"></i> Pesquisar e Adicionar</h6>
                        <div class="input-group mb-3 bg-light rounded-pill px-3 py-1">
                            <input type="text" class="form-control bg-transparent border-0 shadow-none py-2" placeholder="Digite nome ou código..." onkeyup="window.SalesModule.filterProducts(this.value)">
                        </div>
                        <div class="list-group list-group-flush" id="saleProductPicker" style="max-height: 280px; overflow-y: auto;">
                            ${products.map(p => `
                                <button type="button" class="list-group-item list-group-item-action border-0 px-0 d-flex justify-content-between align-items-center py-2" 
                                    onclick="window.SalesModule.addToCart('${p.id}')">
                                    <div>
                                        <div class="fw-bold small text-dark">${p.name}</div>
                                        <small class="${p.stock <= 5 ? 'text-danger fw-bold' : 'text-muted'}">${p.stock} em stock | ${p.price_sale.toLocaleString()} MT</small>
                                    </div>
                                    <i class="fas fa-plus-circle text-danger opacity-25"></i>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>

            <!-- History Section -->
            <div class="card p-4 border-0 shadow-sm mt-4">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h5 class="fw-bold m-0 text-dark">Vendas Recentes</h5>
                    <div class="badge bg-light text-muted px-3 py-1 fw-normal border">Total: ${sales.length} registos</div>
                </div>
                
                <div class="table-responsive">
                    <table class="table table-hover align-middle border-0">
                        <thead class="text-muted small text-uppercase">
                            <tr>
                                <th class="border-0 px-3">Fatura No</th>
                                <th class="border-0">Cliente</th>
                                <th class="border-0">Data</th>
                                <th class="border-0">Itens</th>
                                <th class="border-0 text-end">Total</th>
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
                                        <div class="fw-bold text-dark">${clients.find(c => c.id === s.client_id)?.name || 'Particular / Casual'}</div>
                                    </td>
                                    <td class="text-muted small">${new Date(s.date).toLocaleDateString()}</td>
                                    <td><span class="small text-muted">${s.items.length} itens</span></td>
                                    <td class="fw-bold fs-6 text-end text-dark">${s.total.toLocaleString()} MZN</td>
                                    <td class="text-center">
                                        <div class="d-flex justify-content-center gap-1">
                                            <button class="btn btn-sm btn-light border-0 py-2 px-3 shadow-none" onclick="window.SalesModule.viewInvoice('${s.id}')" title="Ver Documento">
                                                <i class="fas fa-file-invoice text-primary"></i>
                                            </button>
                                            <button class="btn btn-sm btn-light border-0 py-2 px-3 shadow-none" onclick="window.SalesModule.deleteSale('${s.id}')" title="Anular">
                                                <i class="fas fa-trash text-danger small"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                            ${sales.length === 0 ? '<tr><td colspan="6" class="text-center py-5 text-muted small">Nenhuma venda registada até ao momento.</td></tr>' : ''}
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
            if (product.stock <= 0) {
                alert("Atenção: Produto sem stock disponível!");
                return;
            }

            const existing = this.cart.find(i => i.id === productId);
            if (existing) {
                if (existing.qty >= product.stock) {
                    alert("Atenção: Quantidade máxima em stock atingida!");
                    return;
                }
                existing.qty++;
            } else {
                this.cart.push({ ...product, qty: 1 });
            }
            this.updateCartUI();
        }
    },

    updateCartUI() {
        const tbody = document.getElementById('saleCartItems');
        const emptyMsg = document.getElementById('saleEmptyCartMsg');
        if (!tbody) return;

        if (this.cart.length === 0) {
            emptyMsg.classList.remove('d-none');
            tbody.innerHTML = '';
        } else {
            emptyMsg.classList.add('d-none');
            tbody.innerHTML = this.cart.map((item, idx) => `
                <tr class="border-bottom border-light">
                    <td>
                        <div class="fw-bold text-dark">${item.name}</div>
                        <small class="text-muted">${item.sku}</small>
                    </td>
                    <td class="text-center fw-medium">${item.price_sale.toLocaleString()} MZN</td>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm border rounded-pill overflow-hidden bg-white shadow-sm">
                            <button class="btn btn-white border-0 py-1" onclick="window.SalesModule.updateQty(${idx}, -1)">-</button>
                            <span class="btn btn-white disabled border-start border-end fw-bold py-1 px-3">${item.qty}</span>
                            <button class="btn btn-white border-0 py-1" onclick="window.SalesModule.updateQty(${idx}, 1)">+</button>
                        </div>
                    </td>
                    <td class="text-end fw-bold text-dark">${(item.price_sale * item.qty).toLocaleString()} MZN</td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-link text-danger text-decoration-none" onclick="window.SalesModule.removeFromCart(${idx})">
                            <i class="fas fa-times"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        }
        this.calculateTotals();
    },

    updateQty(idx, delta) {
        const item = this.cart[idx];
        const products = DB.get("products") || [];
        const realProduct = products.find(p => p.id === item.id);

        if (delta > 0 && item.qty >= realProduct.stock) {
            alert("Stock máximo atingido para este item.");
            return;
        }

        item.qty += delta;
        if (item.qty <= 0) {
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

        document.getElementById('saleSubtotal').textContent = subtotal.toLocaleString() + ' MZN';
        document.getElementById('saleIVA').textContent = iva.toLocaleString() + ' MZN';
        document.getElementById('saleTotal').textContent = total.toLocaleString() + ' MZN';
    },

    async processSale() {
        if (this.cart.length === 0) return alert("Carrinho vazio! Adicione produtos para vender.");

        const clientId = document.getElementById('saleClient').value;
        const date = document.getElementById('saleDate').value;
        const config = DB.get("config");

        const subtotal = this.cart.reduce((acc, item) => acc + (item.price_sale * item.qty), 0);
        const iva = subtotal * (config.iva_percent / 100);
        const total = subtotal + iva;

        // 1. Save Sale Record
        const sales = DB.get("sales") || [];
        const newSale = {
            id: 'SL-' + Date.now().toString().slice(-6),
            client_id: clientId,
            items: [...this.cart],
            subtotal,
            iva_percent: config.iva_percent,
            total,
            status: 'Pago',
            date: date || new Date().toISOString()
        };
        sales.push(newSale);
        await DB.save("sales", sales);

        // 2. Abatimento de Stock (CRITICAL)
        let products = DB.get("products") || [];
        this.cart.forEach(item => {
            const pIdx = products.findIndex(p => p.id === item.id);
            if (pIdx > -1) {
                products[pIdx].stock -= item.qty;
            }
        });
        await DB.save("products", products);

        // 3. Cleanup & Feedback
        this.cart = [];
        alert("Venda realizada com sucesso! O stock foi actualizado.");
        App.loadPage('sales');
    },

    filterProducts(val) {
        const products = DB.get("products") || [];
        const filtered = products.filter(p => p.name.toLowerCase().includes(val.toLowerCase()) || p.sku.toLowerCase().includes(val.toLowerCase()));

        const container = document.getElementById('saleProductPicker');
        if (!container) return;

        container.innerHTML = filtered.map(p => `
            <button type="button" class="list-group-item list-group-item-action border-0 px-0 d-flex justify-content-between align-items-center py-2" 
                onclick="window.SalesModule.addToCart('${p.id}')">
                <div>
                    <div class="fw-bold small text-dark">${p.name}</div>
                    <small class="${p.stock <= 5 ? 'text-danger fw-bold' : 'text-muted'}">${p.stock} em stock | ${p.price_sale.toLocaleString()} MT</small>
                </div>
                <i class="fas fa-plus-circle text-danger opacity-25"></i>
            </button>
        `).join('');
    },

    convertFromQuote(quote) {
        // Keeping compatibility with Approve Quote action
        const sales = DB.get("sales") || [];
        const newSale = {
            ...quote,
            id: 'INV-' + Date.now().toString().slice(-6),
            status: 'Pago',
            date: new Date().toISOString()
        };
        sales.push(newSale);
        await DB.save("sales", sales);

        let products = DB.get("products") || [];
        newSale.items.forEach(item => {
            const pIdx = products.findIndex(p => p.id === item.id);
            if (pIdx > -1) {
                products[pIdx].stock -= item.qty;
            }
        });
        await DB.save("products", products);

        App.loadPage('sales');
        alert("Cotação convertida em venda com sucesso!");
    },

    viewInvoice(saleId) {
        const sales = DB.get("sales") || [];
        const sale = sales.find(s => s.id === saleId);
        const config = DB.get("config");
        const clients = DB.get("clients") || [];
        const client = clients.find(c => c.id === sale.client_id) || { name: 'Particular / Casual', nuit: '---', address: '---', phone: '---' };

        const invoiceHtml = `
            <div class="doc-container">
                <div class="doc-header shadow-none mb-4">
                    <div class="doc-logo bg-white p-0">
                        <img src="assets/logo.png" style="height: 70px;" onerror="this.src='https://via.placeholder.com/150x60?text=Mobconcerts'">
                    </div>
                    <div class="doc-company-info text-end">
                        <div class="fw-bold fs-5 text-dark">Mobconcerts & Soluções, Lda</div>
                        <div class="text-muted">Cel: ${config.company.phone}</div>
                        <div class="text-muted">Email: ${config.company.email}</div>
                        <div class="text-muted">Cidade da Beira | Nuit: 400 456 789</div>
                    </div>
                </div>

                <div class="border-top border-bottom border-2 border-danger py-2 mb-4 d-flex justify-content-between align-items-center bg-light px-3 rounded">
                    <span class="fw-bold text-danger text-uppercase h5 m-0">Fatura Recibo</span>
                    <span class="fw-bold text-dark">No: ${sale.id}</span>
                </div>

                <div class="row mb-4 g-4">
                    <div class="col-7">
                        <div class="p-4 rounded-3 border-0 bg-light">
                            <h6 class="text-uppercase small fw-bold text-muted mb-3 ls-1">Faturar A:</h6>
                            <div class="h5 m-0 fw-bold text-dark">${client.name}</div>
                            <div class="mt-2 small"><i class="fas fa-id-card me-2 text-danger"></i>NUIT: ${client.nuit || '---'}</div>
                            <div class="small"><i class="fas fa-map-marker-alt me-2 text-danger"></i>Morada: ${client.address}</div>
                            <div class="small"><i class="fas fa-phone me-2 text-danger"></i>Contacto: ${client.phone}</div>
                        </div>
                    </div>
                    <div class="col-5">
                        <div class="p-4 rounded-3 border-0 bg-light h-100">
                            <h6 class="text-uppercase small fw-bold text-muted mb-3 ls-1">Detalhes:</h6>
                            <div class="d-flex justify-content-between mb-1">
                                <span class="small">Data de Emissão:</span>
                                <span class="fw-bold">${new Date(sale.date).toLocaleDateString()}</span>
                            </div>
                            <div class="d-flex justify-content-between mb-1">
                                <span class="small">Referência:</span>
                                <span class="fw-bold">${sale.id}</span>
                            </div>
                            <div class="d-flex justify-content-between mt-2">
                                <span class="small">Estado:</span>
                                <span class="badge bg-success py-1 px-3 rounded-pill fw-bold">LIQUIDADO</span>
                            </div>
                        </div>
                    </div>
                </div>

                <table class="doc-table table-bordered border-light mt-4">
                    <thead class="bg-dark text-white text-uppercase small">
                        <tr>
                            <th class="py-3 px-3">Item</th>
                            <th class="py-3 px-3">Designação</th>
                            <th class="py-3 px-3 text-center">Qtd</th>
                            <th class="py-3 px-3 text-end">Preço Unit</th>
                            <th class="py-3 px-3 text-end">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sale.items.map((item, idx) => `
                            <tr>
                                <td class="px-3 border-light">${idx + 1}</td>
                                <td class="px-3 border-light"><div class="fw-bold text-dark">${item.name}</div><small class="text-muted">${item.sku}</small></td>
                                <td class="px-3 border-light text-center">${item.qty}</td>
                                <td class="px-3 border-light text-end">${item.price_sale.toLocaleString()} MZN</td>
                                <td class="px-3 border-light text-end fw-bold text-dark">${(item.price_sale * item.qty).toLocaleString()} MZN</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                <div class="row justify-content-end mt-4">
                    <div class="col-5">
                        <div class="p-4 rounded-3 border-0 bg-light shadow-sm">
                            <div class="d-flex justify-content-between py-2 border-bottom border-white">
                                <span class="text-muted">Soma:</span>
                                <span class="fw-bold text-dark">${sale.subtotal.toLocaleString()} MZN</span>
                            </div>
                            <div class="d-flex justify-content-between py-2 border-bottom border-white">
                                <span class="text-muted">IVA (${sale.iva_percent}%):</span>
                                <span class="fw-bold text-dark">${(sale.total - sale.subtotal).toLocaleString()} MZN</span>
                            </div>
                            <div class="d-flex justify-content-between py-3 mt-2">
                                <span class="h5 m-0 fw-bold text-dark">TOTAL PAGO:</span>
                                <span class="h4 m-0 fw-bold text-danger">${sale.total.toLocaleString()} MZN</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row mt-5 pt-4">
                    <div class="col-4 text-center">
                        <div class="border-top mx-auto opacity-50 pt-2" style="width: 80%">ASSINATURA CLIENTE</div>
                    </div>
                    <div class="col-4 text-center">
                        <div class="border-top mx-auto opacity-50 pt-2" style="width: 80%">SISTEMA MOBPRO</div>
                    </div>
                    <div class="col-4 text-center">
                        <div class="mb-2">
                            <img src="assets/logo.png" style="height: 30px; opacity: 0.2; filter: grayscale(1);" onerror="this.src=''">
                        </div>
                        <div class="border-top mx-auto opacity-50 pt-2" style="width: 80%">AUTO-FACTURAÇÃO</div>
                    </div>
                </div>

                <div class="mt-5 pt-4 text-center">
                   <div class="p-3 bg-light rounded-3 text-muted small fst-italic">
                        Obrigado pela sua preferência! O material levantado não é sujeito a devoluções.<br>
                        <strong>Mobconcerts & Soluções, Lda - Beira, Moçambique</strong>
                   </div>
                </div>
            </div>
        `;
        const footer = `
            <button class="btn btn-secondary shadow-none no-print py-2 px-4" data-bs-dismiss="modal">Fechar</button>
            <button class="btn btn-danger shadow-none no-print py-2 px-4" onclick="window.print()">
                <i class="fas fa-print me-2"></i> Imprimir Documento
            </button>
        `;
        App.showModal("Fatura de Venda Directa", invoiceHtml, footer);
    },

    async deleteSale(id) {
        if (confirm("Deseja anular esta venda? (O stock não será reposto automaticamente)")) {
            let sales = DB.get("sales") || [];
            sales = sales.filter(s => s.id !== id);
            await DB.save("sales", sales);
            App.loadPage('sales');
        }
    }
};
