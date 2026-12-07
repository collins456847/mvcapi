
const express = require('express');
const authController = require('../controllers/authController');
const { uploadAvatar } = require('../middleware/uploadMiddleware');

const router = express.Router();

// Run Multer only for multipart/form-data requests.
const handleAvatarUpload = (req, res, next) => {
    if (req.is('multipart/form-data')) {
        return uploadAvatar(req, res, next);
    }

    next();
};

router.post(
    '/signup',
    handleAvatarUpload,
    authController.signup
);

router.post('/login', authController.login);

module.exports = router;
