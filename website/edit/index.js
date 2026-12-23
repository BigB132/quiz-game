let slideList = [];
let selectedSlide = 0;

const question = document.getElementById('question')
const answer1 = document.getElementById('answer1')
const answer2 = document.getElementById('answer2')
const answer3 = document.getElementById('answer3')
const answer4 = document.getElementById('answer4')

const urlParams = new URLSearchParams(window.location.search);
const quizId = urlParams.get('quizid');

function newSlide() {
    slideList.push({ question: "", a1: "", a2: "", a3: "", a4: "" });
    renderSlides();
    selectSlide(slideList.length -1)
}

function duplicateSlide(slideIdx, event) {

    if(event) event.stopPropagation();

    const duplicate = { ...slideList[slideIdx] };

    slideList.splice(slideIdx + 1, 0, duplicate);

    renderSlides();
    selectSlide(slideIdx)

}

function deleteSlide(slideIdx, event) {

    if(event) event.stopPropagation();

    if(slideList.length < 2) return alert("You must have atleast one question in your quiz!");

    slideList.splice(slideIdx, 1);
    renderSlides();
    selectSlide(slideIdx - 1);
}

function selectSlide(slideIdx) {

    console.log('slide' + selectedSlide)
    const oldSlide = document.getElementById('slide' + selectedSlide);
    oldSlide.classList.remove('selected')

    selectedSlide = slideIdx;

    const slide = document.getElementById('slide' + slideIdx);
    slide.classList.add('selected')

    question.value = slideList[slideIdx].question;
    answer1.value = slideList[slideIdx].a1;
    answer2.value = slideList[slideIdx].a2;
    answer3.value = slideList[slideIdx].a3;
    answer4.value = slideList[slideIdx].a4;

}

function renderSlides() {
    
    const slides = document.getElementById('slides');

    slides.replaceChildren();

    for (const [slideIdx, slideData] of slideList.entries()) {

        const slide = document.createElement('div');
        slide.id = 'slide' + slideIdx;
        slide.className = "slide";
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
        }
        renderSlides();
        selectSlide(0);
    } catch (err) {
        console.log("Error while getting quiz:", err);
    }
}

async function save() {
    try {

        const response = await fetch('/api/quiz/edit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                quizId,
                quizName: 'Hallo',
                questions: slideList,
            })
        })
        if(response.ok) {
            const data = await response.json();
            if(data.success) {
                console.log('success');
            } else {
                console.log('Something went wrong');
            }
        } else {
            console.log('Something went wrong')
        }
    } catch (err) {
        console.log("Error while saving:", err);
    }

}

document.getElementById('newslidebtn').addEventListener('click', newSlide)

question.addEventListener('input', () => { slideList[selectedSlide].question = question.value });
answer1.addEventListener('input', () => { slideList[selectedSlide].a1 = answer1.value });
answer2.addEventListener('input', () => { slideList[selectedSlide].a2 = answer2.value });
answer3.addEventListener('input', () => { slideList[selectedSlide].a3 = answer3.value });
answer4.addEventListener('input', () => { slideList[selectedSlide].a4 = answer4.value });

question.addEventListener('focusout', () => { 
    renderSlides()
    console.log(selectedSlide)
    console.log(slideList)
})

load();