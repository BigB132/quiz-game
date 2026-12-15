const express = require('express');
const authRouter = express.Router();

const zod = require('zod');

const registerSchema = zod.object({
    username: zod.string()
        .min(3, "Your username should contain atleast 3 characters")
        .max(15, "Your username should not exceed 15 letters"),
    email: zod.email("Please provide an valid email"),
    password: zod.string()
        .min(8, "Your password should contain atleast 8 characters")
        .max(24, "Your password should not exceed 24 characters"),
})

const resendEmailSchema = zod.object({
    email: zod.email(),
})

const verifySchema = zod.object({
    token: zod.number("Please provide a number")
        .min(6, "Your token should be 6 characters long")
        .max(6, "Your token should not be longer than 6 chatacters")
})

const loginSchema = zod.object({
    email: zod.email(),
    password: zod.string()
        .min(8, "Your password is probably longer than 7 characters")
        .max(15, "Your password is probably shorter than 16 characters")
})

// generate uid, send verifycation email, generate accesstoken, refreshtoken
authRouter.post('/register', async (req, res) => {

});

// resent verification email
authRouter.post('/resend-email', async (req, res) => {

})

// verify email using token from email
authRouter.post('/verify', async (req, res) => {
    
})

// login using email and pass, generate accesstoken, refreshtoken
authRouter.post('/login', async (req, res) => {

})

// refresh access/refreshtoken
authRouter.get('/refresh', async (req, res) => {

})

module.exports = authRouter;