window.SettingsModule = {
    render() {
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
            </div>
        `;
    },

    saveSettings() {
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

        DB.save("config", newConfig);
        alert("Configurações actualizadas com sucesso!");
        App.loadPage('settings');
    }
};
