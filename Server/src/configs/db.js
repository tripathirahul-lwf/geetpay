import mysql from "mysql2/promise";
import "./env.js";

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "salaryseva",
  waitForConnections: true,
  connectionLimit: 10,
});

// Test the database connection
(async () => {
  try {
    const connection = await db.getConnection();
    console.log("✅ MySQL connection established successfully.");
    connection.release();
  } catch (error) {
    console.error("❌ MySQL connection failed:", error.message);
  }
})();

export default db;
