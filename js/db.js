// LocalStorage Database Abstraction for Mobconcerts
const DB_PREFIX = "mobconcerts_";

window.DB = {
    save(key, data) {
        localStorage.setItem(DB_PREFIX + key, JSON.stringify(data));
    },

    get(key) {
        const data = localStorage.getItem(DB_PREFIX + key);
        return data ? JSON.parse(data) : null;
    },

    init() {
        // Mock data if empty
        if (!this.get("products")) {
            this.save("products", [
                { id: "p1", sku: "SR-001", name: "Sistema de Som Pro", description: "Kit completo de áudio", price_sale: 25000, price_cost: 18000, stock: 10, category: "Áudio" },
                { id: "p2", sku: "LT-005", name: "Moving Head RGBW", description: "Iluminação de palco", price_sale: 12000, price_cost: 8500, stock: 3, category: "Iluminação" },
                { id: "p3", sku: "MC-010", name: "Microfone Sem Fios", description: "UHF Dual Channel", price_sale: 8500, price_cost: 5000, stock: 15, category: "Áudio" },
                { id: "p4", sku: "CB-022", name: "Cabo XLR 10m", description: "Cabo balanceado", price_sale: 1200, price_cost: 600, stock: 45, category: "Acessórios" }
            ]);
        }
        if (!this.get("clients")) {
            this.save("clients", [
                { id: "c1", name: "Eventos Beira Lda", phone: "+258 84 123 4567", email: "beira.eventos@gmail.com", nuit: "400123456", address: "Av. Samora Machel, Beira" },
                { id: "c2", name: "Municipio da Beira", phone: "+258 82 999 0000", email: "contato@cmbeira.gov.mz", nuit: "100200300", address: "Praça do Municipio" }
            ]);
        }
        if (!this.get("quotes")) {
            this.save("quotes", [
                { id: "QT-1001", client_id: "c1", items: [], subtotal: 50000, total: 58000, status: "Pendente", date: new Date().toISOString() }
            ]);
        }
        if (!this.get("sales")) {
            this.save("sales", [
                { id: "FT-2001", client_id: "c2", items: [], subtotal: 100000, total: 116000, payment_method: "Transferência", date: new Date().toISOString() }
            ]);
        }
        if (!this.get("config")) {
            this.save("config", {
                iva_percent: 16,
                company: {
                    name: "Mobconcerts & Soluções, Lda",
                    address: "Beira – Mercado Maquinino",
                    phone: "+258 87 5905 969",
                    email: "mfmassinga@gmail.com",
                    nuit: "123456789"
                }
            });
        }
    }
};

window.DB.init();
