const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Endpoint to fetch the list of etabs
app.get('/api/etabs', async (req, res) => {
    try {
        const response = await axios.get('https://test.cbackoffice.uncubus.tech/wikiapi/listactifetab', {
            timeout: 10000
        });
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching etabs:', error.message);
        res.status(500).json({ error: 'Failed to fetch etablissements' });
    }
});

// Endpoint to check status of a single URL
app.post('/api/check-status', async (req, res) => {
    const { url } = req.body;
    
    if (!url) {
        return res.status(400).json({ status: 'Error', statusCode: 400, message: 'URL is required' });
    }

    try {
        // We use a short timeout so that if the site is really slow, we just mark it as timeout
        const response = await axios.get(url, {
            timeout: 8000,
            validateStatus: () => true // Resolve promise for all status codes
        });
        
        res.json({
            status: 'Success',
            statusCode: response.status
        });
    } catch (error) {
        // Handle timeout or DNS errors
        res.json({
            status: 'Error',
            statusCode: error.code === 'ECONNABORTED' ? 408 : 500,
            message: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`Etab Status Checker backend listening on port ${PORT}`);
});
