const express = require('express');
const cors = require('cors');
const axios = require('axios');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const app = express();
const port = process.env.PORT || 9000;
require('dotenv').config(); 

// LightX API key 
const API_KEY = process.env.LightX_API_KEY; 

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from the current directory
app.use(express.static('./'));

// API endpoint to get upload URL from LightX
app.post('/api/get-upload-url', async (req, res) => {
    try {
        const { size, contentType } = req.body;
        
        console.log(`Getting upload URL from LightX: size=${size}, type=${contentType}`);
        
        const response = await axios.post('https://api.lightxeditor.com/external/api/v2/uploadImageUrl', {
            uploadType: "imageUrl",
            size: size,
            contentType: contentType
        }, {
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            }
        });
        
        console.log('Upload URL response:', response.data);
        
        res.json(response.data);
    } catch (error) {
        console.error('Error getting upload URL:', error.response?.data || error.message);
        res.status(500).json({
            error: 'Failed to get upload URL',
            details: error.response?.data || error.message
        });
    }
});

// API endpoint to check order status from LightX
app.post('/api/check-order-status', async (req, res) => {
    try {
        const { orderId } = req.body;
        
        console.log(`Checking order status: ${orderId}`);
        
        const response = await axios.post('https://api.lightxeditor.com/external/api/v1/order-status', {
            orderId: orderId
        }, {
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            }
        });
        
        console.log('Status check response:', response.data);
        
        res.json(response.data);
    } catch (error) {
        console.error('Error checking order status:', error.response?.data || error.message);
        res.status(500).json({
            error: 'Failed to check order status',
            details: error.response?.data || error.message
        });
    }
});


// API endpoint to create cartoon from LightX using Image to Image API
app.post('/api/create-cartoon-image-to-image', async (req, res) => {
    try {
        const { imageUrl } = req.body;
        
        console.log('------- LightX Image to Image Cartoon API Request -------');
        console.log(`Input image URL: ${imageUrl}`);
        
        const response = await axios.post('https://api.lightxeditor.com/external/api/v1/image2image', {
            imageUrl: imageUrl,
            strength: 0.5,
            textPrompt: 'adorable cartoon style, natural lighting, realistic background',
            styleImageUrl: '',
            styleStrength: 0.9
        }, {
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            }
        });
        
        console.log('Response status:', response.status);
        console.log('Response body:', JSON.stringify(response.data));
        
        if (response.status !== 200) {
            return res.status(response.status).json({
                error: `LightX API returned ${response.status}`,
                details: response.data
            });
        }
        
        res.json(response.data);
    } catch (error) {
        console.error('Error creating cartoon:', error);
        
        res.status(500).json({
            error: 'Failed to create cartoon',
            details: error.response?.data || error.message
        });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});