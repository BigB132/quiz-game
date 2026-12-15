const express = require('express');
require('dotenv').config();

const app = express();

const authRouter = require('./routers/authRoutes');

app.use('/auth', authRouter);


app.listen(process.env.PORT, () => {
    console.log("Server listening on port " + process.env.PORT)
})