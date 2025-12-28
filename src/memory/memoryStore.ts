import sqlite3 from "sqlite3";
import path from "path";

sqlite3.verbose();

// ---- DB PATH ----
const dbPath = path.join(process.cwd(), "memory.db");

// ---- OPEN DB SAFELY ----
export const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error(" Failed to open SQLite DB:", err);
  } else {
    console.log(" SQLite DB opened at:", dbPath);
  }
});

export function initMemoryStore() {

  db.serialize(() => {

    db.run(`
      CREATE TABLE IF NOT EXISTS vendor_memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vendor TEXT,
        pattern TEXT,
        meaning TEXT,
        confidence REAL
      )
    `, (err) => err && console.error("vendor_memory error:", err));

    db.run(`
      CREATE TABLE IF NOT EXISTS correction_memory (
        vendor TEXT,
        field TEXT,
        rule TEXT,
        confidence REAL,
        UNIQUE(vendor, field, rule)
      )
    `, (err) => err && console.error("correction_memory error:", err));

    db.run(`
      CREATE TABLE IF NOT EXISTS resolution_memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoiceId TEXT,
        vendor TEXT,
        decision TEXT
      )
    `, (err) => err && console.error("resolution_memory error:", err));

    db.run(`
      CREATE TABLE IF NOT EXISTS duplicate_memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        vendor TEXT,
        invoiceNumber TEXT,
        invoiceDate TEXT
      )
    `, (err) => err && console.error("duplicate_memory error:", err));

    db.run(`
      CREATE TABLE IF NOT EXISTS po_memory (
        vendor TEXT,
        sku TEXT,
        poNumber TEXT,
        confidence REAL,
        PRIMARY KEY (vendor, sku, poNumber)
      )
    `, (err) => err && console.error("po_memory error:", err));

  });

  console.log(" Memory DB initialized");
}
