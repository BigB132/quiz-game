const path = require('path');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const http = require('http');
const { WebSocketServer } = require('ws');

const express = require('express');
require('dotenv').config();

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'))

const websiteRouter = require('./routers/websiteRouter')
const { authRouter, authenticate } = require('./routers/authRoutes');
const quizRouter = require('./routers/quizRoutes');

const server = http.createServer(app);
const quizWss = new WebSocketServer({ noServer: true });
const playerWss = new WebSocketServer({ noServer: true });

const rooms = {};

const quizModel = require('./models/quizModel');

quizWss.on('connection', (ws, req) => {
    
    console.log('Quiz websocket connected')

    let roomCode;
    let quiz;

    function generateRoomCode() {
        roomCode = Math.floor(10000000 + Math.random() * 90000000);
        if(rooms[roomCode]) return generateRoomCode();
        return;
    }
    
    generateRoomCode();
    ws.send(`roomcode=${roomCode}`);
    rooms[roomCode] = { players: [], hostWs: ws };

    function sendToAllPlayers(content) {
        for (const player of rooms[roomCode].players) {
            player.ws.send(content);
        }
    }

    ws.on('message', async (message) => {
        console.log(message.toString());
        const name = message.toString().split("=")[0];
        const data = message.toString().split("=")[1];

        if(name == 'quizid') {
            rooms[roomCode].quizid = data;
            console.log(rooms[roomCode]);

            quiz = await quizModel.findById(data);
            console.log(quiz)
        } else if(name == 'startgame') {
            if(rooms[roomCode].players.length < 1) {
                ws.send("notenoughplayers")
            } else {
                ws.send("startgame")
                sendToAllPlayers("startgame=" + quiz.name);
            }
        } else if (name == "nextquestion") {
            sendToAllPlayers("nextquestion");
        }

    })
})

playerWss.on('connection', (ws, req) => {

    let roomcode;

    ws.on('message', (message) => {
        const name = message.toString().split("=")[0];
        const data = message.toString().split("=")[1];

        if(name == "roomcode") {
            if (rooms[data]?.quizid) {
                roomcode = data;
            } else {
                ws.close();
            }
            console.log('Player connected');
            ws.send('nickname?')
        } else if (name == "nickname") {
            let nameTaken = false;
            for (const player of rooms[roomcode].players) {
                if(player.name == data) {
                    nameTaken = true;
                    break;
                }
            }
            if(nameTaken) {
                ws.send("nicknametaken");
            } else {
                rooms[roomcode].players.push({ name: data, ws });
                ws.send("joined");
                rooms[roomcode].hostWs.send(`playerjoin=${data}`);
            }
        } else if (name == "a") {
            
        }
    })

})

server.on('upgrade', (request, socket, head) => {
    const { pathname } = new URL(request.url, `http://${request.headers.host}`);
    
    if(pathname === "/quizws") {
        quizWss.handleUpgrade(request, socket, head, (ws) => {
            quizWss.emit('connection', ws, request);
        })
    } else if (pathname === "/playerws") {
        playerWss.handleUpgrade(request, socket, head, (ws) => {
            playerWss.emit('connection', ws, request);
        })
    } else {
        socket.destroy();
    }
})

app.use('/api/auth', authRouter);
app.use('/', websiteRouter);
app.use('/api/quiz', quizRouter);

app.use(express.static(path.join(__dirname, "website")))

mongoose.connect(process.env.DB_URI).then(() => {
    console.log('Connected to MongoDB')
})

server.listen(process.env.PORT, () => {
    console.log("Server listening on port " + process.env.PORT)
})