
import 'dotenv/config';

import express from 'express';
import cors from 'cors';

import pool from './config/db.js';

import authRoutes from './routes/auth.routes.js';
import sessionRoutes from './routes/sessions.routes.js';
import noteRoutes from './routes/notes.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';

// Initialise Express
const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// 1. MIDDLEWARE
// ==========================================

const allowedOrigins = [
    'http://localhost:4200'
];

app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({
    extended: true,
    limit: '1mb'
}));

// ==========================================
// 2. ROOT ROUTE
// ==========================================

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to Learnify API!',
        status: 'Backend is running.'
    });
});

// ==========================================
// 3. API ROUTES
// ==========================================

app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/analytics', analyticsRoutes);

// ==========================================
// 4. 404 NOT FOUND HANDLER
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.originalUrl} not found.`
    });
});

// ==========================================
// 5. GLOBAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
    console.error('Unhandled application error:', error);

    if (res.headersSent) {
        return next(error);
    }

    return res.status(500).json({
        success: false,
        message: 'An unexpected server error occurred.'
    });
});

// ==========================================
// 6. START SERVER
// ==========================================

let server;

async function startServer() {
    try {
        // Check MySQL connection before starting API
        await pool.query('SELECT 1');

        console.log('MySQL database connected successfully.');

        server = app.listen(PORT, () => {
            console.log(`Learnify API running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
}

// ==========================================
// 7. GRACEFUL SERVER SHUTDOWN
// ==========================================

async function shutdown(signal) {
    console.log(`\n${signal} received. Shutting down Learnify API...`);

    if (!server) {
        process.exit(0);
        return;
    }

    server.close(async () => {
        try {
            await pool.end();

            console.log('MySQL connection pool closed.');
            console.log('Learnify API stopped successfully.');

            process.exit(0);

        } catch (error) {
            console.error('Error during shutdown:', error.message);
            process.exit(1);
        }
    });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// ==========================================
// 8. RUN APPLICATION
// ==========================================

startServer();
