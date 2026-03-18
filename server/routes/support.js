const express = require('express');
const router = express.Router();
const db = require('../config/db');

/**
 * POST: Student submits a new support ticket
 * URL: http://localhost:5000/api/support/send
 */
router.post('/send', async (req, res) => {
    const { user_id, subject, message } = req.body;

    // Basic validation
    if (!user_id || !subject || !message) {
        return res.status(400).json({ message: "All fields are required to submit a ticket." });
    }

    try {
        const sql = "INSERT INTO support_tickets (user_id, subject, message, status) VALUES (?, ?, ?, 'open')";
        await db.execute(sql, [user_id, subject, message]);
        
        res.status(200).json({ message: "Support ticket submitted successfully!" });
    } catch (err) {
        console.error("Support Post Error:", err);
        res.status(500).json({ message: "Server error: Could not save the ticket." });
    }
});

/**
 * GET: Admin fetches all tickets with student names
 * URL: http://localhost:5000/api/support/all
 */
router.get('/all', async (req, res) => {
    try {
        // We JOIN with the users table so the Admin sees the Student's name and index number
        const sql = `
            SELECT 
                t.id, 
                u.name, 
                u.index_number, 
                t.subject, 
                t.message, 
                t.status, 
                t.created_at 
            FROM support_tickets t 
            JOIN users u ON t.user_id = u.id 
            ORDER BY t.created_at DESC`;

        const [results] = await db.execute(sql);
        res.json(results);
    } catch (err) {
        console.error("Support Fetch Error:", err);
        res.status(500).json({ message: "Failed to retrieve support tickets." });
    }
});

/**
 * PUT: Admin marks a ticket as resolved
 * URL: http://localhost:5000/api/support/resolve/:id
 */
router.put('/resolve/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const sql = "UPDATE support_tickets SET status = 'resolved' WHERE id = ?";
        await db.execute(sql, [id]);
        res.json({ message: "Ticket marked as resolved." });
    } catch (err) {
        res.status(500).json({ message: "Update failed." });
    }
});

module.exports = router;