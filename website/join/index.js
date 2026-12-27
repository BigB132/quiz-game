let connected = false;

const error = document.getElementById('error');

async function connectWS() {

    if(connected) return;
    connected = true;
    const ws = new WebSocket('ws://localhost:3000/playerws');

    ws.onopen = () => {
        console.log('connected')
        const roomcode = document.getElementById('roomcode').value;
        ws.send(`roomcode=${roomcode}`);
    }

    ws.onmessage = (message) => {
        error.style.display = 'none'
        console.log(message);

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
        } else if (message.data == "startquiz") {
            document.getElementById('')
        }
    }

    ws.onclose = () => {
        error.style.display = 'block'
        error.textContent = "This room doesn't exist"
        connected = false;
    }

}

document.getElementById('gobtn').addEventListener('click', () => { connectWS() });