let connected = false;

const quizhead = document.getElementById('waithead')
const quizsubtitle = document.getElementById('waitsubtitle')

const error = document.getElementById('error');

const urlParams = new URLSearchParams(window.location.search);
const roomCode = urlParams.get('room');

if(roomCode) document.getElementById('roomcode').value = roomCode;

async function connectWS() {

    if(connected) return;
    connected = true;
    const ws = new WebSocket('ws://localhost:3000/playerws');

    ws.onopen = () => {
        console.log('connected')
        const roomcode = document.getElementById('roomcode').value;
        ws.send(`roomcode=${roomcode}`);
    }

    function select(idx) {
        document.getElementById('waitdiv').style.display = 'block';
        document.getElementById('gamediv').style.display = 'none';
        ws.send(`a=${idx}`)
        quizhead.textContent = "Submitted";
        quizsubtitle.textContent = "Let's hope the best";   
    }

    document.getElementById('btn1').addEventListener('click', () => { select(1) })
    document.getElementById('btn2').addEventListener('click', () => { select(2) })
    document.getElementById('btn3').addEventListener('click', () => { select(3) })
    document.getElementById('btn4').addEventListener('click', () => { select(4) })


    async function wait(seconds) {
        return new Promise(resolve => setTimeout(resolve, seconds * 1000));
    }

    ws.onmessage = async (message) => {


        error.style.display = 'none'
        console.log(message);

        const name = message.data.split("=")[0];
        console.log(name)
        const data = message.data.split("=")[1];

        if(message.data == "nickname?") {
            document.getElementById('prompt').textContent = "Enter a nickname";
            const input = document.getElementById('roomcode');
            input.value = "";
            input.placeholder = "Nickname";
            //websocket is connected anyway so we dont need to cancel the other eventlistener
            document.getElementById('gobtn').addEventListener('click', () => {
                ws.send(`nickname=${input.value}`);
            });
        } else if (message.data == "joined") {
            document.getElementById('inputdiv').style.display = "none";
            document.getElementById('waitdiv').style.display = "block"
        } else if (message.data == "nicknametaken") {
            error.style.display = 'block';
            error.textContent = "Nickname already taken"
        } else if (name == "startgame") {
            console.log("startgame")
            quizhead.textContent = data;
            quizsubtitle.textContent = "The Quiz is starting. Look at the host's screen!"
            await wait(8);
            showOptions();
        } else if (message.data == "nextquestion") {
            quizhead.textContent = "Next question"
            quizsubtitle.textContent = "Look at the host's screen!"
            await wait(5);
            showOptions();
        }
    }

    ws.onclose = () => {
        error.style.display = 'block'
        error.textContent = "This room doesn't exist"
        connected = false;
    }

}

function showOptions() {
    document.getElementById('waitdiv').style.display = 'none';
    document.getElementById('gamediv').style.display = 'grid';
}


document.getElementById('gobtn').addEventListener('click', () => { connectWS() });