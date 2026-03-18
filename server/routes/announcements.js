const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST: Admin sends announcement
router.post('/send', async (req, res) => {
    const { title, message } = req.body;

    if (!title || !message) {
        return res.status(400).json({ message: "Title and message are required" });
    }

    try {
        // Use CURRENT_TIMESTAMP or NOW()
        const sql = "INSERT INTO announcements (title, message) VALUES (?, ?)";
        await db.execute(sql, [title, message]);
        
        res.status(200).json({ message: "Announcement broadcasted successfully" });
    } catch (err) {
        console.error("Database Error:", err);
        res.status(500).json({ message: "Failed to post announcement" });
    }
});

// GET: Students fetch all announcements
router.get('/all', async (req, res) => {
    try {
        // Fetching the 10 most recent to give students more history
        const sql = "SELECT id, title, message, created_at FROM announcements ORDER BY created_at DESC LIMIT 10";
        const [results] = await db.execute(sql);
        res.json(results);
    } catch (err) {
        console.error("Fetch Error:", err);
        res.status(500).json({ message: "Could not retrieve announcements" });
    }
});

// DELETE: Admin can remove old announcements
router.delete('/delete/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.execute("DELETE FROM announcements WHERE id = ?", [id]);
        res.json({ message: "Announcement deleted" });
    } catch (err) {
        res.status(500).json({ message: "Delete failed" });
    }
});

module.exports = router;