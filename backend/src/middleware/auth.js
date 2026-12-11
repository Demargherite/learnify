
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export function authenticateToken(req, res, next) {
    console.log('\n========== AUTH DEBUG ==========');
    console.log('Request:', req.method, req.originalUrl);
    console.log('Middleware file: src/middleware/auth.js');
    console.log('JWT_SECRET configured:', Boolean(process.env.JWT_SECRET));

    const authHeader = req.headers.authorization;

    console.log('Authorization header exists:', Boolean(authHeader));
    console.log(
        'Authorization scheme:',
        authHeader?.split(' ')[0] || 'MISSING'
    );

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.log('AUTH RESULT: Missing Bearer token');

        return res.status(401).json({
            success: false,
            message: 'Authentication token is required.'
        });
    }

    const token = authHeader.slice(7).trim();

    console.log('Token received:', Boolean(token));
    console.log('Token length:', token.length);

    if (!token) {
        console.log('AUTH RESULT: Empty token');

        return res.status(401).json({
            success: false,
            message: 'Authentication token is required.'
        });
    }

    if (!process.env.JWT_SECRET) {
        console.error('AUTH ERROR: JWT_SECRET is missing');

        return res.status(500).json({
            success: false,
            message: 'Server authentication configuration error.'
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        console.log('JWT verification: SUCCESS');
        console.log('Authenticated user ID:', decoded.userId);
        console.log('================================\n');

        if (!decoded.userId) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token.'
            });
        }

        req.user = {
            userId: decoded.userId
        };

        next();

    } catch (error) {
        console.error('JWT VERIFICATION FAILED');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.log('================================\n');

        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token.'
        });
    }
}
