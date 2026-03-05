import express from "express";
import { createServer as createViteServer } from "vite";
import mysql from "mysql2/promise";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "pltd_db",
  port: parseInt(process.env.DB_PORT || "3306"),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 2000, // Fail fast if MySQL is not reachable
});

let useSQLite = false;
let sqliteDb: any;

// Database Wrapper to handle both MySQL and SQLite
const db = {
  execute: async (sql: string, params: any[] = []): Promise<[any, any]> => {
    if (!useSQLite) {
      try {
        return await pool.execute(sql, params) as [any, any];
      } catch (err) {
        const error = err as any;
        if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'PROTOCOL_CONNECTION_LOST') {
          console.warn(`MySQL error (${error.code}), falling back to SQLite`);
          useSQLite = true;
          if (!sqliteDb) {
            sqliteDb = new Database("pltd.db");
            // Re-run table creation if we just switched
            sqliteDb.exec(`
              CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password_hash TEXT, role TEXT, name TEXT, avatar_url TEXT);
              CREATE TABLE IF NOT EXISTS settings (setting_key TEXT PRIMARY KEY, value TEXT);
              CREATE TABLE IF NOT EXISTS routes (id TEXT PRIMARY KEY, name TEXT, address TEXT, collector_name TEXT);
              CREATE TABLE IF NOT EXISTS tariffs (id TEXT PRIMARY KEY, name TEXT, price INTEGER, usage_type TEXT, mcb TEXT);
              CREATE TABLE IF NOT EXISTS customers (id TEXT PRIMARY KEY, user_id INTEGER, nik TEXT, address TEXT, route_id TEXT, tariff_id TEXT);
              CREATE TABLE IF NOT EXISTS collectors (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, phone TEXT);
              CREATE TABLE IF NOT EXISTS bills (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id TEXT, month INTEGER, year INTEGER, route_id TEXT, tariff_id TEXT, tariff_nominal INTEGER, amount INTEGER, amount_paid INTEGER DEFAULT 0, fine INTEGER DEFAULT 0, status TEXT, notes TEXT, paid_at DATETIME, total_ops INTEGER, general_non_op INTEGER, route_non_op INTEGER, effective_nights INTEGER, price_per_night REAL, generated_by TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
              CREATE TABLE IF NOT EXISTS templates (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, type TEXT, config TEXT, is_default INTEGER);
              CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY AUTOINCREMENT, bill_id INTEGER, amount_paid INTEGER, fine INTEGER, notes TEXT, collector_id INTEGER, paid_at DATETIME DEFAULT CURRENT_TIMESTAMP);
              CREATE TABLE IF NOT EXISTS bill_audit (id INTEGER PRIMARY KEY AUTOINCREMENT, month INTEGER, year INTEGER, total_ops INTEGER, general_non_op INTEGER, route_non_ops TEXT, generated_by TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
            `);
          }
          return db.execute(sql, params);
        }
        throw err;
      }
    }

    let sqliteSql = sql
      .replace(/INSERT IGNORE/g, "INSERT OR IGNORE")
      .replace(/NOW\(\)/g, "datetime('now', 'localtime')")
      .replace(/`usage`/g, "usage_type")
      .replace(/`key`/g, "setting_key");
    
    // Handle ON DUPLICATE KEY UPDATE for settings
    if (sqliteSql.includes("ON DUPLICATE KEY UPDATE")) {
      sqliteSql = "INSERT OR REPLACE INTO settings (setting_key, value) VALUES (?, ?)";
      params = [params[0], params[1]];
    }

    const stmt = sqliteDb.prepare(sqliteSql);
    if (sqliteSql.trim().toUpperCase().startsWith("SELECT")) {
      const rows = stmt.all(...params);
      return [rows, null];
    } else {
      const result = stmt.run(...params);
      return [{ insertId: result.lastInsertRowid, affectedRows: result.changes }, null];
    }
  },
  getConnection: async () => {
    if (useSQLite) {
      return {
        beginTransaction: async () => {},
        commit: async () => {},
        rollback: async () => {},
        execute: db.execute,
        release: () => {},
      };
    }
    try {
      return await pool.getConnection();
    } catch (err) {
      const error = err as any;
      if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
        useSQLite = true;
        if (!sqliteDb) sqliteDb = new Database("pltd.db");
        return db.getConnection();
      }
      throw err;
    }
  }
};

// Seed Initial Data
const seed = async () => {
  try {
    if (useSQLite) {
      sqliteDb.exec(`
        CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password_hash TEXT, role TEXT, name TEXT, avatar_url TEXT);
        CREATE TABLE IF NOT EXISTS settings (setting_key TEXT PRIMARY KEY, value TEXT);
        CREATE TABLE IF NOT EXISTS routes (id TEXT PRIMARY KEY, name TEXT, address TEXT, collector_name TEXT);
        CREATE TABLE IF NOT EXISTS tariffs (id TEXT PRIMARY KEY, name TEXT, price INTEGER, usage_type TEXT, mcb TEXT);
        CREATE TABLE IF NOT EXISTS customers (id TEXT PRIMARY KEY, user_id INTEGER, nik TEXT, address TEXT, route_id TEXT, tariff_id TEXT);
        CREATE TABLE IF NOT EXISTS collectors (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, phone TEXT);
        CREATE TABLE IF NOT EXISTS bills (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id TEXT, month INTEGER, year INTEGER, route_id TEXT, tariff_id TEXT, tariff_nominal INTEGER, amount INTEGER, amount_paid INTEGER DEFAULT 0, fine INTEGER DEFAULT 0, status TEXT, notes TEXT, paid_at DATETIME, total_ops INTEGER, general_non_op INTEGER, route_non_op INTEGER, effective_nights INTEGER, price_per_night REAL, generated_by TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS templates (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, type TEXT, config TEXT, is_default INTEGER);
        CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY AUTOINCREMENT, bill_id INTEGER, amount_paid INTEGER, fine INTEGER, notes TEXT, collector_id INTEGER, paid_at DATETIME DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS bill_audit (id INTEGER PRIMARY KEY AUTOINCREMENT, month INTEGER, year INTEGER, total_ops INTEGER, general_non_op INTEGER, route_non_ops TEXT, generated_by TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      `);
    }

    // Users
    await db.execute(
      "INSERT IGNORE INTO users (username, password_hash, role, name) VALUES (?, ?, ?, ?)",
      ["admin", "123456", "admin", "EGGY STWN"]
    );
    await db.execute(
      "INSERT IGNORE INTO users (username, password_hash, role, name) VALUES (?, ?, ?, ?)",
      ["yosua.col", "123456", "collector", "Yosua"]
    );
    await db.execute(
      "INSERT IGNORE INTO users (username, password_hash, role, name) VALUES (?, ?, ?, ?)",
      ["siprus.pltd", "123456", "customer", "Siprus"]
    );

    // Settings
    const [settings] = await db.execute("SELECT count(*) as count FROM settings");
    if ((settings as any)[0].count === 0) {
      await db.execute("INSERT INTO settings (`key`, value) VALUES (?, ?)", ["business_name", "PLTD IMMANUEL"]);
      await db.execute("INSERT INTO settings (`key`, value) VALUES (?, ?)", ["business_address", "RT.007 RW.003, Dusun Lipat Gunting, Desa Suak Burung."]);
      await db.execute("INSERT INTO settings (`key`, value) VALUES (?, ?)", ["business_logo", ""]);
    }

    // Routes
    const [routes] = await db.execute("SELECT count(*) as count FROM routes");
    if ((routes as any)[0].count === 0) {
      await db.execute("INSERT INTO routes (id, name, address, collector_name) VALUES (?, ?, ?, ?)", ["JLR-01", "Hulu", "RT.007 RW.003 Dusun Lipat Gunting", "YOSUA"]);
      await db.execute("INSERT INTO routes (id, name, address, collector_name) VALUES (?, ?, ?, ?)", ["JLR-02", "Tengah", "Dusun Tengah", "PINGKUN"]);
      await db.execute("INSERT INTO routes (id, name, address, collector_name) VALUES (?, ?, ?, ?)", ["JLR-03", "Hilir", "Dusun Hilir", "YOSUA"]);
      await db.execute("INSERT INTO routes (id, name, address, collector_name) VALUES (?, ?, ?, ?)", ["JLR-04", "Lipat Gunting Tua", "Dusun Lipat Gunting Tua", "PINGKUN"]);
      await db.execute("INSERT INTO routes (id, name, address, collector_name) VALUES (?, ?, ?, ?)", ["JLR-05", "Sembatang", "Dusun Sembatang", "YOSUA"]);
    }

    // Tariffs
    const [tariffs] = await db.execute("SELECT count(*) as count FROM tariffs");
    if ((tariffs as any)[0].count === 0) {
      await db.execute("INSERT INTO tariffs (id, name, price, `usage`, mcb) VALUES (?, ?, ?, ?, ?)", ["TRF-A", "Tarif Standar", 6000, "Lampu", "1 Ampere"]);
      await db.execute("INSERT INTO tariffs (id, name, price, `usage`, mcb) VALUES (?, ?, ?, ?, ?)", ["TRF-B", "Tarif Bisnis", 10000, "Elektronik", "2 Ampere"]);
    }

    // Customers
    const [customers] = await db.execute("SELECT count(*) as count FROM customers");
    if ((customers as any)[0].count === 0) {
      await db.execute("INSERT INTO customers (id, user_id, nik, address, route_id, tariff_id) VALUES (?, ?, ?, ?, ?, ?)", ["PLG-0001", 3, "6101234567890001", "Jl. Merdeka No. 1", "JLR-01", "TRF-A"]);
    }

    // Collectors
    const [collectors] = await db.execute("SELECT count(*) as count FROM collectors");
    if ((collectors as any)[0].count === 0) {
      await db.execute("INSERT INTO collectors (user_id, phone) VALUES (?, ?)", [2, "081234567890"]);
    }

    // Templates
    const [templates] = await db.execute("SELECT count(*) as count FROM templates");
    if ((templates as any)[0].count === 0) {
      await db.execute("INSERT INTO templates (name, type, config, is_default) VALUES (?, ?, ?, ?)", ["Default Sheet", "sheet", JSON.stringify({
        paperSize: "A4",
        orientation: "landscape",
        columns: 2,
        rows: 2,
        gapX: 10,
        gapY: 10,
        margin: 5,
        css: `.bill-card { border: 1px dashed #cbd5e1; padding: 15px; font-family: 'Inter', sans-serif; background: white; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; } .bill-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px; } .bill-title { font-size: 14px; font-weight: 900; font-style: italic; color: #64748b; text-transform: uppercase; } .cust-name { font-size: 18px; font-weight: 900; text-align: center; margin: 10px 0; text-transform: uppercase; } .bill-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 12px; } .label { color: #94a3b8; font-weight: 700; text-transform: uppercase; font-size: 10px; } .value { font-weight: 900; color: #1e293b; } .total-box { background: #f8fafc; padding: 10px; border-radius: 8px; margin-top: 10px; } .status-badge { font-weight: 900; text-transform: uppercase; padding: 2px 8px; border-radius: 4px; font-size: 10px; } .footer-sig { display: flex; justify-content: flex-end; margin-top: 15px; text-align: center; font-size: 11px; }`
      }), 1]);
      await db.execute("INSERT INTO templates (name, type, config, is_default) VALUES (?, ?, ?, ?)", ["Default Thermal", "thermal", JSON.stringify({
        width: 58,
        paddingTop: 5,
        paddingRight: 5,
        paddingBottom: 5,
        paddingLeft: 5,
        header: true,
        footer: true,
        css: `.thermal-bill { font-size: 12px; font-family: 'Courier New', monospace; line-height: 1.4; } .t-header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 5px; margin-bottom: 5px; } .t-row { display: flex; justify-content: space-between; } .t-bold { font-weight: bold; } .t-center { text-align: center; } .t-footer { border-top: 1px dashed #000; margin-top: 5px; padding-top: 5px; text-align: center; }`
      }), 1]);
    }
  } catch (err) {
    console.error("Seeding error:", err);
  }
};

async function startServer() {
  const app = express();
  app.use(express.json());

  // Try to connect to database
  try {
    const connection = await db.getConnection();
    connection.release();
    console.log("Database connection established");
  } catch (err) {
    console.error("Database connection failed:", (err as Error).message);
  }

  // Run seed with error handling
  try {
    await seed();
    console.log("Database seeded successfully");
  } catch (err) {
    console.error("Database seeding failed.");
    console.error("Error details:", (err as Error).message);
  }

  // API Routes
  app.post("/api/login", async (req, res) => {
    const { username, password } = req.body;
    const [rows] = await db.execute("SELECT * FROM users WHERE username = ? AND password_hash = ?", [username, password]);
    const user = (rows as any[])[0];
    if (user) {
      res.json({ success: true, user: { id: user.id, username: user.username, role: user.role, name: user.name, avatar_url: user.avatar_url } });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  app.get("/api/settings", async (req, res) => {
    const [rows] = await db.execute("SELECT * FROM settings");
    const formatted = (rows as any[]).reduce((acc, curr) => ({ ...acc, [curr.key || curr.setting_key]: curr.value }), {});
    res.json(formatted);
  });

  app.post("/api/settings", async (req, res) => {
    const updates = req.body;
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      for (const [key, value] of Object.entries(updates)) {
        await connection.execute("INSERT INTO settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = ?", [key, value as string, value as string]);
      }
      await connection.commit();
      res.json({ success: true });
    } catch (err) {
      await connection.rollback();
      res.status(500).json({ success: false, error: (err as Error).message });
    } finally {
      connection.release();
    }
  });

  app.get("/api/dashboard/stats", async (req, res) => {
    const { collector_id } = req.query;
    
    let customerQuery = "SELECT count(*) as count FROM customers";
    let pendingQuery = "SELECT count(*) as count FROM bills WHERE status != 'Lunas'";
    let revenueQuery = "SELECT sum(amount_paid) as total FROM bills WHERE status IN ('Lunas', 'Sebagian')";
    let paidBillsQuery = "SELECT count(*) as count FROM bills WHERE status = 'Lunas'";
    let unpaidBillsQuery = "SELECT count(*) as count FROM bills WHERE status = 'Belum Bayar'";
    
    const params: any[] = [];
    if (collector_id) {
      customerQuery = `
        SELECT count(*) as count FROM customers c 
        JOIN routes r ON c.route_id = r.id 
        JOIN users u ON u.name = r.collector_name
        JOIN collectors col ON col.user_id = u.id
        WHERE col.id = ?
      `;
      pendingQuery = "SELECT count(*) as count FROM bills WHERE status != 'Lunas' AND collector_id = ?";
      revenueQuery = "SELECT sum(amount_paid) as total FROM bills WHERE collector_id = ?";
      paidBillsQuery = "SELECT count(*) as count FROM bills WHERE status = 'Lunas' AND collector_id = ?";
      unpaidBillsQuery = "SELECT count(*) as count FROM bills WHERE status = 'Belum Bayar' AND collector_id = ?";
      params.push(collector_id);
    }

    const [custRows] = await db.execute(customerQuery, params);
    const [pendingRows] = await db.execute(pendingQuery, params);
    const [revRows] = await db.execute(revenueQuery, params);
    const [paidRows] = await db.execute(paidBillsQuery, params);
    const [unpaidRows] = await db.execute(unpaidBillsQuery, params);
    const [collRows] = await db.execute("SELECT count(*) as count FROM collectors");

    res.json({
      customers: (custRows as any)[0]?.count || 0,
      pendingBills: (pendingRows as any)[0]?.count || 0,
      revenue: (revRows as any)[0]?.total || 0,
      collectors: (collRows as any)[0]?.count || 0,
      paidBills: (paidRows as any)[0]?.count || 0,
      unpaidBills: (unpaidRows as any)[0]?.count || 0
    });
  });

  app.get("/api/routes", async (req, res) => {
    const [rows] = await db.execute("SELECT * FROM routes");
    res.json(rows);
  });

  app.post("/api/routes", async (req, res) => {
    const { id, name, address, collector_name } = req.body;
    await db.execute("INSERT INTO routes (id, name, address, collector_name) VALUES (?, ?, ?, ?)", [id, name, address, collector_name]);
    res.json({ success: true });
  });

  app.delete("/api/routes/:id", async (req, res) => {
    await db.execute("DELETE FROM routes WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  });

  app.get("/api/tariffs", async (req, res) => {
    const [rows] = await db.execute("SELECT * FROM tariffs");
    res.json(rows);
  });

  app.post("/api/tariffs", async (req, res) => {
    const { id, name, price, usage, mcb } = req.body;
    await db.execute("INSERT INTO tariffs (id, name, price, `usage`, mcb) VALUES (?, ?, ?, ?, ?)", [id, name, price, usage, mcb]);
    res.json({ success: true });
  });

  app.delete("/api/tariffs/:id", async (req, res) => {
    await db.execute("DELETE FROM tariffs WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  });

  app.get("/api/collectors", async (req, res) => {
    const [rows] = await db.execute(`
      SELECT c.*, u.username, u.name, u.avatar_url
      FROM collectors c 
      JOIN users u ON c.user_id = u.id
    `);
    res.json(rows);
  });

  app.post("/api/collectors", async (req, res) => {
    const { name, username, password, phone, avatar_url } = req.body;
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [userResult] = await connection.execute("INSERT INTO users (username, password_hash, role, name, avatar_url) VALUES (?, ?, 'collector', ?, ?)", [username, password, name, avatar_url]);
      const userId = (userResult as any).insertId;
      await connection.execute("INSERT INTO collectors (user_id, phone) VALUES (?, ?)", [userId, phone]);
      await connection.commit();
      res.json({ success: true });
    } catch (err) {
      await connection.rollback();
      res.status(500).json({ success: false, error: (err as Error).message });
    } finally {
      connection.release();
    }
  });

  app.delete("/api/collectors/:id", async (req, res) => {
    const [rows] = await db.execute("SELECT user_id FROM collectors WHERE id = ?", [req.params.id]);
    const collector = (rows as any[])[0];
    if (collector) {
      const connection = await db.getConnection();
      try {
        await connection.beginTransaction();
        await connection.execute("DELETE FROM collectors WHERE id = ?", [req.params.id]);
        await connection.execute("DELETE FROM users WHERE id = ?", [collector.user_id]);
        await connection.commit();
      } catch (err) {
        await connection.rollback();
      } finally {
        connection.release();
      }
    }
    res.json({ success: true });
  });

  app.get("/api/customers", async (req, res) => {
    const [rows] = await db.execute(`
      SELECT c.*, u.name, u.username, u.password_hash, r.name as route_name, t.name as tariff_name, t.price 
      FROM customers c 
      JOIN users u ON c.user_id = u.id 
      JOIN routes r ON c.route_id = r.id 
      JOIN tariffs t ON c.tariff_id = t.id
    `);
    res.json(rows);
  });

  app.post("/api/customers", async (req, res) => {
    const { id, name, username, password, nik, address, route_id, tariff_id } = req.body;
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [userResult] = await connection.execute("INSERT INTO users (username, password_hash, role, name) VALUES (?, ?, 'customer', ?)", [username, password, name]);
      const userId = (userResult as any).insertId;
      await connection.execute("INSERT INTO customers (id, user_id, nik, address, route_id, tariff_id) VALUES (?, ?, ?, ?, ?, ?)", [id, userId, nik, address, route_id, tariff_id]);
      await connection.commit();
      res.json({ success: true });
    } catch (err) {
      await connection.rollback();
      res.status(500).json({ success: false, error: (err as Error).message });
    } finally {
      connection.release();
    }
  });

  app.delete("/api/customers/:id", async (req, res) => {
    const [rows] = await db.execute("SELECT user_id FROM customers WHERE id = ?", [req.params.id]);
    const customer = (rows as any[])[0];
    if (customer) {
      const connection = await db.getConnection();
      try {
        await connection.beginTransaction();
        await connection.execute("DELETE FROM customers WHERE id = ?", [req.params.id]);
        await connection.execute("DELETE FROM users WHERE id = ?", [customer.user_id]);
        await connection.commit();
      } catch (err) {
        await connection.rollback();
      } finally {
        connection.release();
      }
    }
    res.json({ success: true });
  });

  app.get("/api/bills", async (req, res) => {
    const { month, year, route_id, collector_id, status } = req.query;
    let query = `
      SELECT b.*, u.name as customer_name, c.id as customer_code, r.name as route_name, t.price as base_price
      FROM bills b
      JOIN customers c ON b.customer_id = c.id
      JOIN users u ON c.user_id = u.id
      JOIN routes r ON c.route_id = r.id
      JOIN tariffs t ON c.tariff_id = t.id
      WHERE 1=1
    `;
    const params: any[] = [];
    if (month) { query += " AND b.month = ?"; params.push(month); }
    if (year) { query += " AND b.year = ?"; params.push(year); }
    if (route_id) { query += " AND c.route_id = ?"; params.push(route_id); }
    if (collector_id) { query += " AND b.collector_id = ?"; params.push(collector_id); }
    if (status) { query += " AND b.status = ?"; params.push(status); }

    const [rows] = await db.execute(query, params);
    const bills = rows as any[];
    
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    for (const bill of bills) {
      if (bill.status !== 'Lunas' && (bill.year < currentYear || (bill.year === currentYear && bill.month < currentMonth))) {
        if (bill.status !== 'Menunggak') {
          await db.execute("UPDATE bills SET status = 'Menunggak' WHERE id = ?", [bill.id]);
          bill.status = 'Menunggak';
        }
      }
    }

    res.json(bills);
  });

  app.post("/api/bills/generate", async (req, res) => {
    const { month, year, total_ops, general_non_op, route_non_ops, generated_by } = req.body;
    
    const now = new Date();
    const targetDate = new Date(year, month - 1, 1);
    if (targetDate > now) {
      return res.status(400).json({ success: false, message: "Tagihan hanya bisa digenerate mulai tanggal 1 di bulan tersebut." });
    }

    const [customers] = await db.execute(`
      SELECT c.id, c.route_id, c.tariff_id, t.price 
      FROM customers c 
      JOIN tariffs t ON c.tariff_id = t.id
    `);
    
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      
      await connection.execute(`
        INSERT INTO bill_audit (month, year, total_ops, general_non_op, route_non_ops, generated_by)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [month, year, total_ops, general_non_op, JSON.stringify(route_non_ops), generated_by]);

      let count = 0;
      for (const cust of (customers as any[])) {
        const [exists] = await connection.execute("SELECT id FROM bills WHERE customer_id = ? AND month = ? AND year = ?", [cust.id, month, year]);
        if ((exists as any[]).length === 0) {
          const routeNonOp = route_non_ops[cust.route_id] || 0;
          const effectiveNights = total_ops - general_non_op - routeNonOp;
          const pricePerNight = cust.price / total_ops;
          const amount = Math.round(pricePerNight * effectiveNights);

          await connection.execute(`
            INSERT INTO bills (
              customer_id, month, year, route_id, tariff_id, tariff_nominal,
              amount, status, total_ops, general_non_op, route_non_op, 
              effective_nights, price_per_night, generated_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Belum Bayar', ?, ?, ?, ?, ?, ?)
          `, [cust.id, month, year, cust.route_id, cust.tariff_id, cust.price, amount, total_ops, general_non_op, routeNonOp, effectiveNights, pricePerNight, generated_by]);
          count++;
        }
      }
      await connection.commit();
      res.json({ success: true, generated: count });
    } catch (err) {
      await connection.rollback();
      res.status(500).json({ success: false, error: (err as Error).message });
    } finally {
      connection.release();
    }
  });

  app.post("/api/payments", async (req, res) => {
    const { bill_id, amount_paid, fine, notes, collector_id } = req.body;
    
    const [rows] = await db.execute("SELECT amount, amount_paid FROM bills WHERE id = ?", [bill_id]);
    const bill = (rows as any[])[0];
    if (!bill) return res.status(404).json({ success: false, message: "Bill not found" });

    const totalPaidBefore = bill.amount_paid || 0;
    const totalPaidAfter = totalPaidBefore + amount_paid;
    const totalDue = bill.amount + (fine || 0);
    
    let newStatus = 'Sebagian';
    if (totalPaidAfter >= totalDue) {
      newStatus = 'Lunas';
    } else if (totalPaidAfter === 0) {
      newStatus = 'Belum Bayar';
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(`
        INSERT INTO payments (bill_id, amount_paid, fine, notes, collector_id)
        VALUES (?, ?, ?, ?, ?)
      `, [bill_id, amount_paid, fine || 0, notes, collector_id]);

      await connection.execute(`
        UPDATE bills 
        SET status = ?, amount_paid = ?, fine = ?, notes = ?, paid_at = NOW()
        WHERE id = ?
      `, [newStatus, totalPaidAfter, fine || 0, notes, bill_id]);

      await connection.commit();
      res.json({ success: true, status: newStatus });
    } catch (err) {
      await connection.rollback();
      res.status(500).json({ success: false, error: (err as Error).message });
    } finally {
      connection.release();
    }
  });

  app.get("/api/bills/check", async (req, res) => {
    const { month, year } = req.query;
    const [rows] = await db.execute("SELECT count(*) as count FROM bills WHERE month = ? AND year = ?", [month, year]);
    res.json({ generated: (rows as any)[0].count > 0 });
  });

  app.get("/api/templates", async (req, res) => {
    const [rows] = await db.execute("SELECT * FROM templates");
    res.json(rows);
  });

  app.get("/api/templates/default/:type", async (req, res) => {
    const [rows] = await db.execute("SELECT * FROM templates WHERE type = ? AND is_default = 1", [req.params.type]);
    const template = (rows as any[])[0];
    if (template) {
      res.json({ ...template, config: JSON.parse(template.config) });
    } else {
      res.status(404).json({ message: "Template not found" });
    }
  });

  app.post("/api/templates", async (req, res) => {
    const { id, name, type, config, is_default } = req.body;
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      if (is_default) {
        await connection.execute("UPDATE templates SET is_default = 0 WHERE type = ?", [type]);
      }
      
      if (id) {
        await connection.execute("UPDATE templates SET name = ?, config = ?, is_default = ? WHERE id = ?", [name, JSON.stringify(config), is_default ? 1 : 0, id]);
        await connection.commit();
        res.json({ success: true });
      } else {
        const [result] = await connection.execute("INSERT INTO templates (name, type, config, is_default) VALUES (?, ?, ?, ?)", [name, type, JSON.stringify(config), is_default ? 1 : 0]);
        await connection.commit();
        res.json({ id: (result as any).insertId });
      }
    } catch (err) {
      await connection.rollback();
      res.status(500).json({ success: false, error: (err as Error).message });
    } finally {
      connection.release();
    }
  });

  app.delete("/api/templates/:id", async (req, res) => {
    const [rows] = await db.execute("SELECT is_default, type FROM templates WHERE id = ?", [req.params.id]);
    const template = (rows as any[])[0];
    if (template?.is_default) {
      return res.status(400).json({ success: false, message: "Cannot delete default template" });
    }
    await db.execute("DELETE FROM templates WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  });

  app.get("/api/reports/daily", async (req, res) => {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const [rows] = await db.execute(`
      SELECT b.*, u.name as customer_name, c.id as customer_code
      FROM bills b
      JOIN customers c ON b.customer_id = c.id
      JOIN users u ON c.user_id = u.id
      WHERE DATE(b.paid_at) = DATE(?) AND b.status = 'Lunas'
    `, [date]);
    res.json(rows);
  });

  app.get("/api/reports/route", async (req, res) => {
    const { month, year } = req.query;
    const [rows] = await db.execute(`
      SELECT r.name as route_name, 
             count(b.id) as total_bills,
             sum(CASE WHEN b.status = 'Lunas' THEN 1 ELSE 0 END) as paid_count,
             sum(b.amount + b.fine) as total_amount,
             sum(CASE WHEN b.status = 'Lunas' THEN b.amount + b.fine ELSE 0 END) as collected_amount
      FROM routes r
      LEFT JOIN customers c ON r.id = c.route_id
      LEFT JOIN bills b ON c.id = b.customer_id AND b.month = ? AND b.year = ?
      GROUP BY r.id
    `, [month, year]);
    res.json(rows);
  });

  app.get("/api/reports/arrears", async (req, res) => {
    const [rows] = await db.execute(`
      SELECT b.*, u.name as customer_name, c.id as customer_code, r.name as route_name
      FROM bills b
      JOIN customers c ON b.customer_id = c.id
      JOIN users u ON c.user_id = u.id
      JOIN routes r ON c.route_id = r.id
      WHERE b.status != 'Lunas'
      ORDER BY b.year DESC, b.month DESC
    `);
    res.json(rows);
  });

  // Vite Middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));
  }

  app.listen(3000, "0.0.0.0", () => {
    console.log("Server running on http://0.0.0.0:3000");
  });
}

startServer();
