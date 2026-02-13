window.ProductsModule = {
    async render() {
        const products = DB.get("products") || [];
        return `
            <div class="card p-4 border-0">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 class="m-0 fw-bold">Inventário Pro</h4>
                        <small class="text-muted">Gestão completa de stock e categorias</small>
                    </div>
                    <button class="btn btn-primary d-flex align-items-center gap-2" onclick="App.modules.products.showCreateModal()">
                        <i class="fas fa-plus"></i> Novo Produto
                    </button>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle border-0">
                        <thead class="text-muted small text-uppercase">
                            <tr>
                                <th class="border-0 px-3">Código/SKU</th>
                                <th class="border-0">Produto</th>
                                <th class="border-0">Categoria</th>
                                <th class="border-0">Preço</th>
                                <th class="border-0">Em Stock</th>
                                <th class="border-0 text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody class="border-top-0">
                            ${products.map(p => `
                                <tr class="border-1 border-light">
                                    <td class="px-3">
                                        <span class="badge bg-light text-dark fw-medium py-2 px-3">${p.sku}</span>
                                    </td>
                                    <td>
                                        <div class="fw-bold text-dark">${p.name}</div>
                                        <div class="small text-muted text-truncate" style="max-width: 200px;">${p.description}</div>
                                    </td>
                                    <td>
                                        <span class="badge bg-light text-secondary fw-normal py-2 px-3">${p.category}</span>
                                    </td>
                                    <td class="fw-bold text-dark">${p.price_sale.toLocaleString()} MZN</td>
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="progress flex-grow-1" style="height: 6px; min-width: 60px;">
                                                <div class="progress-bar ${p.stock <= 5 ? 'bg-danger' : 'bg-success'}" 
                                                     style="width: ${Math.min(p.stock * 10, 100)}%"></div>
                                            </div>
                                            <span class="fw-bold ${p.stock <= 5 ? 'text-danger' : 'text-success'}">${p.stock}</span>
                                        </div>
                                    </td>
                                    <td class="text-center">
                                        <div class="d-flex justify-content-center gap-1">
                                            <button class="btn btn-sm btn-light border-0 py-2 px-3" onclick="App.modules.products.showEditModal('${p.id}')" title="Editar">
                                                <i class="fas fa-pen text-primary small"></i>
                                            </button>
                                            <button class="btn btn-sm btn-light border-0 py-2 px-3" onclick="App.modules.products.deleteProduct('${p.id}')" title="Eliminar">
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

    showCreateModal() {
        this.renderModal();
    },

    showEditModal(id) {
        const products = DB.get("products") || [];
        const product = products.find(p => p.id === id);
        if (product) {
            this.renderModal(product);
        }
    },

    renderModal(product = null) {
        const isEdit = !!product;
        const form = `
            <form id="productForm">
                <input type="hidden" name="id" value="${product ? product.id : ''}">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label small fw-bold">Nome do Produto</label>
                        <input type="text" class="form-control" name="name" value="${product ? product.name : ''}" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label small fw-bold">SKU / Código</label>
                        <input type="text" class="form-control" name="sku" value="${product ? product.sku : ''}" required>
                    </div>
                    <div class="col-md-12">
                        <label class="form-label small fw-bold">Descrição</label>
                        <textarea class="form-control" name="description" rows="2">${product ? product.description : ''}</textarea>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-bold">Preço Custo</label>
                        <input type="number" class="form-control" name="price_cost" value="${product ? product.price_cost : ''}" required>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-bold">Preço Venda</label>
                        <input type="number" class="form-control" name="price_sale" value="${product ? product.price_sale : ''}" required>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label small fw-bold">Stock ${isEdit ? 'Atual' : 'Inicial'}</label>
                        <input type="number" class="form-control" name="stock" value="${product ? product.stock : ''}" required>
                    </div>
                    <div class="col-md-12">
                        <label class="form-label small fw-bold">Categoria</label>
                        <select class="form-select" name="category">
                            ${['Áudio', 'Iluminação', 'Vídeo', 'Acessórios', 'Outros'].map(cat => `
                                <option value="${cat}" ${product && product.category === cat ? 'selected' : ''}>${cat}</option>
                            `).join('')}
                        </select>
                    </div>
                </div>
            </form>
        `;
        const footer = `
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
            <button type="button" class="btn btn-primary" onclick="App.modules.products.saveProduct()">${isEdit ? 'Atualizar' : 'Salvar'} Produto</button>
        `;
        App.showModal(isEdit ? "Editar Produto" : "Adicionar Novo Produto", form, footer);
    },

    async saveProduct() {
        const form = document.getElementById('productForm');
        if (!form) return;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        let products = DB.get("products") || [];

        data.price_sale = parseFloat(data.price_sale);
        data.price_cost = parseFloat(data.price_cost);
        data.stock = parseInt(data.stock);

        if (data.id) {
            const idx = products.findIndex(p => p.id === data.id);
            if (idx > -1) products[idx] = data;
        } else {
            data.id = 'p' + Date.now();
            products.push(data);
        }

        await DB.save("products", products);

        const modal = bootstrap.Modal.getInstance(document.getElementById('globalModal'));
        if (modal) modal.hide();
        App.loadPage('products');
    },

    async deleteProduct(id) {
        if (confirm("Tem certeza que deseja remover este produto?")) {
            let products = DB.get("products") || [];
            products = products.filter(p => p.id !== id);
            await DB.save("products", products);
            App.loadPage('products');
        }
    }
};
