
const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
    url: {
        type: String,
        required: true
    },
    publicId: {
        type: String,
        required: true
    }
}, { _id: false });

const articleSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },

    // Allow a maximum of five images per article.
    images: {
        type: [imageSchema],
        default: [],
        validate: {
            validator: function (images) {
                return images.length <= 5;
            },
            message: 'An article cannot have more than 5 images.'
        }
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

articleSchema.index({
    title: 'text',
    content: 'text',
    author: 'text',
    category: 'text',
    tags: 'text'
});

module.exports = mongoose.model('Article', articleSchema);
