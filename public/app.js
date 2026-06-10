async function performSearch() {
  const query = document.getElementById('searchInput').value;
  console.log('Search button clicked with query:', query);
  if (!query) {
    console.log('No query provided');
    return;
  }

  try {
    console.log('Sending fetch request to /api/search');
    const response = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    console.log('Response status:', response.status);
    const data = await response.json();
    console.log('Response data:', data);
    
    // Format response based on type
    if (data.type === 'direct_answer') {
      // Always format direct answers nicely
      displayDirectAnswer(data.answer);
    } else if (data.answers) {
      // Display search results with links
      displayResultsTable(null, data.answers);
    } else {
      document.getElementById('searchResults').innerHTML = '<pre>' + JSON.stringify(data, null, 2) + '</pre>';
    }
  } catch (error) {
    console.error('Fetch error:', error);
    document.getElementById('searchResults').innerHTML = '<p>Error: ' + error.message + '</p>';
  }
}

function displayDirectAnswer(answer) {
  // Format direct answer in a styled box instead of JSON
  const html = `
    <div class="answer-box">
      <p>${answer.replace(/\n/g, '<br>')}</p>
    </div>
  `;
  document.getElementById('searchResults').innerHTML = html;
}

function displayResultsTable(answer, searchResults) {
  let items = [];
  
  if (answer) {
    // Parse from text answer (for restaurant queries)
    items = parseItemsFromAnswer(answer);
  } else if (searchResults) {
    // Use search results with URLs
    items = searchResults.map(result => ({
      name: result.title,
      link: result.url
    }));
  }
  
  if (items.length === 0) {
    document.getElementById('searchResults').innerHTML = '<p>No results found or unable to parse results.</p>';
    return;
  }
  
  // Create HTML table
  let html = '<table class="results-table"><thead><tr><th>Name</th><th>Link</th></tr></thead><tbody>';
  
  items.forEach(item => {
    const linkHtml = item.link ? `<a href="${item.link}" target="_blank">View</a>` : 'N/A';
    html += `<tr><td>${item.name}</td><td>${linkHtml}</td></tr>`;
  });
  
  html += '</tbody></table>';
  document.getElementById('searchResults').innerHTML = html;
}

function parseItemsFromAnswer(text) {
  // Extract comma-separated names from the answer
  const lines = text.split('\n').filter(line => line.trim());
  const items = [];
  
  // Find comma-separated names in the text
  const commaMatch = text.match(/([A-Z][^.]*(?:,[^.]*)*(?:and\s+[A-Z][^.]*)?)/);
  if (commaMatch) {
    const nameString = commaMatch[1];
    // Split by comma and "and"
    const names = nameString
      .split(/,\s*(?:and\s+)?/)
      .map(name => name.trim())
      .filter(name => name.length > 2);
    
    names.forEach(name => {
      items.push({
        name: name,
        link: null
      });
    });
  }
  
  return items;
}

function displayRestaurantTable(answer) {
  // Parse restaurant data from the answer
  const restaurants = parseRestaurants(answer);
  
  if (restaurants.length === 0) {
    document.getElementById('searchResults').innerHTML = '<p>' + answer + '</p>';
    return;
  }
  
  // Create HTML table
  let html = '<table class="results-table"><thead><tr><th>Restaurant Name</th><th>Top 2 Best Dishes</th></tr></thead><tbody>';
  
  restaurants.forEach(restaurant => {
    html += `<tr><td>${restaurant.name}</td><td>${restaurant.dishes}</td></tr>`;
  });
  
  html += '</tbody></table>';
  document.getElementById('searchResults').innerHTML = html;
}

function parseRestaurants(text) {
  // First, try to extract structured data with dishes
  const lines = text.split('\n').filter(line => line.trim());
  const restaurants = [];
  
  // Pattern 1: Check for numbered list format (1. Name - Dishes)
  const numberedPattern = /^\d+\.\s+([^-:]+)\s*[-:]\s*(.+)/;
  let foundNumbered = false;
  
  for (let line of lines) {
    const match = line.match(numberedPattern);
    if (match) {
      foundNumbered = true;
      restaurants.push({
        name: match[1].trim(),
        dishes: match[2].trim()
      });
    }
  }
  
  // Pattern 2: If no numbered format, look for comma-separated restaurant names
  if (restaurants.length === 0) {
    let restaurantNames = [];
    
    // Find comma-separated names in the text
    const commaMatch = text.match(/([A-Z][^.]*(?:,[^.]*)*(?:and\s+[A-Z][^.]*)?)/);
    if (commaMatch) {
      const nameString = commaMatch[1];
      // Split by comma and "and"
      restaurantNames = nameString
        .split(/,\s*(?:and\s+)?/)
        .map(name => name.trim())
        .filter(name => name.length > 2);
    }
    
    // For each restaurant, try to find dish info in the following text
    restaurantNames.forEach(name => {
      // Look for dishes mentioned after the restaurant name
      const dishPattern = new RegExp(name + '[\\s\\S]*?(?:serves?|specializes?|known for|famous for|offers?)[:\\s]+([^.]+)', 'i');
      const dishMatch = text.match(dishPattern);
      
      restaurants.push({
        name: name,
        dishes: dishMatch ? dishMatch[1].trim() : 'Check website for menu details'
      });
    });
  }
  
  return restaurants;
}


async function listFiles(pathStr = '/') {
  try {
    const response = await fetch(`/api/files?path=${pathStr}`);
    const data = await response.json();
    displayFileTree(data);
  } catch (error) {
    document.getElementById('fileResults').innerHTML = '<p>Error: ' + error.message + '</p>';
  }
}

function displayFileTree(data) {
  // Display nested JSON in a formatted code block
  const json = JSON.stringify(data, null, 2);
  const html = `
    <div class="file-tree-container">
      <pre class="file-tree"><code>${escapeHtml(json)}</code></pre>
    </div>
  `;
  document.getElementById('fileResults').innerHTML = html;
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Initialize event listeners
document.addEventListener('DOMContentLoaded', function() {
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keypress', function(event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        performSearch();
      }
    });
  }
});