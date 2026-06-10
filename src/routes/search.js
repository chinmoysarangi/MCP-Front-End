const express = require('express');
const { search } = require('../mcp-handler');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    console.log('Search request received:', req.body);
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }
    const result = await search(query);
    console.log('Sending result back to client');
    res.json(result);
  } catch (error) {
    console.error('Route error:', error);
    res.status(500).json({ error: error.message, stack: error.stack });
  }
});

module.exports = router;