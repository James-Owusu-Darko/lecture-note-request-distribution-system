const express = require("express");
const router = express.Router();
const db = require("../config/db"); // Ensure this path is correct
const bcrypt = require("bcryptjs");

// REGISTRATION ROUTE
router.post("/register", async (req, res) => {
    const { index_number, name, password, role } = req.body;

    if (!index_number || !name || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        // 1. Check if user already exists
        const [existingUser] = await db.execute("SELECT id FROM users WHERE index_number = ?", [index_number]);
        if (existingUser.length > 0) {
            return res.status(400).json({ message: "Index number already registered" });
        }

        // 2. Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Insert user
        const sql = "INSERT INTO users (index_number, name, password, role) VALUES (?, ?, ?, ?)";
        await db.execute(sql, [index_number, name, hashedPassword, role || 'student']);

        res.status(201).json({ message: "User registered successfully!" });
    } catch (err) {
        console.error("Registration Error:", err);
        res.status(500).json({ message: "Registration failed. Please try again." });
    }
});

// LOGIN ROUTE
router.post("/login", async (req, res) => {
    const { index_number, password } = req.body;

    try {
        const sql = "SELECT * FROM users WHERE index_number = ?";
        const [results] = await db.execute(sql, [index_number]);

        if (results.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        const user = results[0];

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        res.json({ 
            message: "Login successful", 
            user: { 
                id: user.id, 
                name: user.name, 
                index_number: user.index_number, // Added for frontend context
                role: user.role 
            } 
        });
    } catch (err) {
        console.error("Login Error:", err);
        res.status(500).json({ message: err.message || "Server error during login" });
    }
});

// GET ALL USERS (Admin Feature)
router.get("/users", async (req, res) => {
    try {
        const sql = "SELECT id, name, index_number, role, created_at FROM users ORDER BY created_at DESC";
        const [results] = await db.execute(sql);
        res.json(results);
    } catch (err) {
        res.status(500).json({ message: err.message || "Could not remove user" });
    }
});

// DELETE A USER
router.delete("/users/:id", async (req, res) => {
    try {
        await db.execute("DELETE FROM users WHERE id = ?", [req.params.id]);
        res.json({ message: "User removed successfully" });
    } catch (err) {
        res.status(500).json({ message: "Could not remove user" });
    }
});

module.exports = router;