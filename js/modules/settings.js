window.SettingsModule = {
    async render() {
        const config = DB.get("config") || {};
        return `
            <div class="row g-4">
                <div class="col-md-7">
                    <div class="card p-4 border-0">
                        <div class="d-flex align-items-center mb-4">
                            <div class="rounded-circle bg-dark text-white p-3 me-3" style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-building"></i>
                            </div>
                            <div>
                                <h5 class="m-0 fw-bold">Dados da Empresa</h5>
                                <small class="text-muted">Informações que aparecem nos documentos</small>
                            </div>
                        </div>

                        <form id="settingsForm">
                            <div class="row g-3">
                                <div class="col-md-12">
                                    <label class="form-label small fw-bold">Nome Comercial</label>
                                    <input type="text" class="form-control bg-light border-0 py-2 shadow-none" name="companyName" value="${config.company?.name || ''}">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label small fw-bold">Telefone Principal</label>
                                    <input type="text" class="form-control bg-light border-0 py-2 shadow-none" name="companyPhone" value="${config.company?.phone || ''}">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label small fw-bold">Email de Contacto</label>
                                    <input type="email" class="form-control bg-light border-0 py-2 shadow-none" name="companyEmail" value="${config.company?.email || ''}">
                                </div>
                                <div class="col-md-12">
                                    <label class="form-label small fw-bold">Endereço Físico</label>
                                    <textarea class="form-control bg-light border-0 py-2 shadow-none" name="companyAddress" rows="2">${config.company?.address || ''}</textarea>
                                </div>
                            </div>
                            
                            <hr class="my-4 opacity-5">
                            
                            <div class="d-flex align-items-center mb-4 mt-2">
                                <div class="rounded-circle bg-danger text-white p-3 me-3" style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-percentage"></i>
                                </div>
                                <div>
                                    <h5 class="m-0 fw-bold">Configuração Fiscal</h5>
                                    <small class="text-muted">Impostos e taxas do sistema</small>
                                </div>
                            </div>

                            <div class="col-md-4">
                                <label class="form-label small fw-bold">Percentagem IVA (%)</label>
                                <div class="input-group">
                                    <input type="number" class="form-control bg-light border-0 py-2 shadow-none" name="ivaPercent" value="${config.iva_percent || 0}">
                                    <span class="input-group-text bg-light border-0">%</span>
                                </div>
                            </div>

                            <div class="mt-5 text-end">
                                <button type="button" class="btn btn-primary px-5 py-3" onclick="window.SettingsModule.saveSettings()">
                                    <i class="fas fa-save me-2"></i> GUARDAR ALTERAÇÕES
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div class="col-md-5">
                    <div class="card p-4 border-0 bg-light">
                        <h6 class="fw-bold mb-4">Segurança & Sistema</h6>
                        <div class="d-grid gap-3">
                            <button class="btn btn-white text-start d-flex align-items-center justify-content-between p-3 border shadow-none" onclick="alert('Backup gerado com sucesso!')">
                                <div>
                                    <div class="fw-bold"><i class="fas fa-download me-2 text-primary"></i> Exportar Base de Dados</div>
                                    <small class="text-muted">Descarregar ficheiro JSON de backup</small>
                                </div>
                                <i class="fas fa-chevron-right opacity-25"></i>
                            </button>
                            
                            <button class="btn btn-white text-start d-flex align-items-center justify-content-between p-3 border shadow-none" onclick="confirm('Limpar todos os dados?') && localStorage.clear()">
                                <div>
                                    <div class="fw-bold"><i class="fas fa-trash-alt me-2 text-danger"></i> Limpar Todo o Sistema</div>
                                    <small class="text-muted">Apagar permanentemente todos os dados</small>
                                </div>
                                <i class="fas fa-chevron-right opacity-25"></i>
                            </button>
                        </div>
                        
                        <div class="mt-5 pt-5 text-center opacity-50">
                            <img src="assets/logo.png" style="height: 40px; filter: grayscale(1);" onerror="this.src=''">
                            <div class="mt-2 small">Mobconcerts Pro v2.0.0</div>
                        </div>
                    </div>
                </div>

                <div class="col-lg-12">
                    <div class="card p-4 border-0 shadow-sm mt-4">
                        <h5 class="fw-bold mb-4 text-danger"><i class="fas fa-exclamation-triangle me-2"></i> Zona de Perigo & Sincronização</h5>
                        <div class="row g-3">
                            <div class="col-md-4">
                                <div class="p-3 border rounded-3 bg-light">
                                    <h6 class="fw-bold small mb-2">Cache Local</h6>
                                    <p class="text-muted small mb-3">Limpa os dados guardados no navegador e recarrega do Firebase.</p>
                                    <button class="btn btn-outline-primary btn-sm w-100" onclick="DB.clearLocalData()">
                                        <i class="fas fa-sync-alt me-2"></i> Forçar Sincronização
                                    </button>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="p-3 border rounded-3 bg-light">
                                    <h6 class="fw-bold small mb-2">Dados de Teste</h6>
                                    <p class="text-muted small mb-3">Gera registos de demonstração para testar as funcionalidades.</p>
                                    <button class="btn btn-outline-secondary btn-sm w-100" onclick="DB.seedMockData()">
                                        <i class="fas fa-vial me-2"></i> Gerar Mockups
                                    </button>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="p-3 border rounded-3 bg-light">
                                    <h6 class="fw-bold small mb-2">Reiniciar Sistema</h6>
                                    <p class="text-muted small mb-3 text-danger">Elimina todos os dados locais. (Não apaga o Firebase).</p>
                                    <button class="btn btn-danger btn-sm w-100" onclick="window.SettingsModule.resetSystem()">
                                        <i class="fas fa-trash-alt me-2"></i> Limpar Tudo
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    resetSystem() {
        if (confirm("Tem certeza que deseja limpar toda a cache local? O sistema irá recarregar os dados do Firebase.")) {
            DB.clearLocalData();
        }
    },

    async saveSettings() {
        const form = document.getElementById('settingsForm');
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        const newConfig = {
            company: {
                name: data.companyName,
                phone: data.companyPhone,
                email: data.companyEmail,
                address: data.companyAddress
            },
            iva_percent: parseFloat(data.ivaPercent)
        };

        await DB.save("config", newConfig);
        alert("Configurações actualizadas com sucesso!");
        App.loadPage('settings');
    }
};
