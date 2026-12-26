const express = require('express');
const multer = require('multer');
const uploadImage = require('./services/storage.service');
const postModel = require('./models/post.model');
const app = express();


app.use(express.json());
app.use(express.static(require('node:path').join(__dirname, '../public')));
const upload = multer({storage: multer.memoryStorage()});


app.post('/posts', upload.single('image'), async (req, res) => {
    const caption = typeof req.body?.caption === 'string' ? req.body.caption.trim() : '';
    const image = req.file;
    if (!image || !caption) {
        return res.status(400).json({ error: 'An image and caption are required' });
    }
    const imageUrl = await uploadImage.uploadImage(image);

    await postModel.create({
        imageUrl: imageUrl,
        caption: caption
     });
    res.status(201).json({ message: 'Post created successfully' });
});


app.get('/posts', async (req, res) => {
    try{
        const posts = await postModel.find();
        res.status(200).json({
            posts: posts
        });
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).json({ error: 'Internal server error' });
    }

});


module.exports = app;
