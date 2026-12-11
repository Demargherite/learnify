
import express from 'express';
import pool from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Protect all Analytics API endpoints
router.use(authenticateToken);

// ==========================================
// GET LEARNING ANALYTICS
// GET /api/analytics
// ==========================================
router.get('/', async (req, res) => {
    try {
        const userId = req.user.userId;

        // ==========================================
        // 1. SESSION STATISTICS
        // ==========================================

        const [stats] = await pool.execute(
            `SELECT
                COUNT(*) AS totalSessions,
                COALESCE(SUM(completed = TRUE), 0) AS completedSessions,
                COALESCE(SUM(completed = FALSE), 0) AS pendingSessions
             FROM learning_sessions
             WHERE user_id = ?`,
            [userId]
        );

        const total = Number(stats[0].totalSessions);
        const completed = Number(stats[0].completedSessions);
        const pending = Number(stats[0].pendingSessions);

        // Calculate learning progress
        const progressPercentage = total > 0
            ? Math.round((completed / total) * 100)
            : 0;

        // ==========================================
        // 2. WEEKLY ACTIVITY
        // Sessions created within the last 7 days
        // ==========================================

        const [weeklyActivity] = await pool.execute(
            `SELECT
                DATE(created_at) AS activityDate,
                COUNT(*) AS total
             FROM learning_sessions
             WHERE user_id = ?
               AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
               AND created_at < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
             GROUP BY DATE(created_at)
             ORDER BY activityDate ASC`,
            [userId]
        );

        // Convert MySQL COUNT values into JavaScript numbers
        const formattedWeeklyActivity = weeklyActivity.map(activity => ({
            activityDate: activity.activityDate,
            total: Number(activity.total)
        }));

        // ==========================================
        // 3. TOTAL NOTES
        // ==========================================

        const [noteStats] = await pool.execute(
            `SELECT COUNT(*) AS totalNotes
             FROM learning_notes
             WHERE user_id = ?`,
            [userId]
        );

        const totalNotes = Number(noteStats[0].totalNotes);

        // ==========================================
        // 4. RECENT SESSIONS
        // Retrieve the latest 5 sessions
        // ==========================================

        const [recentSessions] = await pool.execute(
            `SELECT
                session_id,
                title,
                description,
                completed,
                created_at
             FROM learning_sessions
             WHERE user_id = ?
             ORDER BY created_at DESC
             LIMIT 5`,
            [userId]
        );

        // ==========================================
        // 5. RETURN ANALYTICS RESPONSE
        // ==========================================

        return res.status(200).json({
            success: true,
            analytics: {
                totalSessions: total,
                completedSessions: completed,
                pendingSessions: pending,
                progressPercentage,
                totalNotes,
                weeklyActivity: formattedWeeklyActivity,
                recentSessions
            }
        });

    } catch (error) {
        console.error('Analytics error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve analytics.'
        });
    }
});

// ==========================================
// EXPORT ROUTER
// ==========================================

export default router;
