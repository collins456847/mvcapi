
const express = require('express');
const articleController = require('../controllers/articleController');
const validateArticle = require('../middleware/validateArticle');
const requireAuth = require('../middleware/requireAuth');
const { uploadArticleImages } = require('../middleware/uploadMiddleware');

const router = express.Router();

// All article endpoints require a valid JWT.
router.use(requireAuth);

router.get('/', articleController.getAllArticles);
router.get('/search', articleController.searchArticles);
router.get('/:id', articleController.getArticleById);

// Upload middleware must run before validation.
router.post(
    '/',
    uploadArticleImages,
    validateArticle,
    articleController.createArticle
);

router.put(
    '/:id',
    uploadArticleImages,
    validateArticle,
    articleController.updateArticle
);

router.delete('/:id', articleController.deleteArticle);

module.exports = router;
