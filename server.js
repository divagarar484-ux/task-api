require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

const app = express();

// ── CORS ─────────────────────────────────────────────────────────────────────
const alwaysAllowed = [
    'http://localhost:5000',
    'http://localhost:3000',
    'http://127.0.0.1:5000',
    'http://127.0.0.1:3000',
];
const envOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : ['https://divagarar484-ux.github.io'];

const allowedOrigins = [...new Set([...alwaysAllowed, ...envOrigins])];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        callback(new Error(`CORS: Origin ${origin} not allowed`));
    },
    credentials: true,
}));

app.use(express.json());

// ── DYNAMIC CONFIG ────────────────────────────────────────────────────────────
// Serves /config.js with the backend's own public URL injected.
// On localhost → empty string (same-origin). On Render → APP_URL env var.
app.get('/config.js', (req, res) => {
    const backendUrl = process.env.APP_URL || '';   // e.g. https://task-api-xxxx.onrender.com
    res.setHeader('Content-Type', 'application/javascript');
    res.send(`window.__BACKEND_URL__ = '${backendUrl}';`);
});

app.use(express.static('public')); // Serve frontend files

// ── DATABASE ──────────────────────────────────────────────────────────────────
connectDB();

// ── API ROUTES ────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// ── ERROR HANDLING ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── START ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    console.log(`🌐 CORS allowed origins: ${allowedOrigins.join(', ')}`);
});

