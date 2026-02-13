window.ClientsModule = {
    async render() {
        const clients = DB.get("clients") || [];
        return `
            <div class="card p-4 border-0">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 class="m-0 fw-bold">Gestão de Clientes</h4>
                        <small class="text-muted">Directório completo de parceiros e clientes</small>
                    </div>
                    <button class="btn btn-primary d-flex align-items-center gap-2" onclick="App.modules.clients.showCreateModal()">
                        <i class="fas fa-user-plus"></i> Novo Cliente
                    </button>
                </div>

                <div class="table-responsive">
                    <table class="table table-hover align-middle border-0">
                        <thead class="text-muted small text-uppercase">
                            <tr>
                                <th class="border-0 px-3">Nome / Empresa</th>
                                <th class="border-0">Contacto</th>
                                <th class="border-0">NUIT</th>
                                <th class="border-0">Localização</th>
                                <th class="border-0 text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody class="border-top-0">
                            ${clients.map(c => `
                                <tr class="border-1 border-light">
                                    <td class="px-3">
                                        <div class="d-flex align-items-center">
                                            <div class="rounded-circle bg-light d-flex align-items-center justify-content-center me-3" style="width: 40px; height: 40px;">
                                                <i class="fas fa-building text-secondary shadow-sm"></i>
                                            </div>
                                            <div>
                                                <div class="fw-bold text-dark">${c.name}</div>
                                                <small class="text-muted">${c.email || 'Sem email'}</small>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="fw-medium">${c.phone}</td>
                                    <td>
                                        <span class="badge bg-light text-dark fw-normal py-2 px-3">${c.nuit || '---'}</span>
                                    </td>
                                    <td>
                                        <div class="small text-muted text-truncate" style="max-width: 150px;">
                                            <i class="fas fa-map-marker-alt me-1 opacity-50"></i> ${c.address}
                                        </div>
                                    </td>
                                    <td class="text-center">
                                        <div class="d-flex justify-content-center gap-1">
                                            <button class="btn btn-sm btn-light border-0 py-2 px-3" onclick="App.modules.clients.showEditModal('${c.id}')">
                                                <i class="fas fa-pen text-primary small"></i>
                                            </button>
                                            <button class="btn btn-sm btn-light border-0 py-2 px-3" onclick="App.modules.clients.deleteClient('${c.id}')">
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
        const clients = DB.get("clients") || [];
        const client = clients.find(c => c.id === id);
        if (client) {
            this.renderModal(client);
        }
    },

    renderModal(client = null) {
        const isEdit = !!client;
        const form = `
            <form id="clientForm">
                <input type="hidden" name="id" value="${client ? client.id : ''}">
                <div class="row g-3">
                    <div class="col-md-12">
                        <label class="form-label small fw-bold">Nome do Cliente / Empresa</label>
                        <input type="text" class="form-control" name="name" value="${client ? client.name : ''}" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label small fw-bold">Telefone</label>
                        <input type="text" class="form-control" name="phone" value="${client ? client.phone : ''}" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label small fw-bold">Email</label>
                        <input type="email" class="form-control" name="email" value="${client ? client.email : ''}">
                    </div>
                    <div class="col-md-6">
                        <label class="form-label small fw-bold">NUIT</label>
                        <input type="text" class="form-control" name="nuit" value="${client ? client.nuit : ''}">
                    </div>
                    <div class="col-md-12">
                        <label class="form-label small fw-bold">Endereço</label>
                        <textarea class="form-control" name="address" rows="2">${client ? client.address : ''}</textarea>
                    </div>
                </div>
            </form>
        `;
        const footer = `
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
            <button type="button" class="btn btn-primary" onclick="App.modules.clients.saveClient()">${isEdit ? 'Atualizar' : 'Salvar'} Cliente</button>
        `;
        App.showModal(isEdit ? "Editar Cliente" : "Adicionar Novo Cliente", form, footer);
    },

    async saveClient() {
        const form = document.getElementById('clientForm');
        if (!form) return;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        let clients = DB.get("clients") || [];

        if (data.id) {
            const idx = clients.findIndex(c => c.id === data.id);
            if (idx > -1) clients[idx] = data;
        } else {
            data.id = 'c' + Date.now();
            clients.push(data);
        }
        await DB.save("clients", clients);

        const modal = bootstrap.Modal.getInstance(document.getElementById('globalModal'));
        if (modal) modal.hide();
        App.loadPage('clients');
    },

    async deleteClient(id) {
        if (confirm("Tem certeza que deseja remover este cliente?")) {
            let clients = DB.get("clients") || [];
            clients = clients.filter(c => c.id !== id);
            await DB.save("clients", clients);
            App.loadPage('clients');
        }
    }
};
