const express = require('express');
const { listFiles } = require('../mcp-handler');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { path = '/' } = req.query;
    const result = await listFiles(path);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;