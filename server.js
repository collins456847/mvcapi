const config = require('./config/env');
const express = require('express');
const mongoose = require('mongoose');
const articleRoutes = require('./routes/articleRoutes');
const authRoutes = require('./routes/authRoutes');
const { notFound } = require('./middleware/errorMiddleware');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).send('Welcome to the authenticated Blog API');
});

app.use('/auth', authRoutes);
app.use('/api/articles', articleRoutes);

// Keep the 404 handler after all valid routes.
app.use(notFound);

mongoose.connect(config.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected successfully');
        const PORT = process.env.PORT || config.PORT;
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    });
