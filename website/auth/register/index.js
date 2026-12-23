function showError(err) {
    const errorText = document.getElementById('error')
    errorText.textContent = err;
    errorText.style.display = 'block';
}

async function register() {

    document.getElementById('error').style.display = "none";

    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {

        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password }),
        })

        if(response.ok) {
            const data = await response.json();
            if(data.success) {
                window.location = '/dashboard/'
            } else {
                showError('Something happened')
            }
        } else if (response.status == 400) {
            const data = await response.json();
            showError(data.error);
        } else {
            console.log("Response not ok");
            showError('Internal server error. Please try again later.')
        }

    } catch (err) {
        console.log("Error while trying to register:", err);
        showError("Error. Please try again.")
    }

}

document.getElementById('username').addEventListener('keydown', (e) => { if(e.key == 'Enter') register() })
document.getElementById('email').addEventListener('keydown', (e) => { if(e.key == 'Enter') register() })
document.getElementById('password').addEventListener('keydown', (e) => { if(e.key == 'Enter') register() })