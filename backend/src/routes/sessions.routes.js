
import express from 'express';
import pool from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Protect all Sessions API endpoints
router.use(authenticateToken);

// Validate session ID
function getValidSessionId(id) {
    const sessionId = Number(id);

    if (!Number.isInteger(sessionId) || sessionId <= 0) {
        return null;
    }

    return sessionId;
}

// ==========================================
// GET ALL SESSIONS
// GET /api/sessions
// ==========================================
router.get('/', async (req, res) => {
    try {
        const [sessions] = await pool.execute(
            `SELECT *
             FROM learning_sessions
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.user.userId]
        );

        return res.status(200).json({
            success: true,
            sessions
        });

    } catch (error) {
        console.error('Get sessions error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve sessions.'
        });
    }
});

// ==========================================
// CREATE SESSION
// POST /api/sessions
// ==========================================
router.post('/', async (req, res) => {
    try {
        const { title, description = '' } = req.body;

        if (
            typeof title !== 'string' ||
            !title.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Session title is required.'
            });
        }

        if (typeof description !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Session description must be a string.'
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO learning_sessions
             (user_id, title, description)
             VALUES (?, ?, ?)`,
            [
                req.user.userId,
                title.trim(),
                description.trim()
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Session created successfully.',
            sessionId: result.insertId
        });

    } catch (error) {
        console.error('Create session error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to create session.'
        });
    }
});

// ==========================================
// GET SINGLE SESSION
// GET /api/sessions/:id
// ==========================================
router.get('/:id', async (req, res) => {
    try {
        const sessionId = getValidSessionId(req.params.id);

        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: 'Invalid session ID.'
            });
        }

        const [sessions] = await pool.execute(
            `SELECT *
             FROM learning_sessions
             WHERE session_id = ? AND user_id = ?`,
            [sessionId, req.user.userId]
        );

        if (sessions.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Session not found.'
            });
        }

        return res.status(200).json({
            success: true,
            session: sessions[0]
        });

    } catch (error) {
        console.error('Get single session error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve session.'
        });
    }
});

// ==========================================
// UPDATE SESSION
// PUT /api/sessions/:id
// ==========================================
router.put('/:id', async (req, res) => {
    try {
        const sessionId = getValidSessionId(req.params.id);
        const { title, description = '' } = req.body;

        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: 'Invalid session ID.'
            });
        }

        if (
            typeof title !== 'string' ||
            !title.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Session title is required.'
            });
        }

        if (typeof description !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Session description must be a string.'
            });
        }

        // Check session ownership
        const [sessions] = await pool.execute(
            `SELECT session_id
             FROM learning_sessions
             WHERE session_id = ? AND user_id = ?`,
            [sessionId, req.user.userId]
        );

        if (sessions.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Session not found.'
            });
        }

        await pool.execute(
            `UPDATE learning_sessions
             SET title = ?, description = ?
             WHERE session_id = ? AND user_id = ?`,
            [
                title.trim(),
                description.trim(),
                sessionId,
                req.user.userId
            ]
        );

        return res.status(200).json({
            success: true,
            message: 'Session updated successfully.'
        });

    } catch (error) {
        console.error('Update session error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update session.'
        });
    }
});

// ==========================================
// UPDATE COMPLETION STATUS
// PATCH /api/sessions/:id/completion
// ==========================================
router.patch('/:id/completion', async (req, res) => {
    try {
        const sessionId = getValidSessionId(req.params.id);
        const { completed } = req.body;

        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: 'Invalid session ID.'
            });
        }

        if (typeof completed !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'Completed must be true or false.'
            });
        }

        // Check session ownership
        const [sessions] = await pool.execute(
            `SELECT session_id
             FROM learning_sessions
             WHERE session_id = ? AND user_id = ?`,
            [sessionId, req.user.userId]
        );

        if (sessions.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Session not found.'
            });
        }

        await pool.execute(
            `UPDATE learning_sessions
             SET completed = ?
             WHERE session_id = ? AND user_id = ?`,
            [
                completed,
                sessionId,
                req.user.userId
            ]
        );

        return res.status(200).json({
            success: true,
            message: 'Session status updated successfully.'
        });

    } catch (error) {
        console.error('Update completion status error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update session status.'
        });
    }
});

// ==========================================
// DELETE SESSION
// DELETE /api/sessions/:id
// ==========================================
router.delete('/:id', async (req, res) => {
    try {
        const sessionId = getValidSessionId(req.params.id);

        if (!sessionId) {
            return res.status(400).json({
                success: false,
                message: 'Invalid session ID.'
            });
        }

        const [result] = await pool.execute(
            `DELETE FROM learning_sessions
             WHERE session_id = ? AND user_id = ?`,
            [
                sessionId,
                req.user.userId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Session not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Session deleted successfully.'
        });

    } catch (error) {
        console.error('Delete session error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to delete session.'
        });
    }
});

// ==========================================
// EXPORT ROUTER
// ==========================================
export default router;
