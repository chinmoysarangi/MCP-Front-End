const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

let tavilyClient;

// Detect response type based on query content
function detectResponseType(query, answer) {
  const keywords = ['restaurant', 'restaurants', 'food', 'cuisine', 'dish', 'dishes', 'menu', 'eat', 'dining'];
  const hasKeyword = keywords.some(kw => query.toLowerCase().includes(kw) || answer.toLowerCase().includes(kw));
  
  if (hasKeyword) {
    return 'restaurants';
  }
  return 'text';
}

// Direct Tavily API call (simpler, avoids MCP protocol issues)
async function searchTavily(query) {
  console.log('Searching Tavily for:', query);
  try {
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      throw new Error('TAVILY_API_KEY not set');
    }

    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query: query,
        max_results: 5,
        include_answer: true,
        search_depth: 'advanced'
      })
    });

    if (!response.ok) {
      throw new Error(`Tavily API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Tavily API response received');
    
    // First, return the AI-generated answer if available
    if (data.answer) {
      return {
        type: 'direct_answer',
        query: query,
        answer: data.answer,
        responseType: detectResponseType(query, data.answer)
      };
    }
    
    // Fallback to parsed search results with URLs
    const answers = data.results.map((result, index) => ({
      id: index + 1,
      title: result.title,
      answer: result.content,
      url: result.url
    }));

    return {
      type: 'tavily_search',
      query: query,
      answers: answers
    };
  } catch (error) {
    console.error('Tavily search error:', error.message);
    throw error;
  }
}

async function search(query) {
  console.log('Searching for:', query);
  try {
    const result = await searchTavily(query);
    return result;
  } catch (error) {
    console.error('Search error:', error.message);
    throw error;
  }
}

async function listFiles(filePath = '/') {
  console.log('Listing files at:', filePath);
  try {
    const basePath = process.env.FILESYSTEM_PATH || './projects';
    
    // Convert forward slashes to backslashes for Windows
    const normalizedPath = filePath === '/' ? basePath : path.join(basePath, filePath.replace(/\//g, '\\'));
    
    // Check if path exists
    if (!fs.existsSync(normalizedPath)) {
      throw new Error(`Path does not exist: ${normalizedPath}`);
    }
    
    const fileTree = buildFileTree(normalizedPath, basePath);
    
    return {
      type: 'file_list',
      path: filePath,
      basePath: basePath,
      data: fileTree
    };
  } catch (error) {
    console.error('File listing error:', error.message);
    throw error;
  }
}

function buildFileTree(dirPath, basePath, depth = 0) {
  const maxDepth = 3; // Limit recursion depth
  
  if (depth > maxDepth) {
    return { type: 'folder', name: '...', children: [] };
  }
  
  try {
    const files = fs.readdirSync(dirPath, { withFileTypes: true });
    const tree = [];
    
    files.forEach(file => {
      const fullPath = path.join(dirPath, file.name);
      const relativePath = path.relative(basePath, fullPath);
      
      if (file.isDirectory()) {
        tree.push({
          type: 'folder',
          name: file.name,
          path: relativePath,
          children: buildFileTree(fullPath, basePath, depth + 1)
        });
      } else {
        const stats = fs.statSync(fullPath);
        tree.push({
          type: 'file',
          name: file.name,
          path: relativePath,
          size: stats.size,
          modified: stats.mtime.toISOString()
        });
      }
    });
    
    return tree;
  } catch (error) {
    console.error(`Error reading directory ${dirPath}:`, error.message);
    return [];
  }
}

module.exports = { search, listFiles };