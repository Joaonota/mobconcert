// LocalStorage & Firebase Database Abstraction for Mobconcerts
const DB_PREFIX = "mobconcerts_";

window.DB = {
    // Current cache to keep app fast and allow sync access where needed (legacy support)
    cache: {},

    async save(key, data) {
        // Save to LocalStorage (Legacy/Fallback)
        localStorage.setItem(DB_PREFIX + key, JSON.stringify(data));
        this.cache[key] = data;

        // Save to Firebase if available
        if (window.db_firestore) {
            try {
                // For simplicity in this migration, we store collections as single docs or structured collections
                // Here we keep it simple: one document per "table"
                await window.db_firestore.collection("data").doc(key).set({ content: data });
                console.log(`Synced ${key} to Firebase`);
            } catch (e) {
                console.warn("Firebase save error:", e);
            }
        }
    },

    get(key) {
        // Immediate sync return from cache or localStorage
        if (this.cache[key]) return this.cache[key];
        const data = localStorage.getItem(DB_PREFIX + key);
        const parsed = data ? JSON.parse(data) : null;
        this.cache[key] = parsed;
        return parsed;
    },

    // New Async getter for Firebase sync
    async syncFromFirebase() {
        if (!window.db_firestore) return;
        console.log("Syncing from Firebase...");
        try {
            const snapshot = await window.db_firestore.collection("data").get();
            snapshot.forEach(doc => {
                const key = doc.id;
                const data = doc.data().content;
                localStorage.setItem(DB_PREFIX + key, JSON.stringify(data));
                this.cache[key] = data;
            });
            console.log("Firebase sync complete");
        } catch (e) {
            console.warn("Firebase sync error:", e);
        }
    },

    async init() {
        // Initial load from LocalStorage to keep app responsive
        ["products", "clients", "quotes", "sales", "config", "failure_types", "repairs"].forEach(key => {
            this.get(key);
        });

        // Trigger background sync from Firebase
        await this.syncFromFirebase();
    },

    clearLocalData() {
        console.log("Cleaning local cache...");
        ["products", "clients", "quotes", "sales", "config", "failure_types", "repairs"].forEach(key => {
            localStorage.removeItem(DB_PREFIX + key);
            this.cache[key] = null;
        });
        window.location.reload();
    },

    async seedMockData() {
        // ... (Optional: could move mock logic here for manual trigger)
        // For now, let's just make it available if needed
        const mockProducts = [
            { id: "p1", name: "Sistema de Som Pro", sku: "SND-001", category: "Áudio", price_sale: 25000, price_cost: 15000, stock: 12, description: "Colunas activas 15 polegadas" },
            { id: "p2", name: "Mesa de Mistura Digital", sku: "MIX-002", category: "Áudio", price_sale: 45000, price_cost: 30000, stock: 3, description: "32 canais, efeitos integrados" }
        ];
        await this.save("products", mockProducts);

        const mockClients = [
            { id: "c1", name: "Igreja Universal", email: "contato@universal.org", phone: "+258 84 123 4567", address: "Av. Eduardo Mondlane", nuit: "400123456" },
            { id: "c2", name: "Hotel Polana", email: "info@polana.com", phone: "+258 21 481 000", address: "Rua do Hotel Polana", nuit: "400987654" }
        ];
        await this.save("clients", mockClients);

        const mockFailures = [
            { id: "ft1", name: "Ecrã Quebrado", price: 1500 },
            { id: "ft2", name: "Bateria Viciada", price: 800 },
            { id: "ft3", name: "Software / Sistema", price: 500 },
            { id: "ft4", name: "Conector de Carga", price: 700 },
            { id: "ft5", name: "Limpeza / Manutenção", price: 400 }
        ];
        await this.save("failure_types", mockFailures);

        alert("Dados de teste gerados com sucesso!");
        window.location.reload();
    },
};

// Initialize DB (wait for window.db_firestore to be potentially set by firebase-config.js)
setTimeout(() => window.DB.init(), 100);
