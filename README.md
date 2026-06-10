# MCP Frontend GUI

A simple Express.js + HTML/CSS/JavaScript frontend for the Model Context Protocol (MCP) servers. Provides a user-friendly GUI for web search (Tavily API) and file browsing.

## Features

- **Web Search**: Search the web using Tavily API and display direct answers in a formatted box
- **Smart Result Display**: 
  - Direct answers shown in formatted text box
  - Search results with clickable links in a table
  - Responsive and clean UI
- **File Browsing**: View directory structure in nested JSON format
- **Keyboard Support**: Press Enter to search
- **No External Dependencies**: Pure HTML/CSS/JavaScript frontend

## Tech Stack

- **Backend**: Node.js + Express.js
- **Frontend**: Vanilla HTML, CSS, JavaScript
- **APIs**: Tavily Search API
- **File System**: Node.js native fs module

## Prerequisites

- Node.js (v14 or higher)
- npm
- Tavily API key (get one at [tavily.com](https://tavily.com))

## Installation

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/mcp-frontend-gui.git
cd mcp-frontend-gui
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and add your credentials:

```bash
cp .env.example .env
```

Edit `.env` and add:
```
TAVILY_API_KEY=your_actual_tavily_api_key
FILESYSTEM_PATH=C:\path\to\your\projects\folder
NODE_ENV=development
```

**Note**: Never commit `.env` file. Use `.env.example` for template only.

## Running the Server

### Development Mode
```bash
npm start
```

The server will run at `http://localhost:3000`

### Production Mode
```bash
NODE_ENV=production npm start
```

## Usage

### Search Tab
1. Enter a search query in the input field
2. Click **Search** button or press **Enter**
3. View results:
   - **Direct answers** (e.g., "How to cook eggs?") → Formatted text box
   - **Search results** (e.g., "Best restaurants") → Table with clickable links

### File Browser Tab
1. Click **Browse Files** button
2. View directory structure in nested JSON format
3. See file names, sizes, and modification dates

## Project Structure

```
mcp-frontend-gui/
├── src/
│   ├── server.js              # Express server setup
│   ├── mcp-handler.js         # Tavily API & file operations
│   └── routes/
│       ├── search.js          # Search route handler
│       └── files.js           # File browsing route handler
├── public/
│   ├── index.html             # Main HTML page
│   ├── app.js                 # Frontend JavaScript logic
│   └── styles.css             # Styling
├── package.json               # Dependencies
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore rules
└── README.md                  # This file
```

## API Endpoints

### Search
- **POST** `/api/search`
  - Body: `{ "query": "your search query" }`
  - Response: `{ "type": "direct_answer|tavily_search", "query": "...", "answer": "..." or "answers": [...] }`

### File Listing
- **GET** `/api/files?path=/`
  - Query param: `path` (optional, default: `/`)
  - Response: Nested JSON structure with files and folders

## Customization

### Change Server Port
Edit `src/server.js`:
```javascript
const PORT = 3000; // Change to desired port
```

### Change Max Search Results
Edit `src/mcp-handler.js`:
```javascript
max_results: 5 // Change number of results
```

### Change File Browser Depth
Edit `src/mcp-handler.js`:
```javascript
const maxDepth = 3; // Change folder nesting limit
```

### Modify Frontend Colors
Edit `public/styles.css`:
```css
.panel {
  background: white;        /* Change background */
  border-radius: 8px;      /* Change border radius */
}

button {
  background-color: #007bff; /* Change button color */
}
```

### Add New API Sources
Instead of/alongside Tavily, you can:

1. Add new handler in `src/mcp-handler.js`
2. Create new route in `src/routes/`
3. Add UI panel in `public/index.html`

Example for Gemini API:
```javascript
async function searchGemini(query) {
  // Use Gemini API instead of Tavily
}
```

## Future Enhancements

- [ ] Multiple search provider support (Gemini, Bing, etc.)
- [ ] File upload and download functionality
- [ ] Search history/saved searches
- [ ] Dark mode toggle
- [ ] Response caching
- [ ] Advanced filtering options
- [ ] Authentication system
- [ ] Database for storing search results

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### API Key Errors
- Verify `TAVILY_API_KEY` is set correctly in `.env`
- Check API key is still valid at tavily.com
- Ensure no extra spaces or quotes in `.env`

### File Path Issues
- Use forward slashes `/` or escaped backslashes `\\` in paths
- Verify the directory exists and has read permissions
- Ensure `FILESYSTEM_PATH` points to correct location

### Search Returns No Results
- Try a different, more specific query
- Check internet connection
- Verify Tavily API quota hasn't been exceeded

## License

MIT License - feel free to use, modify, and distribute

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss proposed changes.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Happy searching! 🚀**
