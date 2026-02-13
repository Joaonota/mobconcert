window.RepairsModule = {
    async render() {
        const repairs = DB.get("repairs") || [];
        const clients = DB.get("clients") || [];
        const failures = DB.get("failure_types") || [];

        return `
            <div class="row g-4 mb-5">
                <div class="col-lg-12">
                    <div class="card p-4 border-0">
                        <div class="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h5 class="fw-bold m-0 text-dark"><i class="fas fa-tools text-danger me-2"></i> Gestão de Reparações</h5>
                                <small class="text-muted">Controlo de dispositivos e serviços técnicos</small>
                            </div>
                            <button class="btn btn-primary px-4 py-2" onclick="window.RepairsModule.openNewRepairModal()">
                                <i class="fas fa-plus me-2"></i> Nova Reparação
                            </button>
                        </div>

                        <div class="table-responsive">
                            <table class="table table-hover align-middle border-0">
                                <thead class="text-muted small text-uppercase">
                                    <tr>
                                        <th class="border-0">ID</th>
                                        <th class="border-0">Cliente</th>
                                        <th class="border-0">Dispositivo</th>
                                        <th class="border-0">Problema</th>
                                        <th class="border-0">Preço</th>
                                        <th class="border-0">Estado</th>
                                        <th class="border-0 text-center">Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${repairs.sort((a, b) => new Date(b.date) - new Date(a.date)).map(r => {
            const client = clients.find(c => c.id === r.client_id) || { name: 'Casual' };
            const failure = failures.find(f => f.id === r.failure_type_id) || { name: 'Personalizado' };
            return `
                                            <tr class="border-1 border-light">
                                                <td><span class="badge bg-light text-dark fw-bold border">${r.id}</span></td>
                                                <td class="fw-bold text-dark">${client.name}</td>
                                                <td>${r.device}</td>
                                                <td><span class="small text-muted">${failure.name}</span></td>
                                                <td class="fw-bold">${r.price.toLocaleString()} MT</td>
                                                <td>
                                                    <span class="badge rounded-pill ${this.getStatusBadge(r.status)} px-3">
                                                        ${r.status}
                                                    </span>
                                                </td>
                                                <td class="text-center">
                                                    <div class="dropdown">
                                                        <button class="btn btn-sm btn-light border-0 shadow-none px-3" data-bs-toggle="dropdown">
                                                            <i class="fas fa-ellipsis-v text-muted"></i>
                                                        </button>
                                                        <ul class="dropdown-menu dropdown-menu-end border-0 shadow-lg p-2">
                                                            <li><a class="dropdown-item rounded-2 py-2" onclick="window.RepairsModule.changeStatus('${r.id}', 'Pendente')">Pendente</a></li>
                                                            <li><a class="dropdown-item rounded-2 py-2" onclick="window.RepairsModule.changeStatus('${r.id}', 'Diagnóstico')">Diagnóstico</a></li>
                                                            <li><a class="dropdown-item rounded-2 py-2" onclick="window.RepairsModule.changeStatus('${r.id}', 'Reparando')">Reparando</a></li>
                                                            <li><a class="dropdown-item rounded-2 py-2" onclick="window.RepairsModule.changeStatus('${r.id}', 'Pronto')">Pronto</a></li>
                                                            <li><a class="dropdown-item rounded-2 py-2" onclick="window.RepairsModule.changeStatus('${r.id}', 'Entregue')">Entregue</a></li>
                                                            <li><hr class="dropdown-divider opacity-5"></li>
                                                            <li><a class="dropdown-item rounded-2 py-2 text-danger" onclick="window.RepairsModule.deleteRepair('${r.id}')"><i class="fas fa-trash me-2 opacity-50"></i> Eliminar</a></li>
                                                        </ul>
                                                    </div>
                                                </td>
                                            </tr>
                                        `;
        }).join('')}
                                    ${repairs.length === 0 ? '<tr><td colspan="7" class="text-center py-5 text-muted small">Nenhuma reparação registada.</td></tr>' : ''}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    getStatusBadge(status) {
        switch (status) {
            case 'Pendente': return 'bg-warning text-dark';
            case 'Diagnóstico': return 'bg-info text-dark';
            case 'Reparando': return 'bg-primary';
            case 'Pronto': return 'bg-success';
            case 'Entregue': return 'bg-secondary';
            default: return 'bg-light text-dark';
        }
    },

    openNewRepairModal() {
        const clients = DB.get("clients") || [];
        const failures = DB.get("failure_types") || [];

        const content = `
            <form id="newRepairForm">
                <div class="row g-3">
                    <div class="col-md-7">
                        <label class="form-label small fw-bold">Cliente</label>
                        <select class="form-select bg-light border-0 py-2 shadow-none" id="repClient" required>
                            <option value="">-- Selecionar Cliente --</option>
                            ${clients.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="col-md-5">
                        <label class="form-label small fw-bold">Data de Entrada</label>
                        <input type="date" class="form-control bg-light border-0 py-2 shadow-none" id="repDate" value="${new Date().toISOString().split('T')[0]}" required>
                    </div>
                    <div class="col-md-12">
                        <label class="form-label small fw-bold">Dispositivo (Marca / Modelo)</label>
                        <input type="text" class="form-control bg-light border-0 py-2 shadow-none" id="repDevice" placeholder="Ex: iPhone 13 Pro" required>
                    </div>
                    <div class="col-md-7">
                        <label class="form-label small fw-bold">Tipo de Falha</label>
                        <select class="form-select bg-light border-0 py-2 shadow-none" id="repFailure" onchange="window.RepairsModule.handleFailureChange(this.value)" required>
                            <option value="">-- Selecionar Problema --</option>
                            ${failures.map(f => `<option value="${f.id}">${f.name}</option>`).join('')}
                            <option value="custom">Outro (Personalizado)</option>
                        </select>
                    </div>
                    <div class="col-md-5">
                        <label class="form-label small fw-bold">Preço Estimado (MT)</label>
                        <input type="number" class="form-control bg-light border-0 py-2 shadow-none fw-bold text-danger" id="repPrice" value="0" required>
                    </div>
                    <div class="col-md-12">
                        <label class="form-label small fw-bold">Observações / Notas</label>
                        <textarea class="form-control bg-light border-0 py-3 shadow-none" id="repNotes" rows="3" placeholder="Detalhes adicionais do problema..."></textarea>
                    </div>
                </div>
            </form>
        `;

        const footer = `
            <button type="button" class="btn btn-secondary px-4" data-bs-dismiss="modal">Cancelar</button>
            <button type="button" class="btn btn-danger px-4" onclick="window.RepairsModule.saveRepair()">
                <i class="fas fa-save me-2"></i> Registar Reparação
            </button>
        `;

        App.showModal("Registo de Nova Reparação", content, footer);
    },

    handleFailureChange(val) {
        const failures = DB.get("failure_types") || [];
        const failure = failures.find(f => f.id === val);
        const priceInput = document.getElementById('repPrice');
        if (failure) {
            priceInput.value = failure.price;
        } else if (val === 'custom') {
            priceInput.value = 0;
            priceInput.focus();
        }
    },

    async saveRepair() {
        const clientId = document.getElementById('repClient').value;
        const device = document.getElementById('repDevice').value;
        const failureId = document.getElementById('repFailure').value;
        const price = parseFloat(document.getElementById('repPrice').value);
        const date = document.getElementById('repDate').value;
        const notes = document.getElementById('repNotes').value;

        if (!clientId || !device || !failureId || isNaN(price)) {
            return alert("Por favor preencha todos os campos obrigatórios.");
        }

        const repairs = DB.get("repairs") || [];
        const newRepair = {
            id: 'REP-' + Date.now().toString().slice(-6),
            client_id: clientId,
            device,
            failure_type_id: failureId,
            price,
            notes,
            status: 'Pendente',
            date: date || new Date().toISOString()
        };

        repairs.push(newRepair);
        await DB.save("repairs", repairs);

        const modal = bootstrap.Modal.getInstance(document.getElementById('globalModal'));
        modal.hide();

        alert("Reparação registada com sucesso!");
        App.loadPage('repairs');
    },

    async changeStatus(id, newStatus) {
        let repairs = DB.get("repairs") || [];
        const idx = repairs.findIndex(r => r.id === id);
        if (idx > -1) {
            repairs[idx].status = newStatus;
            await DB.save("repairs", repairs);
            App.loadPage('repairs');
        }
    },

    async deleteRepair(id) {
        if (confirm("Deseja eliminar este registo de reparação?")) {
            let repairs = DB.get("repairs") || [];
            repairs = repairs.filter(r => r.id !== id);
            await DB.save("repairs", repairs);
            App.loadPage('repairs');
        }
    }
};
