const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    imageUrl: { type: String, required: true },
    caption: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const postModel = mongoose.model('Post', postSchema);

module.exports = postModel;
