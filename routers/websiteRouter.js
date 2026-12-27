const express = require('express');
const websiteRouter = express.Router();

const path = require('path');

const { authenticate } = require('./authRoutes');

function serveAlways(req, res, route) {
    res.sendFile(path.join(__dirname, '../pages/' + route))
}

function serveAuthenticated(req, res, route) {
    if(req.authenticated == true) {
        return res.sendFile(path.join(__dirname, '../pages/' + route))
    } else {
        return res.redirect('/auth/login/')
    }
}

function serveUnauthenticated(req, res, route) {
    if(req.authenticated == false) {
        return res.sendFile(path.join(__dirname, '../pages/' + route))
    } else {
        return res.redirect('/dashboard/')
    }
}

websiteRouter.get('/auth/register', authenticate, (req, res) => { serveUnauthenticated(req, res, '/auth/register.html') })
websiteRouter.get('/auth/login', authenticate, (req, res) => { serveUnauthenticated(req, res, '/auth/login.html') })

websiteRouter.get('/', (req, res) => { serveAlways(req, res, '/index.html') })
websiteRouter.get('/dashboard', authenticate, (req, res) => { serveAuthenticated(req, res, '/dashboard.html') })
websiteRouter.get('/profile', authenticate, (req, res) => { serveAuthenticated(req, res, '/profile.html') })
websiteRouter.get('/create', authenticate, (req, res) => { serveAuthenticated(req, res, '/create.html') })
websiteRouter.get('/edit', authenticate, (req, res) => { serveAuthenticated(req, res, '/edit.html') })
websiteRouter.get('/play', authenticate, (req, res) => { serveAuthenticated(req, res, '/play.html') })
websiteRouter.get('/join', authenticate, (req, res) => { serveAlways(req, res, '/join.html') })


module.exports = websiteRouter;