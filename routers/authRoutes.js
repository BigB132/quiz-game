const express = require('express');
const authRouter = express.Router();

const zod = require('zod');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const BCRYPT_ROUNDS = 12;

const User = require('../models/userModel')
const RefreshToken = require('../models/refreshTokenModel');

const registerSchema = zod.object({
    username: zod.string()
        .min(3, "Your username should contain atleast 3 characters")
        .max(15, "Your username should not exceed 15 letters"),
    email: zod.email("Please provide an valid email"),
    password: zod.string()
        .min(8, "Your password should contain atleast 8 characters")
        .max(24, "Your password should not exceed 24 characters"),
})

const loginSchema = zod.object({
    email: zod.email(),
    password: zod.string()
        .min(8, "Your password is probably longer than 7 characters")
        .max(15, "Your password is probably shorter than 16 characters")
})

// generate accesstoken, refreshtoken
async function setAuthCookies(res, userId) {
    const accessToken = jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
        expiresIn: '15m',
        algorithm: 'HS256'
    });

    const refreshToken = jwt.sign({ sub: userId }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: '14d',
        algorithm: 'HS256'
    });

    const hashedRefreshToken = await bcrypt.hash(refreshToken, BCRYPT_ROUNDS);
    const newRefreshtToken = new RefreshToken({ userId, refreshToken: hashedRefreshToken });
    await newRefreshtToken.save();

    res.cookie('access_token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000,
        path: '/'
    });

    res.cookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 14 * 24 * 60 * 60 * 1000, 
        path: '/'
    });
}

// generate uid, generate accesstoken, refreshtoken
authRouter.post('/register', async (req, res) => {

    const parsed = registerSchema.safeParse(req.body);

    if(!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message })
    }

    const { username, email, password } = parsed.data;

    try {

        const existingEmail = await User.findOne({ email });
        if(existingEmail) {
            return res.status(400).json({ error: "Email already taken" });
        }

        const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

        const newUser = new User({ username, email, password: passwordHash });
        await newUser.save();

        await setAuthCookies(res, newUser._id);

        return res.status(200).json({ success: true });

    } catch(err) {
        console.log("Error while registering:", err);
        return res.status(500).json({ error: 'Internal server error' })
    }

});

// login using email and pass, generate accesstoken, refreshtoken
authRouter.post('/login', async (req, res) => {

    const parsed = loginSchema.safeParse(req.body);

    if(!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message })
    }

    const { email, password } = parsed.data;

    try {

        const user = await User.findOne({ email });

        if(!user) {
            return res.status(400).json({ error: "Email and password don't match" });
        }

        const match = await bcrypt.compare(password, user.password);

        if(match) {
            await setAuthCookies(res, user._id);
            return res.status(200).json({ success: true });
        } else {
            return res.status(400).json({ error: "Email and password don't match" });
        }

    } catch (err) {
        console.log('Err while logging in:', err);
        return res.status(500).json({ error: 'Internal server error' })
    }

})

// refresh access/refreshtoken
authRouter.get('/refresh', async (req, res) => {

    console.log(req.cookies)

    const refreshTokenCookie = req.cookies.refresh_token;

    if(!refreshTokenCookie) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        const payload = jwt.verify(refreshTokenCookie, process.env.JWT_REFRESH_SECRET);

        console.log(payload.sub);

        const refreshTokens = await RefreshToken.find({ userId: payload.sub });

        console.log(refreshTokens);

        let matchedToken = null;
        for (const refreshToken of refreshTokens) {
            console.log(refreshToken)
            const same = await bcrypt.compare(refreshTokenCookie, refreshToken.refreshToken)
            if(same) {
                matchedToken = refreshToken;
                break;
            }
        }

        if(!matchedToken) {
            return res.status(401).json({ error: 'Invalid or expired refresh token' })
        }

        await RefreshToken.deleteOne({ _id: matchedToken._id })

        await setAuthCookies(res, payload.sub);

        return res.status(200).json({ success: true })
    } catch (err) {
        return res.status(403).json({ error: "Invalid or expired refresh token" })
    }
    
})

// auth middleware
async function authenticate(req, res, next) {

    const accessToken = req.cookies.access_token;

    if(!accessToken) {
        req.authenticated = false;
        return next();
    }

    try {
        const payload = jwt.verify(accessToken, process.env.JWT_SECRET);
        req.authenticated = true;
        req.userId = payload.sub;
        console.log('authenticated')
        return next();
    } catch(err) {
        console.log('No valid token provided')
        console.log("Error while authenticating:", err);
        req.authenticated = false;
        console.log('unauthenticated')
        return next();
    }

}

module.exports = { authRouter, authenticate };