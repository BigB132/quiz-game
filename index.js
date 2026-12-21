const path = require('path');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const express = require('express');
require('dotenv').config();

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'))

const websiteRouter = require('./routers/websiteRouter')
const { authRouter } = require('./routers/authRoutes');
const quizRouter = require('./routers/quizRoutes');

app.use('/api/auth', authRouter);
app.use('/', websiteRouter);
app.use('/api/quiz', quizRouter);

app.use(express.static(path.join(__dirname, "website")))

mongoose.connect(process.env.DB_URI).then(() => {
    console.log('Connected to MongoDB')
})

app.listen(process.env.PORT, () => {
    console.log("Server listening on port " + process.env.PORT)
})