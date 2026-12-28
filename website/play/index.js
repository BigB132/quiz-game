const urlParams = new URLSearchParams(window.location.search);
const quizId = urlParams.get('quizid');

const startbtn = document.getElementById('start-game');

let roomCode;

async function fetchQuiz() {

    try {
        const response = await fetch('/api/quiz/get', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quizId }),
        })

        if (response.ok) {
            const quiz = await response.json();
            document.title = "Playing a Quizzy: " + quiz.name;

        } else if (response.status == 400) {
            const data = await response.json();
            console.log("Error:", data.error);
        } else {
            console.log("Error while fetching quiz");
        }
    } catch (err) {
        console.log("Error while fetching quiz:", err);
    }
}

async function connectToWebsocket() {

    // URLUSED
    const ws = new WebSocket('ws://quizz-game.up.railway.app/quizws');

    ws.onopen = () => {
        console.log("Connected to ws")
        ws.send(`quizid=${quizId}`);

        startbtn.addEventListener('click', () => { ws.send("startgame") });
    }

    ws.onmessage = (message) => {
        console.log(message)

        const name = message.data.split('=')[0];
        const data = message.data.split('=')[1];

        if (name == "roomcode") {
            console.log("New roomcode:", data);
            roomCode = data;
            roomCodeUpdate();
        } else if (name == "playerjoin") {
            document.getElementById('removeifwaitingisover')?.remove();

            const playerDiv = document.createElement('div');
            playerDiv.id = "playername=" + data;
            playerDiv.className = "player";
            
            const playerName = document.createElement('p');
            playerName.textContent = data;
            playerName.className = "playername";

            playerDiv.appendChild(playerName);

            document.getElementById('players').append(playerDiv);
        }
    }
}

async function roomCodeUpdate() {
    document.getElementById('roomcode').textContent = roomCode;


    try {
        const response = await fetch('/api/quiz/qrcode', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ room: roomCode }),
        })

        if(response.ok) {
            const blob = await response.blob();
            const imageObjectURL = URL.createObjectURL(blob);
            document.getElementById('qrcode').src = imageObjectURL;
        } else if(response.status(400)) {
            const data = await response.json();
            console.log(data.error);
        } else {
            console.log("Error while fetching qrcode");
        }
    } catch (err) {
        console.log("Error while fetching qrcode:", err);
    }
}

fetchQuiz();
connectToWebsocket();