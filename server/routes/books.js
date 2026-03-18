const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ROUTE: Add a New Book (Admin only)
router.post("/add", async (req, res) => {
    const { title, course, price, description } = req.body;

    // Basic Validation
    if (!title || !course || !price) {
        return res.status(400).json({ message: "Title, Course, and Price are required fields." });
    }

    try {
        const sql = "INSERT INTO books (title, course, price, description) VALUES (?, ?, ?, ?)";
        const [result] = await db.execute(sql, [title, course, price, description || '']);
        
        res.status(201).json({ 
            message: "Book added successfully!", 
            bookId: result.insertId 
        });
    } catch (err) {
        console.error("Database Error:", err);
        res.status(500).json({ message: "Failed to add book to inventory." });
    }
});

// ROUTE: View All Books (For Students & Admin)
router.get("/all", async (req, res) => {
    try {
        const sql = "SELECT * FROM books ORDER BY title ASC";
        const [results] = await db.execute(sql);
        res.json(results);
    } catch (err) {
        console.error("Fetch Error:", err);
        res.status(500).json({ message: "Could not retrieve books." });
    }
});

// ROUTE: Update Book Details (Useful for price changes)
router.put("/update/:id", async (req, res) => {
    const { title, course, price, description } = req.body;
    const { id } = req.params;

    try {
        const sql = "UPDATE books SET title = ?, course = ?, price = ?, description = ? WHERE id = ?";
        await db.execute(sql, [title, course, price, description, id]);
        res.json({ message: "Book updated successfully!" });
    } catch (err) {
        res.status(500).json({ message: "Update failed." });
    }
});

// ROUTE: Delete a book
router.delete("/delete/:id", async (req, res) => {
    const { id } = req.params;
    
    try {
        // Optional: Check if there are active requests for this book before deleting
        await db.execute("DELETE FROM books WHERE id = ?", [id]);
        res.json({ message: "Book deleted successfully!" });
    } catch (err) {
        console.error("Delete Error:", err);
        res.status(500).json({ message: "Could not delete the book. It might be linked to a student request." });
    }
});

module.exports = router;