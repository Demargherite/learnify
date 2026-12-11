
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import pool from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

dotenv.config();

const router = express.Router();

// ==========================================
// JWT CONFIGURATION
// ==========================================

function createToken(userId) {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured.');
    }

    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        }
    );
}

// ==========================================
// REGISTER
// ==========================================

router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [existingUsers] = await pool.execute(
            'SELECT user_id FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const [result] = await pool.execute(
            `INSERT INTO users (name, email, password)
             VALUES (?, ?, ?)`,
            [name.trim(), normalizedEmail, hashedPassword]
        );

        const userId = result.insertId;
        const token = createToken(userId);

        return res.status(201).json({
            success: true,
            message: 'Registration successful.',
            token,
            user: {
                userId,
                name: name.trim(),
                email: normalizedEmail
            }
        });

    } catch (error) {
        console.error('Register error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Registration failed.'
        });
    }
});

// ==========================================
// LOGIN
// ==========================================

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [users] = await pool.execute(
            `SELECT user_id, name, email, password
             FROM users
             WHERE email = ?`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const user = users[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const token = createToken(user.user_id);

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            token,
            user: {
                userId: user.user_id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Login failed.'
        });
    }
});

// ==========================================
// GET CURRENT USER
// ==========================================

router.get('/me', authenticateToken, async (req, res) => {
    try {
        const [users] = await pool.execute(
            `SELECT user_id, name, email
             FROM users
             WHERE user_id = ?`,
            [req.user.userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        const user = users[0];

        return res.status(200).json({
            success: true,
            user: {
                userId: user.user_id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Get current user error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve user.'
        });
    }
});

export default router;
