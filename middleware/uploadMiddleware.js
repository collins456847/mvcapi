
const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed.'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 3 * 1024 * 1024
    }
});

// One profile picture per user
const uploadAvatar = upload.single('avatar');

// Maximum five images per article
const uploadArticleImages = upload.array('images', 5);

module.exports = {
    uploadAvatar,
    uploadArticleImages
};
