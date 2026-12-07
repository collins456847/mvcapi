
require('dotenv').config();

const requiredVariables = [
    'MONGO_URI',
    'JWT_SECRET',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET'
];

const missingVariables = requiredVariables.filter(
    (key) => !process.env[key] || !process.env[key].trim()
);

if (missingVariables.length > 0) {
    console.error(`Missing required environment variable(s): ${missingVariables.join(', ')}`);
    console.error('Add them to your .env file or deployment environment settings.');
    process.exit(1);
}

module.exports = {
    PORT: process.env.PORT || 3000,
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET
};
