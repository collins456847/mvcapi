
const Joi = require('joi');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const config = require('../config/env');
const cloudinary = require('../config/cloudinary');

const signupSchema = Joi.object({
    name: Joi.string().trim().min(2).required(),
    email: Joi.string().trim().email().required(),
    password: Joi.string().min(8).required()
});

const loginSchema = Joi.object({
    email: Joi.string().trim().email().required(),
    password: Joi.string().required()
});

const createToken = (user) => jwt.sign(
    { userId: user._id.toString(), name: user.name },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRES_IN }
);

// Upload an image buffer to Cloudinary.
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

// Register a new user.
exports.signup = async (req, res) => {
    try {
        console.log('Signup content type:', req.headers['content-type']);
        console.log('Signup request body:', req.body);
        console.log('Avatar received:', !!req.file);

        const { error, value } = signupSchema.validate(req.body || {});

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        const email = value.email.toLowerCase();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: 'An account with this email already exists'
            });
        }

        let avatar = { url: null, publicId: null };

        if (req.file) {
            const result = await uploadToCloudinary(
                req.file.buffer,
                'blog-api/avatars'
            );

            avatar = {
                url: result.secure_url,
                publicId: result.public_id
            };
        }

        const user = await User.create({
            name: value.name,
            email,
            password: value.password,
            avatar
        });

        const token = createToken(user);

        return res.status(201).json({
            message: 'Account created successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar
            }
        });

    } catch (error) {
        console.error('Signup error:', error.stack);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email is already registered'
            });
        }

        return res.status(500).json({
            message: 'Signup failed',
            error: error.message
        });
    }
};

// Log in an existing user.
exports.login = async (req, res) => {
    try {
        const { error, value } = loginSchema.validate(req.body || {});

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        const user = await User.findOne({
            email: value.email.toLowerCase()
        }).select('+password');

        if (!user || !(await user.comparePassword(value.password))) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = createToken(user);

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar
            }
        });

    } catch (error) {
        console.error('Login error:', error.stack);

        return res.status(500).json({
            message: error.message
        });
    }
};
