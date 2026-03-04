// Creates a clean 404 error if an undefined route is hit
const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

// Global error handler
const errorHandler = (err, req, res, next) => {
    // If status code is 200, but there's an error, change it to 500 (Server Error)
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;

    // Handle invalid Mongoose ObjectIds (e.g. GET /api/tasks/123 -> CastError)
    if (err.name === 'CastError' && err.kind === 'ObjectId') {
        statusCode = 404;
        message = 'Resource not found. Invalid ID format.';
    }

    res.status(statusCode).json({
        success: false,
        message: message,
        // Only show the stack trace during development to prevent leaking info
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

module.exports = { notFound, errorHandler };
