const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    
    username: {
        type: String,
        required: true,
    },

    email: {
        type: String,
        required: true,
    },

    password: {
        type: String,
        required: true,
    },

    emailVerificationToken: {
        type: Number,
    },

})

const userModel = mongoose.model('Users', userSchema);
module.exports = userModel;