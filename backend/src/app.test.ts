import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { createApp } from "./app";

function makePool() {
  return { query: vi.fn(), connect: vi.fn() } as any;
}

describe("GET /health", () => {
  it("returns ok", async () => {
    const app = createApp(makePool(), String(process.env.FRONTEND_URL));
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("GET /health/db", () => {
  it("returns the database time", async () => {
    const pool = makePool();
    pool.query.mockResolvedValue({ rows: [{ now: "2026-11-28T21:50:00Z" }] });
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).get("/health/db");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("returns 500 when the query fails", async () => {
    const pool = makePool();
    pool.query.mockRejectedValue(new Error("connection refused"));
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).get("/health/db");
    expect(res.status).toBe(500);
    expect(res.body.status).toBe("error");
  });
});

describe("GET /items", () => {
  it("returns the product list", async () => {
    const pool = makePool();
    pool.query.mockResolvedValue({ rows: [{ id: 1, name: "Apples", quantity: 5, barcode: "123" }] });
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).get("/items");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });
});

describe("POST /items", () => {
  it("rejects a missing barcode", async () => {
    const app = createApp(makePool(), String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items").send({ name: "Milk" });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("barcode is required");
  });

  it("rejects a missing name", async () => {
    const app = createApp(makePool(), String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items").send({ barcode: "123" });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("name is required");
  });

  it("rejects a negative quantity", async () => {
    const app = createApp(makePool(), String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items").send({ barcode: "123", name: "Milk", quantity: -1 });
    expect(res.status).toBe(400);
  });

  it("creates a product", async () => {
    const pool = makePool();
    pool.query.mockResolvedValue({
      rowCount: 1,
      rows: [{ id: 1, name: "Milk", quantity: 2, barcode: "123" }],
    });
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items").send({ barcode: "123", name: "Milk", quantity: 2 });
    expect(res.status).toBe(201);
    expect(res.body.barcode).toBe("123");
  });

  it("returns 409 when the barcode already exists", async () => {
    const pool = makePool();
    pool.query.mockResolvedValue({ rowCount: 0, rows: [] });
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items").send({ barcode: "123", name: "Milk" });
    expect(res.status).toBe(409);
  });
});

describe("POST /items/adjust", () => {
  it("rejects a zero amount", async () => {
    const app = createApp(makePool(), String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items/adjust").send({ item: "123", amount: 0 });
    expect(res.status).toBe(400);
  });

  it("returns 404 for an unknown barcode", async () => {
    const pool = makePool();
    pool.query.mockResolvedValue({ rowCount: 0, rows: [] });
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items/adjust").send({ item: "999", amount: 1 });
    expect(res.status).toBe(404);
  });

  it("returns 409 when stock would go negative", async () => {
    const pool = makePool();
    pool.query.mockResolvedValueOnce({ rowCount: 1, rows: [{ quantity: 1 }] });
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items/adjust").send({ item: "123", amount: -5 });
    expect(res.status).toBe(409);
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  it("updates the quantity", async () => {
    const pool = makePool();
    pool.query
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ quantity: 5 }] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 1, name: "Apples", quantity: 7, barcode: "123" }] });
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items/adjust").send({ item: "123", amount: 2 });
    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(7);
  });
});

describe("POST /items/:barcode/add and /subtract", () => {
  it("adds 1 to the stock", async () => {
    const pool = makePool();
    pool.query
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ quantity: 3 }] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 1, name: "Apples", quantity: 4, barcode: "123" }] });
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items/123/add");
    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(4);
  });

  it("subtracts 1 from the stock", async () => {
    const pool = makePool();
    pool.query
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ quantity: 3 }] })
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 1, name: "Apples", quantity: 2, barcode: "123" }] });
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).post("/items/123/subtract");
    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(2);
  });
});

describe("POST /bd-init", () => {
  it("creates the schema and returns ok", async () => {
    const client = { query: vi.fn().mockResolvedValue({}), release: vi.fn() };
    const pool = makePool();
    pool.connect.mockResolvedValue(client);
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).post("/bd-init");
    expect(res.status).toBe(200);
    expect(client.query).toHaveBeenCalledWith("COMMIT");
    expect(client.release).toHaveBeenCalled();
  });
});

describe("POST /bd-reset", () => {
  it("drops the products table", async () => {
    const pool = makePool();
    pool.query.mockResolvedValue({});
    const app = createApp(pool, String(process.env.FRONTEND_URL));
    const res = await request(app).post("/bd-reset");
    expect(res.status).toBe(200);
    expect(pool.query).toHaveBeenCalledWith("DROP TABLE IF EXISTS products CASCADE");
  });
});
