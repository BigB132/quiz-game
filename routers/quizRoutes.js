const express = require('express');
const quizRouter = express.Router();

const { authenticate } = require('./authRoutes');

const zod = require('zod');
const Quiz = require('../models/quizModel');

const createSchema = zod.object({
    quizname: zod.string().min(3, "Your quiz's name should contain atleast 3 characters").max(24, "Your quiz's name shouldn't exceed 24 characters")
})

quizRouter.post("/create", authenticate, async (req, res) => {

    if(!req.authenticated) return res.status(401).json({ error: "Unauthenticated" })

    console.log(req.body);  

    const parsed = createSchema.safeParse(req.body);

    if(!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message })
    }

    const { quizname } = parsed.data;

    try {

        const newQuiz = new Quiz ({
            userId: req.userId,
            name: quizname,
            questions: [ { question: "", a1: "", a2: "", a3: "", a4: "" } ]
        })

        await newQuiz.save();

        return res.status(200).json({ success: true, quizId: newQuiz._id });

    } catch(err) {
        console.log("Error while creating quiz:", err);
        return res.status(400).json({ error: 'Internal server error' })
    }

})

module.exports = quizRouter;