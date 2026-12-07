
const multer = require('multer');

// Handles requests sent to endpoints that do not exist.
const notFound = (req, res, next) => {
    res.status(404).json({
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
};

// Handles application and image-upload errors.
const errorHandler = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                message: 'Each image must not exceed 3 MB.'
            });
        }

        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                message: 'An article cannot have more than 5 images.'
            });
        }

        return res.status(400).json({
            message: err.message
        });
    }

    if (err.message === 'Only image files are allowed.') {
        return res.status(400).json({
            message: err.message
        });
    }

    console.error(err);

    return res.status(500).json({
        message: 'Something went wrong on the server.'
    });
};

module.exports = { notFound, errorHandler };
