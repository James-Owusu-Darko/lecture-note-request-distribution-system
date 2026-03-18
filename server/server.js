const express = require("express");
const cors = require("cors");
const path = require("path");

// 1. Import Config & Routes
const db = require("./config/db");
const authRoutes = require("./routes/auth");
const bookRoutes = require("./routes/books");
const requestRoutes = require("./routes/requests");
const announcementRoutes = require("./routes/announcements");
const supportRoutes = require("./routes/support"); // FIXED: Un-commented this

const app = express();

// 2. Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static client from server/public
app.use(express.static(path.join(__dirname, 'public')));

// 3. API Route Assignments
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/support", supportRoutes); // FIXED: This is now active

// 4. Default Root Route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'welcome.html'));
});

// Health endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "Healthy", version: "1.0.0" });
});

// 5. Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong on the server!" });
});

// 6. Start the Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
  🚀 Server is roaring to life!
  📡 Listening on: http://localhost:${PORT}
  🛠️  Press Ctrl+C to stop
  `);
});