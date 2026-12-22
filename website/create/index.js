async function create() {

    const quizname = document.getElementById('quiz-name').value;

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
        }

    } catch(err) {
        console.log(err)
    } 

}