const infoDialog = document.getElementById('quizInfoDialog');

function openQuizInfo(id, name, description) {
    document.getElementById('quiz-name').textContent = name;
    document.getElementById('quiz-description').textContent = description;
    document.getElementById('play-btn').onclick = function () { open(`/play/?quizid=${id}`) }
    document.getElementById('edit-btn').onclick = function () { open(`/edit/?quizid=${id}`) }

    infoDialog.showModal();
    infoDialog.style.display = 'flex';
};

function closeQuizInfo() {
    infoDialog.style.display = 'none';
    infoDialog.close();
}

async function fetchQuizzes() {
    try {
        const response = await fetch('/api/quiz/getall')
         
        if(response.ok) {
            const data = await response.json();
            const quizList = document.getElementById('quiz-list')
            if(data.data.length > 0) quizList.replaceChildren();
            for (const quiz of data.data) {
                const quizDiv = document.createElement('div');
                quizDiv.className = "quiz-card";
                quizDiv.addEventListener('click', () => { openQuizInfo(quiz.id, quiz.name, quiz.description) });

                const thumbnail = document.createElement('div');
                thumbnail.className = "thumbnail-placeholder";

                const title = document.createElement('span');
                title.className = "quiz-title";
                title.textContent = quiz.name;

                quizDiv.append(thumbnail, title);
                quizList.appendChild(quizDiv);
            }
        } else if(response.status == 400) {
            const data = await response.json();
            console.log(data.error);
        } else {
            console.log("Internal server error");
        }
    } catch(err) {
        console.log("Error while fetching quizzes", err);
    }
}

fetchQuizzes();