const express = require("express");
const router = express.Router();
const db = require("../config/db");

// 1. ROUTE: Student makes a new request
router.post("/add", async (req, res) => {
    const { user_id, book_id } = req.body; // Using user_id for consistency

    try {
        const sql = "INSERT INTO requests (user_id, book_id, status, is_read) VALUES (?, ?, 'pending', 0)";
        await db.execute(sql, [user_id, book_id]);
        res.status(201).json({ message: "Request submitted successfully!" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to submit request" });
    }
});

// 2. ROUTE: Get requests for a specific student (Dashboard)
router.get("/user/:id", async (req, res) => {
    try {
        const sql = `
            SELECT r.id, b.title, r.status, r.request_date 
            FROM requests r 
            JOIN books b ON r.book_id = b.id 
            WHERE r.user_id = ?
            ORDER BY r.request_date DESC
        `;
        const [results] = await db.execute(sql, [req.params.id]);
        res.json(results);
    } catch (err) {
        res.status(500).json({ message: "Could not fetch history" });
    }
});

// 3. ROUTE: Admin updates status (Mark as Delivered)
router.put("/update-status/:id", async (req, res) => {
    const { status } = req.body; 
    try {
        const sql = "UPDATE requests SET status = ?, is_read = 0 WHERE id = ?";
        await db.execute(sql, [status, req.params.id]);
        res.json({ message: `Status updated to ${status}` });
    } catch (err) {
        res.status(500).json({ message: "Update failed" });
    }
});

// 4. ROUTE: Admin Panel (All requests with Search/Filter)
router.get("/admin/all", async (req, res) => {
    const { search, status } = req.query;
    let sql = `
        SELECT r.id, u.name, u.index_number, b.title, r.status, r.request_date 
        FROM requests r 
        JOIN users u ON r.user_id = u.id 
        JOIN books b ON r.book_id = b.id
        WHERE 1=1
    `; 
    let params = [];

    if (search) {
        sql += " AND (u.name LIKE ? OR u.index_number LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
    }
    if (status && status !== "all") {
        sql += " AND r.status = ?";
        params.push(status);
    }

    sql += " ORDER BY r.request_date DESC";

    try {
        const [results] = await db.execute(sql, params);
        res.json(results);
    } catch (err) {
        res.status(500).json({ message: "Fetch error" });
    }
});

// 5. ROUTE: Notifications for Students
router.get("/notifications/:userId", async (req, res) => {
    try {
        const sql = `
            SELECT r.id, b.title 
            FROM requests r 
            JOIN books b ON r.book_id = b.id 
            WHERE r.user_id = ? AND r.status = 'delivered' AND r.is_read = 0`;
        const [results] = await db.execute(sql, [req.params.userId]);
        res.json(results);
    } catch (err) {
        res.status(500).json({ message: "Notification error" });
    }
});

// 6. ROUTE: Clear Notification
router.put("/notifications/read/:requestId", async (req, res) => {
    try {
        await db.execute("UPDATE requests SET is_read = 1 WHERE id = ?", [req.params.requestId]);
        res.json({ message: "Notification cleared" });
    } catch (err) {
        res.status(500).json({ message: "Update failed" });
    }
});

// // Get all requests by a specific Student (User ID)
// router.get("/user/:id", async (req, res) => {
//     try {
//         const sql = `
//             SELECT r.id, b.title, r.status, r.request_date 
//             FROM requests r 
//             JOIN books b ON r.book_id = b.id 
//             WHERE r.user_id = ?`;
//         const [results] = await db.execute(sql, [req.params.id]);
//         res.json(results);
//     } catch (err) {
//         res.status(500).json({ error: "Failed to fetch student history" });
//     }
// });

// Get all students who requested a specific Book
router.get("/book/:id", async (req, res) => {
    try {
        const sql = `
            SELECT 
                r.id, 
                u.name, 
                u.index_number, 
                r.status, 
                r.request_date 
            FROM requests r 
            JOIN users u ON r.user_id = u.id 
            WHERE r.book_id = ?
            ORDER BY r.request_date DESC`;
        
        const [results] = await db.execute(sql, [req.params.id]);
        res.json(results);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch student list for this book." });
    }
});

// 7. ROUTE: Admin Stats (The "Money" Route)
router.get("/admin/stats", async (req, res) => {
    try {
        const sql = `
            SELECT 
                COUNT(*) as totalRequests,
                SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) as pendingCount,
                SUM(CASE WHEN r.status = 'delivered' THEN 1 ELSE 0 END) as deliveredCount,
                IFNULL(SUM(b.price), 0) as totalRevenue
            FROM requests r
            JOIN books b ON r.book_id = b.id
        `;
        const [results] = await db.execute(sql);
        res.json(results[0]);
    } catch (err) {
        res.status(500).json({ message: "Stats error" });
    }
});

module.exports = router;