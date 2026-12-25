let slideList = [];
let selectedSlide = 0;

const question = document.getElementById('question')
const answer1 = document.getElementById('answer1')
const answer2 = document.getElementById('answer2')
const answer3 = document.getElementById('answer3')
const answer4 = document.getElementById('answer4')
const answer1check = document.getElementById('answer1check')
const answer2check = document.getElementById('answer2check')
const answer3check = document.getElementById('answer3check')
const answer4check = document.getElementById('answer4check')

const settingsDialog = document.getElementById('settings-modal');
const quizNameSetting = document.getElementById('quiz-name');
const quizDescSetting = document.getElementById('quiz-description');

let timeLimit = 20;
let pointMultiplier = 1;
let selectOption = 1;

const urlParams = new URLSearchParams(window.location.search);
const quizId = urlParams.get('quizid');

let quizname = null;
let quizdescription = null;

let saving = false;

function newSlide() {
    slideList.push({ 
        question: "",
        answers: [],
        correctAnswers: [ false, false, false, false ],
        timeLimit: 30,
        pointMultiplier: 1,
        selectOption: 1,
    });
    renderSlides();
    selectSlide(slideList.length -1)
}

function duplicateSlide(slideIdx, event) {

    if(event) event.stopPropagation();

    const duplicate = { ...slideList[slideIdx] };

    slideList.splice(slideIdx + 1, 0, duplicate);

    renderSlides();
    selectSlide(slideIdx + 1)

}

function deleteSlide(slideIdx, event) {

    if(event) event.stopPropagation();

    if(slideList.length < 2) return alert("You must have atleast one question in your quiz!");

    slideList.splice(slideIdx, 1);
    renderSlides();
    if(slideIdx == 0) return selectSlide(slideIdx)
    selectSlide(slideIdx - 1);
}

function selectSlide(slideIdx) {

    const oldSlide = document.getElementById('slide' + selectedSlide);
    if(oldSlide) oldSlide.classList.remove('selected')

    selectedSlide = slideIdx;

    const slide = document.getElementById('slide' + slideIdx);
    slide.classList.add('selected')

    const timeLimits = { 5: "5 Seconds", 10: "10 Seconds", 20: "20 Seconds", 30: "30 Seconds", 60: "1 Minute", 120: "2 Minutes", 300: "5 Minutes" };
    changeTimeLimit(slideList[slideIdx].timeLimit, timeLimits[slideList[slideIdx].timeLimit])

    const pointMultipliers = { 0: "No points", 1: "Standard", 2: "Double points" };
    changePoints(slideList[slideIdx].pointMultiplier, pointMultipliers[slideList[slideIdx].pointMultiplier]);

    const selectOptions = { 1: "Single-select", 2: "Multi-select" };
    changeSelectOptions(slideList[slideIdx].selectOption, selectOptions[slideList[slideIdx].selectOption], false);

    question.value = slideList[slideIdx].question;
    answer1.value = slideList[slideIdx].answers[0] || "";
    answer2.value = slideList[slideIdx].answers[1] || "";
    answer3.value = slideList[slideIdx].answers[2] || "";
    answer4.value = slideList[slideIdx].answers[3] || "";

    const answerChecks = [ answer1check, answer2check, answer3check, answer4check ];
    answerChecks.forEach((el, idx) => {
        if (slideList[slideIdx].correctAnswers[idx] === true) {
            el.classList.add("selected")
        }
    })

    save();
}

function renderSlides() {
    
    const slides = document.getElementById('slides');

    slides.replaceChildren();

    for (const [slideIdx, slideData] of slideList.entries()) {

        const slide = document.createElement('div');
        slide.id = 'slide' + slideIdx;
        slide.className = "slide";
        if(slideIdx == selectedSlide) slide.classList.add('selected')
        slide.addEventListener('click', () => { selectSlide(slideIdx) });

        const buttonRow = document.createElement('div');
        buttonRow.className = "sidebar-button-row"

        const duplicateBtn = document.createElement('button');
        duplicateBtn.className = "secondary-btn";
        duplicateBtn.textContent = "Duplicate";
        duplicateBtn.addEventListener('click', (e) => { duplicateSlide(slideIdx, e) })

        const deleteBtn = document.createElement('button');
        deleteBtn.className = "primary-btn"
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener('click', (e) => { deleteSlide(slideIdx, e) })

        buttonRow.appendChild(duplicateBtn)
        buttonRow.appendChild(deleteBtn)

        const slideText = document.createElement('p');
        slideText.className = "edit-slide-text";
        slideText.textContent = slideData.question || "No question yet";

        slide.appendChild(slideText);
        slide.appendChild(buttonRow);

        slides.appendChild(slide);

    }

}

async function load() {
    try {
        const response = await fetch('/api/quiz/get', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quizId })
        })

        if (response.ok) {
            const data = await response.json();
            slideList = data.slides;
            quizname = data.name;
            if(data.description) {
                quizdescription = data.description;
            } else {
                quizdescription = "";
            }
        }
        renderSlides();
        selectSlide(0);
    } catch (err) {
        console.log("Error while getting quiz:", err);
    }
}

async function save() {
    if(saving) return;
    saving = true;
    const message = document.getElementById('message');

    try {

        message.textContent = "Saving..."    

        const response = await fetch('/api/quiz/edit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                quizId,
                quizName: quizname,
                quizDescription: quizdescription,
                questions: slideList,
            })
        })
        if(response.ok) {
            const data = await response.json();
            if(data.success) {
                message.textContent = "Saved"
                if(data.missingDataMsg) {
                    console.log(data.missingDataMsg)
                    document.getElementById('overlay-error').textContent = data.missingDataMsg;
                    document.getElementById('overlay').style.display = 'flex';
                } else {
                    document.getElementById('overlay').style.display = 'none';
                }
                setTimeout(() => {
                    message.textContent = ""
                }, 3000);
            } else {
                message.textContent = "Internal server error"
                setTimeout(() => {
                    message.textContent = ""
                }, 3000);
            }
        } else {
            message.textContent = "Internal server error"
            setTimeout(() => {
                message.textContent = ""
            }, 3000);
        }
    } catch (err) {
        console.log("Error while saving:", err);
        message.textContent = "Error while saving. Please check your internet connection."
        setTimeout(() => {
            message.textContent = ""
        }, 3000);
    }

    saving = false;

}

function openSettings() {
    quizNameSetting.value = quizname;
    quizDescSetting.value = quizdescription;
    settingsDialog.showModal();
}

function closeSettings() {
    settingsDialog.close();
}

function saveSettings() {
    quizname = quizNameSetting.value;
    quizdescription = quizDescSetting.value;

    save();

    closeSettings();
}

function selectCorrectAnswer(idx) {
    if(slideList[selectedSlide].correctAnswers[idx]) {
        slideList[selectedSlide].correctAnswers[idx] = false;
    } else {
        if(slideList[selectedSlide].selectOption == 1) {
            slideList[selectedSlide].correctAnswers = [ false, false, false, false ]
        }
        slideList[selectedSlide].correctAnswers[idx] = true;
    }

    console.log(slideList[selectedSlide])

    selectSlide(selectedSlide);
}

function changeTimeLimit(seconds, name) {
    slideList[selectedSlide].timeLimit = seconds;
    document.getElementById('timeLimitBtn').textContent = name;
    save();
}

function changePoints(points, name) {
    slideList[selectedSlide].pointMultiplier = points;
    document.getElementById('pointsMultiplierBtn').textContent = name;
    save();
}

function changeSelectOptions(option, name, deleteEverything) {
    slideList[selectedSlide].selectOption = option;
    if(deleteEverything) slideList[selectedSlide].correctAnswers = [ false, false, false, false ];
    document.getElementById('selectOptionsBtn').textContent = name;
    answer1check.classList.remove("selected")
    answer2check.classList.remove("selected")
    answer3check.classList.remove("selected")
    answer4check.classList.remove("selected")
    save();
}

document.getElementById('newslidebtn').addEventListener('click', newSlide)

question.addEventListener('input', () => { slideList[selectedSlide].question = question.value });
answer1.addEventListener('input', () => { slideList[selectedSlide].answers[0] = answer1.value });
answer2.addEventListener('input', () => { slideList[selectedSlide].answers[1] = answer2.value });
answer3.addEventListener('input', () => { slideList[selectedSlide].answers[2] = answer3.value });
answer4.addEventListener('input', () => { slideList[selectedSlide].answers[3] = answer4.value });

answer1check.addEventListener('click', (e) => { selectCorrectAnswer(0) });
answer2check.addEventListener('click', (e) => { selectCorrectAnswer(1) });
answer3check.addEventListener('click', (e) => { selectCorrectAnswer(2) });
answer4check.addEventListener('click', (e) => { selectCorrectAnswer(3) });

question.addEventListener('focusout', () => { 
    renderSlides();
    save();
    console.log(slideList)
})
answer1.addEventListener('focusout', () => { save() })
answer2.addEventListener('focusout', () => { save() })

load();