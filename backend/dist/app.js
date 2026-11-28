"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
exports.adjustStock = adjustStock;
exports.initDb = initDb;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
function createApp(pool, frontendPort) {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)({ origin: `http://localhost:${frontendPort}` }));
    app.use(express_1.default.json());
    // Wraps an async handler so any thrown error becomes a 500 response.
    const handle = (fn) => async (req, res) => {
        try {
            await fn(req, res);
        }
        catch (err) {
            res.status(500).json({ status: "error", message: String(err) });
        }
    };
    const sendStock = (res, result) => res.status(result.code).json(result.body);
    app.get("/health", (_req, res) => {
        res.json({ status: "ok" });
    });
    app.get("/health/db", handle(async (_req, res) => {
        const result = await pool.query("SELECT NOW() AS now");
        res.json({ status: "ok", now: result.rows[0].now });
    }));
    app.get("/items", handle(async (_req, res) => {
        const result = await pool.query("SELECT id, name, quantity, barcode FROM products ORDER BY id");
        res.json(result.rows);
    }));
    app.post("/items", handle(async (req, res) => {
        const barcode = typeof req.body?.barcode === "string" ? req.body.barcode.trim() : "";
        const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
        const quantity = req.body?.quantity === undefined ? 0 : Number(req.body.quantity);
        if (!barcode) {
            return void res.status(400).json({ status: "error", message: "barcode is required" });
        }
        if (!name) {
            return void res.status(400).json({ status: "error", message: "name is required" });
        }
        if (!Number.isInteger(quantity) || quantity < 0) {
            return void res
                .status(400)
                .json({ status: "error", message: "quantity must be an integer >= 0" });
        }
        const result = await pool.query(`INSERT INTO products (name, quantity, barcode)
         VALUES ($1, $2, $3)
         ON CONFLICT (barcode) DO NOTHING
         RETURNING id, name, quantity, barcode`, [name, quantity, barcode]);
        if (result.rowCount === 0) {
            return void res
                .status(409)
                .json({ status: "error", message: "a product with that barcode already exists" });
        }
        res.status(201).json(result.rows[0]);
    }));
    app.post("/items/adjust", handle(async (req, res) => {
        const barcode = typeof req.body?.item === "string" ? req.body.item.trim() : "";
        const delta = Number(req.body?.amount);
        if (!barcode) {
            return void res.status(400).json({ status: "error", message: "item (barcode) is required" });
        }
        if (!Number.isInteger(delta) || delta === 0) {
            return void res
                .status(400)
                .json({ status: "error", message: "amount must be a non-zero integer" });
        }
        sendStock(res, await adjustStock(pool, barcode, delta));
    }));
    app.post("/items/:barcode/add", handle(async (req, res) => {
        sendStock(res, await adjustStock(pool, req.params.barcode, 1));
    }));
    app.post("/items/:barcode/subtract", handle(async (req, res) => {
        sendStock(res, await adjustStock(pool, req.params.barcode, -1));
    }));
    app.post("/bd-init", handle(async (_req, res) => {
        await initDb(pool);
        res.json({ status: "ok", message: "schema ready, sample products inserted" });
    }));
    app.post("/bd-reset", handle(async (_req, res) => {
        await pool.query("DROP TABLE IF EXISTS products CASCADE");
        res.json({ status: "ok", message: "products table dropped" });
    }));
    return app;
}
// Shared stock logic: returns the HTTP status and the JSON body to send.
async function adjustStock(pool, barcode, delta) {
    const current = await pool.query("SELECT quantity FROM products WHERE barcode = $1", [barcode]);
    if (current.rowCount === 0) {
        return { code: 404, body: { status: "error", message: "no product with that barcode" } };
    }
    if (current.rows[0].quantity + delta < 0) {
        return { code: 409, body: { status: "error", message: "not enough stock to remove that amount" } };
    }
    const updated = await pool.query(`UPDATE products SET quantity = quantity + $2
     WHERE barcode = $1
     RETURNING id, name, quantity, barcode`, [barcode, delta]);
    return { code: 200, body: updated.rows[0] };
}
// Creates the table and sample rows. Runs in a transaction so it's all-or-nothing.
async function initDb(pool) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 0,
        barcode TEXT NOT NULL UNIQUE
      )
    `);
        await client.query(`
      INSERT INTO products (name, quantity, barcode) VALUES
        ('Apples', 5, '1000000000001'),
        ('Bananas', 12, '1000000000002'),
        ('Acqua Panna', 1, '8000815565253')
      ON CONFLICT (barcode) DO NOTHING
    `);
        await client.query("COMMIT");
    }
    catch (err) {
        await client.query("ROLLBACK");
        throw err;
    }
    finally {
        client.release();
    }
}
