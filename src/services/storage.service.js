const ImageKit = require('@imagekit/nodejs');
const dotenv = require('dotenv');
dotenv.config({path: './.env'});

const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

async function uploadImage(file) {
    try {
        const response = await imagekit.files.upload({
            file: await ImageKit.toFile(file.buffer, file.originalname),
            fileName: file.originalname,
        });
        return response.url;
    } catch (error) {
        console.error('Error uploading image:', error);
    }
}

module.exports = { uploadImage };
