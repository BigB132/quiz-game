const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema({
    
    userId: {
        type: String,
        required: true,
    },

    refreshToken: {
        type: String,
        required: true,
    },

})

const refreshTokenModel = mongoose.model('RefreshToken', refreshTokenSchema);
module.exports = refreshTokenModel;