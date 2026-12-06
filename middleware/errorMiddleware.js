// Handles requests sent to endpoints that do not exist.
const notFound = (req, res, next) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

module.exports = { notFound };
