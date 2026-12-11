
import express from 'express';
import pool from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Protect all Notes API endpoints
router.use(authenticateToken);

// ==========================================
// GET ALL NOTES
// GET /api/notes
// ==========================================
router.get('/', async (req, res) => {
    try {
        const [notes] = await pool.execute(
            `SELECT
                note_id,
                title,
                content,
                is_favorite AS favorite,
                is_pinned AS pinned,
                created_at,
                updated_at
             FROM learning_notes
             WHERE user_id = ?
             ORDER BY is_pinned DESC, updated_at DESC`,
            [req.user.userId]
        );

        return res.status(200).json({
            success: true,
            notes
        });

    } catch (error) {
        console.error('Get notes error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve notes.'
        });
    }
});

// ==========================================
// CREATE NOTE
// POST /api/notes
// ==========================================
router.post('/', async (req, res) => {
    try {
        const { title, content } = req.body;

        if (
            typeof title !== 'string' ||
            !title.trim() ||
            typeof content !== 'string' ||
            !content.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required.'
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO learning_notes
                (user_id, title, content)
             VALUES (?, ?, ?)`,
            [
                req.user.userId,
                title.trim(),
                content.trim()
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Note created successfully.',
            noteId: result.insertId
        });

    } catch (error) {
        console.error('Create note error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to create note.'
        });
    }
});

// ==========================================
// GET SINGLE NOTE
// GET /api/notes/:id
// ==========================================
router.get('/:id', async (req, res) => {
    try {
        const noteId = Number(req.params.id);

        if (!Number.isInteger(noteId) || noteId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid note ID.'
            });
        }

        const [notes] = await pool.execute(
            `SELECT
                note_id,
                title,
                content,
                is_favorite AS favorite,
                is_pinned AS pinned,
                created_at,
                updated_at
             FROM learning_notes
             WHERE note_id = ? AND user_id = ?`,
            [noteId, req.user.userId]
        );

        if (notes.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Note not found.'
            });
        }

        return res.status(200).json({
            success: true,
            note: notes[0]
        });

    } catch (error) {
        console.error('Get single note error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve note.'
        });
    }
});

// ==========================================
// UPDATE NOTE
// PUT /api/notes/:id
// ==========================================
router.put('/:id', async (req, res) => {
    try {
        const noteId = Number(req.params.id);
        const { title, content } = req.body;

        if (!Number.isInteger(noteId) || noteId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid note ID.'
            });
        }

        if (
            typeof title !== 'string' ||
            !title.trim() ||
            typeof content !== 'string' ||
            !content.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Title and content are required.'
            });
        }

        // Check note ownership
        const [notes] = await pool.execute(
            `SELECT note_id
             FROM learning_notes
             WHERE note_id = ? AND user_id = ?`,
            [noteId, req.user.userId]
        );

        if (notes.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Note not found.'
            });
        }

        await pool.execute(
            `UPDATE learning_notes
             SET title = ?, content = ?
             WHERE note_id = ? AND user_id = ?`,
            [
                title.trim(),
                content.trim(),
                noteId,
                req.user.userId
            ]
        );

        return res.status(200).json({
            success: true,
            message: 'Note updated successfully.'
        });

    } catch (error) {
        console.error('Update note error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update note.'
        });
    }
});

// ==========================================
// UPDATE FAVOURITE / PINNED STATUS
// PATCH /api/notes/:id/status
// ==========================================
router.patch('/:id/status', async (req, res) => {
    try {
        const noteId = Number(req.params.id);
        const { favorite, pinned } = req.body;

        if (!Number.isInteger(noteId) || noteId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid note ID.'
            });
        }

        if (
            typeof favorite !== 'boolean' &&
            typeof pinned !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Provide favorite or pinned as a boolean.'
            });
        }

        // Check whether note exists and belongs to user
        const [notes] = await pool.execute(
            `SELECT note_id
             FROM learning_notes
             WHERE note_id = ? AND user_id = ?`,
            [noteId, req.user.userId]
        );

        if (notes.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Note not found.'
            });
        }

        const fields = [];
        const values = [];

        if (typeof favorite === 'boolean') {
            fields.push('is_favorite = ?');
            values.push(favorite);
        }

        if (typeof pinned === 'boolean') {
            fields.push('is_pinned = ?');
            values.push(pinned);
        }

        values.push(noteId, req.user.userId);

        await pool.execute(
            `UPDATE learning_notes
             SET ${fields.join(', ')}
             WHERE note_id = ? AND user_id = ?`,
            values
        );

        return res.status(200).json({
            success: true,
            message: 'Note status updated successfully.'
        });

    } catch (error) {
        console.error('Update note status error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update note status.'
        });
    }
});

// ==========================================
// DELETE NOTE
// DELETE /api/notes/:id
// ==========================================
router.delete('/:id', async (req, res) => {
    try {
        const noteId = Number(req.params.id);

        if (!Number.isInteger(noteId) || noteId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid note ID.'
            });
        }

        const [result] = await pool.execute(
            `DELETE FROM learning_notes
             WHERE note_id = ? AND user_id = ?`,
            [noteId, req.user.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Note not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Note deleted successfully.'
        });

    } catch (error) {
        console.error('Delete note error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to delete note.'
        });
    }
});

// ==========================================
// EXPORT ROUTER
// ==========================================
export default router;
