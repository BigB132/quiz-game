const express = require('express');
const quizRouter = express.Router();

const { authenticate } = require('./authRoutes');

const zod = require('zod');
const Quiz = require('../models/quizModel');

const createSchema = zod.object({
    quizname: zod.string().min(3, "Your quiz's name should contain atleast 3 characters").max(24, "Your quiz's name shouldn't exceed 24 characters")
})

const editSchema = zod.object({
    quizId: zod.string(),
    quizName: zod.string(),
    quizDescription: zod.string(),
    questions: zod.array(   
        zod.object({
            question: zod.string(),
            answers: zod.array(
                zod.string(),
            ),
            correctAnswers: zod.array(
                zod.boolean(),
            ),
            timeLimit: zod.number(),
            pointMultiplier: zod.number(),
            selectOption: zod.number(),
        })
    )
})

const getSchema = zod.object({
    quizId: zod.string(),
})

const qrCodeSchema = zod.object({
    room: zod.string(),
})

quizRouter.post('/create', authenticate, async (req, res) => {

    if(!req.authenticated) return res.status(401).json({ error: "Unauthenticated" })

    const parsed = createSchema.safeParse(req.body);

    if(!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message })
    }

    const { quizname } = parsed.data;

    try {

        const existingQuiz = await Quiz.findOne({ userId: req.userId, name: quizname });
        if(existingQuiz) return res.status(400).json({ error: "You already have a quiz with that name" })

        const newQuiz = new Quiz ({
            userId: req.userId,
            name: quizname,
            questions: [{ 
                question: "",
                answers: [],
                correctAnswers: [ false, false, false, false ],
                timeLimit: 30,
                pointMultiplier: 1,
                selectOption: 1
            }]
        })

        await newQuiz.save();

        return res.status(200).json({ success: true, quizId: newQuiz._id });

    } catch(err) {
        console.log("Error while creating quiz:", err);
        return res.status(400).json({ error: 'Internal server error' });
    }

})

quizRouter.post('/edit', authenticate, async (req, res) => {

    if(!req.authenticated) return res.status(401).json({ error: "Unautchenticated" });

    console.log(req.body);

    const parsed = editSchema.safeParse(req.body);

    if(!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message })
    }

    const { quizId, quizName, quizDescription, questions } = parsed.data;

    try {

        const quiz = await Quiz.findById(quizId);

        const existingQuiz = await Quiz.findOne({ userId: req.userId, name: quizName });
        if(existingQuiz && existingQuiz?._id != quizId) return res.status(400).json({ error: "You already have a quiz with that name" })

        quiz.name = quizName;
        quiz.description = quizDescription;

        missingDataMsg = null;
        // mistake checker //
        function checkQuestion(question) {
            if (!question.question) return "You need a question!"
            if (!question.answers[0]) return "You need to add a first answer!"
            if (!question.answers[1]) return "You need to add a second answer!"
            if (!question.correctAnswers.includes(true)) {
                if (!question.selectOption == 1) {
                    return "You need to select a correct answer!"
                } else {
                    return "You need to select atleast one correct answer!"
                }
            }
        }

        questions.forEach((question, idx) => { 
            const mistake = checkQuestion(question);
            if (mistake) {
                missingDataMsg = `Problem in question ${idx +1}: ${mistake}`;
                return;
            }
        })

        quiz.questions = questions;

        await quiz.save();

        return res.status(200).json({ success: true, missingDataMsg });

    } catch (err) {
        console.log("Error while editing quiz:", err);
        return res.status(400).json({ error: 'Internal server error' });
    }

})

quizRouter.post('/get', authenticate, async (req, res) => {

    if(!req.authenticated) return res.status(401).json({ error: "Unautchenticated" });

    console.log(req.body);

    const parsed = getSchema.safeParse(req.body);

    if(!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message })
    }

    const { quizId } = parsed.data;

    try {

        const quiz = await Quiz.findOne({ userId: req.userId, _id: quizId });
        if (!quiz) return res.status(400).json({ error: "Quiz not found" });

        return res.status(200).json({ slides: quiz.questions, name: quiz.name, description: quiz.description });

    } catch(err) {
        console.log("Error while getting quiz:", err);
        return res.status(500).json({ error: "Internal server error" });
    }

})

quizRouter.get('/getall', authenticate, async (req, res) => {

    if(!req.authenticated) return res.status(401).json({ error: "Unautchenticated" });

    try {
        const quizzes = await Quiz.find({ userId: req.userId });
        
        const importantData = [];

        for (const quiz of quizzes) {
            importantData.push({
                name: quiz.name,
                description: quiz.description,
                id: quiz._id,
            })
        }

        return res.status(200).json({ data: importantData });
    } catch(err) {
        console.log("Error while getting all quizzes:", err);
        return res.status(400).json({ error: "Internal server error" });
    }

})

const qrcode = require('qrcode');

quizRouter.post('/qrcode', authenticate, async (req, res) => {

    if(!req.authenticated) return res.status(401).json({ error: "Unautchenticated" });

    const parsed = qrCodeSchema.safeParse(req.body);

    if(!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message })
    }

    const { room } = parsed.data;

    try {
        // URLUSED
        const url = 'https://quizz-game.up.railway.app/join/?room=' + room;
        console.log(url)
        const buffer = await qrcode.toBuffer(url);

        res.setHeader('Content-Type', 'image/png');
        res.send(buffer);
    } catch (err) {
        console.log("Error while creating qrcode:", err);
        return res.status(500).json({ error: "Internal server error" });
    }

})

module.exports = quizRouter;