// Memory Book Data Store
const memoryBook = {
    cover: {
        title: "Your Title",
        image: null,
        color: "",
        font: "'Arial', sans-serif",
        fontColor: "",
        sticker: ''
    },
    photos: [],
    postcards: [],
    // flights: [],
    // accommodations: [],
    // meals: [],
    // places: [],
    contacts: []
};

// Tab Navigation
document.addEventListener('DOMContentLoaded', function() {
    // Default to cover tab
    loadTabContent('cover');

    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            // Handle active tab state
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Show the corresponding tab content
            const tabId = tab.getAttribute('data-tab');
            loadTabContent(tabId);
        });
    });
});

// Function to load tab content
function loadTabContent(tabId) {
    const tabContainer = document.getElementById('tab-container');
    
    // Fetch the HTML file for the tab
    fetch(`${tabId}.html`)
        .then(response => response.text())
        .then(html => {
            tabContainer.innerHTML = html;
            
            // Load and execute the corresponding JavaScript
            const script = document.createElement('script');
            script.src = `${tabId}.js`;
            document.body.appendChild(script);
        })
        .catch(error => {
            console.error(`Error loading tab content: ${error}`);
            tabContainer.innerHTML = '<p class="text-center text-red-500 p-8">Error loading content. Please try again.</p>';
        });
}

// Utility function to show success notification
function showSuccessNotification(buttonElement, message) {
    const parent = buttonElement.parentNode;
    const notification = document.createElement('span');
    notification.className = 'ml-3 text-green-600 text-sm';
    notification.textContent = message;
    
    parent.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Update book preview - will be called from other scripts
function updateBookPreview() {
    // This function will be implemented in preview.js
    // It's here as a stub for other scripts to call
    console.log("Book preview update requested");
    
    // If the preview tab is loaded, trigger its update function
    if (typeof renderBookPage === 'function') {
        renderBookPage();
    }
}

function saveMemoryBook() {
    localStorage.setItem('memoryBook', JSON.stringify(memoryBook));
    console.log('Memory book saved:', memoryBook);
}

// And to load it when the app starts
function loadMemoryBook() {
    const savedMemoryBook = localStorage.getItem('memoryBook');
    if (savedMemoryBook) {
        const parsed = JSON.parse(savedMemoryBook);
        
        // Merge saved data with default structure
        Object.keys(parsed).forEach(key => {
            if (memoryBook.hasOwnProperty(key)) {
                memoryBook[key] = parsed[key];
            }
        });
        
        console.log('Memory book loaded:', memoryBook);
    }
}

// Call this when the document loads
document.addEventListener('DOMContentLoaded', function() {
    loadMemoryBook();
    // Other initialization code...
});