const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Import routes
const searchRoutes = require('./routes/search');
const fileRoutes = require('./routes/files');

app.use('/api/search', searchRoutes);
app.use('/api/files', fileRoutes);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});