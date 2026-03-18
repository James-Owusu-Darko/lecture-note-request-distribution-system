const mysql = require("mysql2");

// Create a connection pool for better performance with multiple students
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "lecture_note_request_system",
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test the connection on startup
pool.getConnection((err, connection) => {
  if (err) {
    console.error("❌ Database connection failed!");
    console.error("Error details: " + err.message);
    console.log("\n💡 Tip: Make sure MySQL is started in your XAMPP Control Panel.");
    return;
  }
  console.log("✅ Connected to MySQL via XAMPP (Connection Pool Active)!");
  connection.release(); // Return the connection to the pool
});

// Export the promise-based version for cleaner async/await code later
module.exports = pool.promise();