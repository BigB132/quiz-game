const dialog = document.getElementById('dialog');
const error = document.getElementById('error');

function openDialog() {
    dialog.showModal();
}

function closeDialog() {
    dialog.close();
}

async function createQuiz() {
    const quizname = document.getElementById('name-input').value;
    error.style.display = 'none';
    try {
        const response = await fetch('/api/quiz/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quizname })
        })
        if(response.ok) {
            const data = await response.json();
            if(data.success) {
                window.location = "/edit/?quizid=" + data.quizId;
            }
        } else if (response.status == 400) {
            const data = await response.json();
            const errorMsg = data.error;
            error.textContent = errorMsg;
            error.style.display = 'block';
        } else {
            error.textContent = "Internal server error";
            error.style.display = 'block';
        }
    } catch(err) {
        console.log(err)
    } 
}

document.getElementById('name-input').addEventListener('keydown', (e) => { if(e.key == 'Enter') createQuiz() });