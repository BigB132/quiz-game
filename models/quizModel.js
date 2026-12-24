const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
    
    userId: {
        type: String,
        required: true,
    },

    name: {
        type: String,
        required: true,
    },

    description: {
        type: String,
        default: "",
    },

    questions: {
        type: Array,
        required: true,
    }

})

const quizModel = mongoose.model('Quizzes', quizSchema);
module.exports = quizModel;