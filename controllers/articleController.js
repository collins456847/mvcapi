
const mongoose = require('mongoose');
const Article = require('../models/article');
const cloudinary = require('../config/cloudinary');

// Upload one image buffer to Cloudinary.
const uploadToCloudinary = (fileBuffer, folder) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(fileBuffer);
    });
};

// Upload multiple images and clean up successful uploads if one fails.
const uploadImages = async (files, folder) => {
    const uploadedImages = [];

    try {
        for (const file of files) {
            const result = await uploadToCloudinary(file.buffer, folder);

            uploadedImages.push({
                url: result.secure_url,
                publicId: result.public_id
            });
        }

        return uploadedImages;
    } catch (error) {
        await Promise.allSettled(
            uploadedImages.map(image =>
                cloudinary.uploader.destroy(image.publicId)
            )
        );

        throw error;
    }
};

// Retrieve all articles.
exports.getAllArticles = async (req, res) => {
    try {
        const articles = await Article.find()
            .populate('userId', 'name email avatar');

        return res.status(200).json({
            message: 'Articles retrieved successfully',
            count: articles.length,
            articles
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Search articles.
exports.searchArticles = async (req, res) => {
    try {
        const keyword = req.query.q;

        if (!keyword || !keyword.trim()) {
            return res.status(400).json({
                message: 'Please provide a search keyword'
            });
        }

        const articles = await Article.find({
            $text: { $search: keyword }
        }).populate('userId', 'name email avatar');

        return res.status(200).json({
            count: articles.length,
            articles
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Retrieve one article.
exports.getArticleById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid article ID'
            });
        }

        const article = await Article.findById(req.params.id)
            .populate('userId', 'name email avatar');

        if (!article) {
            return res.status(404).json({
                message: 'Article not found'
            });
        }

        return res.status(200).json(article);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Create an article with up to five images.
exports.createArticle = async (req, res) => {
    let uploadedImages = [];

    try {
        const files = req.files || [];

        if (files.length > 5) {
            return res.status(400).json({
                message: 'An article cannot have more than 5 images.'
            });
        }

        uploadedImages = await uploadImages(
            files,
            'blog-api/articles'
        );

        const article = await Article.create({
            ...req.body,
            author: req.user.name,
            userId: req.user.userId,
            images: uploadedImages
        });

        return res.status(201).json({
            message: 'Article created successfully',
            article
        });
    } catch (error) {
        await Promise.allSettled(
            uploadedImages.map(image =>
                cloudinary.uploader.destroy(image.publicId)
            )
        );

        console.error('Create article error:', error);

        return res.status(500).json({
            message: 'Failed to create article.'
        });
    }
};

// Update an article and optionally append new images.
exports.updateArticle = async (req, res) => {
    let uploadedImages = [];

    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid article ID'
            });
        }

        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                message: 'Article not found'
            });
        }

        if (article.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                message: 'You can only edit your own articles'
            });
        }

        const newFiles = req.files || [];

        if (article.images.length + newFiles.length > 5) {
            return res.status(400).json({
                message: 'An article cannot have more than 5 images.'
            });
        }

        // Update permitted text fields.
        const allowedFields = [
            'title',
            'content',
            'category',
            'tags'
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                article[field] = req.body[field];
            }
        });

        // Upload new images.
        uploadedImages = await uploadImages(
            newFiles,
            'blog-api/articles'
        );

        article.images.push(...uploadedImages);

        await article.save();

        return res.status(200).json({
            message: 'Article updated successfully',
            article
        });
    } catch (error) {
        await Promise.allSettled(
            uploadedImages.map(image =>
                cloudinary.uploader.destroy(image.publicId)
            )
        );

        console.error('Update article error:', error);

        return res.status(500).json({
            message: 'Failed to update article.'
        });
    }
};

// Delete an article and its Cloudinary images.
exports.deleteArticle = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid article ID'
            });
        }

        const article = await Article.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!article) {
            const exists = await Article.exists({
                _id: req.params.id
            });

            return res.status(exists ? 403 : 404).json({
                message: exists
                    ? 'You can only delete your own articles'
                    : 'Article not found'
            });
        }

        // Delete the article first.
        await article.deleteOne();

        // Then remove its images from Cloudinary.
        const deletionResults = await Promise.allSettled(
            article.images.map(image =>
                cloudinary.uploader.destroy(image.publicId)
            )
        );

        const failedDeletions = deletionResults.filter(
            result => result.status === 'rejected'
        ).length;

        return res.status(200).json({
            message: 'Article deleted successfully',
            cloudinaryCleanup: failedDeletions === 0
                ? 'All images deleted'
                : `${failedDeletions} image(s) could not be deleted from Cloudinary`
        });
    } catch (error) {
        console.error('Delete article error:', error);

        return res.status(500).json({
            message: 'Failed to delete article.'
        });
    }
};
