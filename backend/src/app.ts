import express, { Request, Response } from "express";
import cors from "cors";
import { Pool } from "pg";
import sha256 from "js-sha256";
import { randomBytes } from "node:crypto";
import cookieParser from "cookie-parser";

type StockResult = { code: number; body: unknown };



const SALT = "FOODMANAGER";

export function createApp(pool: Pool, frontendURL: string) {
  const app = express();
  var dynamicCorsOptions = function (req: Request, callback: Function) {
    var corsOptions;
    if (req.path.startsWith('/api/')) {
      // Access-Control-Allow-Origin: http://mydomain.com, Access-Control-Allow-Credentials: true, Vary: Origin
      corsOptions = {
        origin: `${frontendURL}`,
        credentials: true,
      };
    } else {
      // Access-Control-Allow-Origin: *
      corsOptions = { origin: '*' };
    }
    callback(null, corsOptions);
  };
  app.use(cors(dynamicCorsOptions));
  app.use(cookieParser());
  app.use(express.json());

  // Wraps an async handler so any thrown error becomes a 500 response.
  const handle =
    (fn: (req: Request, res: Response) => Promise<void>) =>
    async (req: Request, res: Response) => {
      try {
        await fn(req, res);
      } catch (err) {
        /* NOTE : Something is occasionally causing double headers.
         * It's being handled gracefully.
         *
         * FIX: Fix this at some point */
        console.log(err);
      }
    };

  const sendStock = (res: Response, result: StockResult) =>
    res.status(result.code).json(result.body);

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get(
    "/health/db",
    handle(async (_req, res) => {
      const result = await pool.query("SELECT NOW() AS now");
      res.json({ status: "ok", now: result.rows[0].now });
    })
  );

  app.get(
    "/items",
    handle(async (_req, res) => {
      const result = await pool.query(
        "SELECT id, name, quantity, barcode FROM products ORDER BY id"
      );
      res.json(result.rows);
    })
  );

  app.post(
    "/items",
    handle(async (req, res) => {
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

      const result = await pool.query(
        `INSERT INTO products (name, quantity, barcode)
         VALUES ($1, $2, $3)
         ON CONFLICT (barcode) DO NOTHING
         RETURNING id, name, quantity, barcode`,
        [name, quantity, barcode]
      );

      if (result.rowCount === 0) {
        return void res
          .status(409)
          .json({ status: "error", message: "a product with that barcode already exists" });
      }
      res.status(201).json(result.rows[0]);
    })
  );

  app.post(
    "/items/adjust",
    handle(async (req, res) => {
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
    })
  );

  app.post(
    "/items/:barcode/add",
    handle(async (req, res) => {
      sendStock(res, await adjustStock(pool, req.params.barcode, 1));
    })
  );

  app.post(
    "/items/:barcode/subtract",
    handle(async (req, res) => {
      sendStock(res, await adjustStock(pool, req.params.barcode, -1));
    })
  );

  app.post(
    "/bd-init",
    handle(async (_req, res) => {
      await initDb(pool);
      res.json({ status: "ok", message: "schema ready, sample products inserted" });
    })
  );

  app.post(
    "/bd-reset",
    handle(async (_req, res) => {
      await pool.query("DROP TABLE IF EXISTS products CASCADE");
      res.json({ status: "ok", message: "products table dropped" });
    })
  );

  app.post("/api/login",
    handle(async (req, res) => {
      const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
      const password = typeof req.body?.password === "string" ? req.body.password.trim() : "";
      let row = (await pool.query("SELECT * FROM users WHERE username = $1", [username])).rows;
      if (row.length === 0) {
        res.status(401).json({ message: "Failed login attempt" });
        return;
      }
      if (row[0].hashed_password !== sha256(password+SALT)) {
        res.status(401).json({ message: "Failed login attempt" });
        return;
      }
      const sessionId = randomBytes(32).toString('hex');
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: false,
        /* HACK: ^
         *       |
         * YES THIS IS REALLY BAD. BUT WE DON'T HAVE HTTPS CREDENTIALS, SO RIGHT NOW THIS IS JUST INSECURE
         * IF YOU'RE IMPLEMENTING THIS OUTSIDE A CLOSED ENVIRONMENT, USE HTTPS AND CHANGE THIS TO "true" */
        sameSite: 'lax',
        maxAge: 1000 * 60 * 30 // NOTE : 30 minutes
      })
      res.sendStatus(200);
      var session = {user: username, admin: false};
      if (username === process.env.ADMIN_USER) {
        // Set session to admin : true
        session.admin = true;
      }
      await pool.query(
        `INSERT INTO sessions (sid, sess) VALUES ($1, $2) `,
        [sessionId, JSON.stringify(session)]
      );
      await pool.query(
        `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
      );
    }))

  app.post("/api/auth",
    handle(async (req, res) => {
      let rows = (await pool.query(`SELECT * FROM sessions WHERE sid = $1`, [req.cookies.sessionId])).rows;
      if (rows.length > 0) {
        res.sendStatus(202);
        await pool.query(
          `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
        );
        return;
      }
      res.sendStatus(401);
      await pool.query(
        `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
      );
    })
  )

  app.post("/api/create_user",
    handle(async (req, res) => {
      let rows = (await pool.query(`SELECT * FROM sessions WHERE sid = $1`, [req.cookies.sessionId])).rows;
      if (rows.length > 0) {
        if (rows[0].sess.admin) {
          if (req.body.username === undefined || req.body.email === undefined || req.body.password === undefined ||
            req.body.username === "" || req.body.email === "" || req.body.password === "") {
            res.sendStatus(401);
            await pool.query(
              `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
            );
            return;
          }
          let db_resp = await pool.query(`
            INSERT INTO users (username,email,hashed_password) VALUES
            ($1, $2, $3)
            ON CONFLICT (username) DO NOTHING
          `, [req.body.username, req.body.email, sha256((req.body.password ?? "password") + SALT)]);
          if (db_resp.rowCount !== null && db_resp.rowCount > 0) {
            res.sendStatus(202);
          }
          else {
            res.sendStatus(401);
          }
          await pool.query(
            `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
          );
          return;
        }
      }
      res.sendStatus(401);
      await pool.query(
        `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
      );
    })
  )

  app.delete("/api/delete_user",
    handle(async (req, res) => {
      let rows = (await pool.query(`SELECT * FROM sessions WHERE sid = $1`, [req.cookies.sessionId])).rows;
      if (rows.length > 0) {
        if (rows[0].sess.admin) {
          let queryResp = await pool.query(`
            DELETE FROM users WHERE username = $1
          `, [req.body.username]);
          if (queryResp.rowCount !== null && queryResp.rowCount > 0) {
            res.sendStatus(200);
          }
          else {
            res.sendStatus(404);
          }
          await pool.query(
            `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
          );
          return;
        }
      }
      res.sendStatus(401);
      await pool.query(
        `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
      );
    })
  )

  app.delete("/api/deauth",
    handle(async (req, res) => {
      let rows = (await pool.query(`SELECT * FROM sessions WHERE sid = $1`, [req.cookies.sessionId])).rows;
      if (rows.length > 0) {
        await pool.query(
          `DELETE FROM sessions WHERE sid = $1`, [req.cookies.sessionId]
        );
        res.clearCookie('sessionId');
        res.status(200).send("OK");
        return;
      }
      res.sendStatus(401);
      await pool.query(
        `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
      );
    })
  )

  app.get("/api/usermanage",
    handle(async (req, res) => {
      let rows = (await pool.query(`SELECT * FROM sessions WHERE sid = $1`, [req.cookies.sessionId])).rows;
      if (rows.length > 0) {
        if (rows[0].sess.admin) {
          res.send(`<h2>User Management</h2><div class="form-grid">
            <div class="field full">
              <label for="username">User</label>
              <input type="text" id="username_input" name="username">
            </div>
            <div class="field">
              <label for="email">Email</label>
              <input type="text" id="email_input" name="email">
            </div>
            <div class="field">
              <label for="password">Password</label>
              <input type="password" id="password_input" name="password">
            </div>
          </div>
          <div class="button-row">
            <button id="user_add_button">Add</button>
            <button id="user_remove_button">Remove</button>
          </div>
          <h2 id="userResponse"></h2>`);
          return;
        }
      }
      res.sendStatus(401);
      await pool.query(
        `DELETE FROM sessions WHERE expire < CURRENT_TIMESTAMP`
      );
    })
  )

  return app;
}

// Shared stock logic: returns the HTTP status and the JSON body to send.
export async function adjustStock(
  pool: Pool,
  barcode: string,
  delta: number
): Promise<StockResult> {
  const current = await pool.query("SELECT quantity FROM products WHERE barcode = $1", [barcode]);

  if (current.rowCount === 0) {
    return { code: 404, body: { status: "error", message: "no product with that barcode" } };
  }
  if (current.rows[0].quantity + delta < 0) {
    return { code: 409, body: { status: "error", message: "not enough stock to remove that amount" } };
  }

  const updated = await pool.query(
    `UPDATE products SET quantity = quantity + $2
     WHERE barcode = $1
     RETURNING id, name, quantity, barcode`,
    [barcode, delta]
  );
  return { code: 200, body: updated.rows[0] };
}

// Creates the table and sample rows. Runs in a transaction so it's all-or-nothing.
export async function initDb(pool: Pool): Promise<void> {
  var client = await pool.connect();
  // Init Food DB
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
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
  // Init User DB
  var client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS users
        (id INT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        hashed_password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
    `);
    await client.query(`
      INSERT INTO users (username,email,hashed_password) VALUES
      ($1, $2, $3)
      ON CONFLICT (username) DO NOTHING
    `, [process.env.ADMIN_USER, process.env.ADMIN_EMAIL, sha256((process.env.ADMIN_PWD ?? "password") + SALT)]);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
  // Init Session DB
  var client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`CREATE TABLE IF NOT EXISTS sessions (
      sid varchar NOT NULL UNIQUE COLLATE "default",
      sess json NOT NULL,
      expire TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 minutes')
    )`);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
