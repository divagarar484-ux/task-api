/**
 * config.js – served dynamically by the Express server.
 * The server injects its own public URL so the frontend always
 * knows where the API lives, whether it's localhost or Render.
 */
window.__BACKEND_URL__ = '';   // empty = same origin (works on localhost:5000)
