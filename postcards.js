

var postcardPhotoSelect = document.getElementById('postcardPhotoSelect');
var postcardPhotoUpload = document.getElementById('postcardPhotoUpload');
var postcardLocation = document.getElementById('postcardLocation');
var postcardDescription = document.getElementById('postcardDescription');
var postcardFeelings = document.getElementById('postcardFeelings');
var backgroundMusic = document.getElementById('backgroundMusic');
var generateAIDescription = document.getElementById('generateAIDescription');
var savePostcard = document.getElementById('savePostcard');
var postcardPreview = document.getElementById('postcardPreview');
var postcardImageContainer = document.getElementById('postcardImageContainer');
var postcardLocationDisplay = document.getElementById('postcardLocationDisplay');
var postcardDescriptionDisplay = document.getElementById('postcardDescriptionDisplay');
var postcardFeelingsDisplay = document.getElementById('postcardFeelingsDisplay');
var postcardQrCode = document.getElementById('postcardQrCode');
var aiGenerating = document.getElementById('aiGenerating');
var animationButtons = document.querySelectorAll('.animation-btn');
var wordCount = document.getElementById('wordCount');
var feelingsWordCount = document.getElementById('feelingsWordCount');

var currentPostcardImage = null;
var currentAnimation = 'none';
var isAIGeneratedDescription = false;

// Update postcard photo select dropdown
function updatePostcardPhotoSelect() {
    // Clear current options
    /* while (postcardPhotoSelect.options.length > 1) {
        postcardPhotoSelect.remove(1);
    } */
    
    // Remove placeholder if we have photos
    if (memoryBook.photos.length > 0) {
        postcardPhotoSelect.options[0].innerHTML = 'Select a photo';
        //postcardPhotoSelect.remove(postcardPhotoSelect.options.length - 1);
    }
    
    // Add saved photos
    memoryBook.photos.forEach(photo => {
        const option = document.createElement('option');
        option.value = photo.id;
        option.textContent = photo.filename;
        postcardPhotoSelect.appendChild(option);
    });
}

// Initialize dropdown with saved photos
updatePostcardPhotoSelect();

// Handle postcard photo selection
postcardPhotoSelect.addEventListener('change', () => {
    const photoId = postcardPhotoSelect.value;
    if (photoId) {
        const photo = memoryBook.photos.find(p => p.id === photoId);
        if (photo) {
            currentPostcardImage = photo;
            displayPostcardImage(photo.dataUrl);
            updateSavePostcardButton();
        }
    }
});

// Handle postcard photo upload
postcardPhotoUpload.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            displayPostcardImage(e.target.result);
        };
        reader.readAsDataURL(file);
    }
});

// Display image in postcard
function displayPostcardImage(dataUrl) {
    postcardImageContainer.innerHTML = '';
    
    const img = document.createElement('img');
    img.src = dataUrl;
    img.className = 'w-full h-full object-cover';
    
    // Apply animation class if needed
    if (currentAnimation !== 'none') {
        img.classList.add(currentAnimation);
    }
    
    postcardImageContainer.appendChild(img);
    currentPostcardImage = dataUrl;
    
    // Enable save button if we have all required elements
    updateSavePostcardButton();
}

// Handle animation selection
animationButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Update active button
        animationButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Get animation type
        currentAnimation = button.getAttribute('data-animation');
        
        // Update image if one exists
        if (currentPostcardImage && postcardImageContainer.querySelector('img')) {
            const img = postcardImageContainer.querySelector('img');
            img.classList.remove('ripple', 'float');
            if (currentAnimation !== 'none') {
                img.classList.add(currentAnimation);
            }
        }
    });
});

// Update postcard preview when location/feelings/description change
postcardLocation.addEventListener('input', () => {
    postcardLocationDisplay.textContent = postcardLocation.value || 'Location';
    updateSavePostcardButton();
    
    // Generate QR code for location
    if (postcardLocation.value) {
        const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(postcardLocation.value)}`;
        generateQRCode(googleMapsUrl);
    } else {
        postcardQrCode.innerHTML = '';
    }
});

postcardDescription.addEventListener('input', () => {
    // Update preview
    postcardDescriptionDisplay.textContent = postcardDescription.value || 'Description will appear here';
    
    // Count words
    const words = postcardDescription.value.trim().split(/\s+/).filter(word => word.length > 0).length;
    wordCount.textContent = `${words}/25 words`;
    
    // Visual feedback when over the limit
    if (words > 40) {
        wordCount.classList.add('text-red-500');
        wordCount.classList.remove('text-gray-500');
    } else {
        wordCount.classList.remove('text-red-500');
        wordCount.classList.add('text-gray-500');
    }
    
    // If user is typing their own description, it's no longer AI-generated
    if (postcardDescription.value.trim()) {
        isAIGeneratedDescription = false;
    }
    
    updateSavePostcardButton();
});

postcardFeelings.addEventListener('input', () => {
    // Update preview
    postcardFeelingsDisplay.textContent = postcardFeelings.value || 'Your feelings will appear here';
    
    // Count words
    const words = postcardFeelings.value.trim().split(/\s+/).filter(word => word.length > 0).length;
    feelingsWordCount.textContent = `${words}/15 words`;
    
    // Visual feedback when over the limit
    if (words > 15) {
        feelingsWordCount.classList.add('text-red-500');
        feelingsWordCount.classList.remove('text-gray-500');
    } else {
        feelingsWordCount.classList.remove('text-red-500');
        feelingsWordCount.classList.add('text-gray-500');
    }
    
    updateSavePostcardButton();
});

// Generate QR Code
function generateQRCode(url) {
    if (typeof qrcode !== 'undefined') {
        postcardQrCode.innerHTML = '';
        
        const qr = qrcode(0, 'M');
        qr.addData(url);
        qr.make();
        
        postcardQrCode.innerHTML = qr.createSvgTag({ margin: 1 });
        const svgElement = postcardQrCode.querySelector('svg');
        svgElement.setAttribute('width', '100%');
        svgElement.setAttribute('height', '100%');
    }
}



// Generate AI description
generateAIDescription.addEventListener('click', async () => {
    const location = document.getElementById('postcardLocation').value.trim();
    console.log("AI Description button clicked");
    
    if (!location) {
        alert("Please enter a location first");
        return;
    }
    
    // Show loading indicator
    document.getElementById('aiGenerating').classList.remove('hidden');
    
    try {
        // Call Ollama API directly (requires CORS to be enabled on Ollama)
        const response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                model: "llama3.1:latest", // or whatever model you're using
                prompt: `Write a brief, vivid description (under 20 words) of ${location} that captures its essence as a travel destination.`,
                stream: false
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to generate description');
        }
        
        const data = await response.json();
        const description = data.response.trim();
        
        // Update only the description textarea with AI-generated content
        const descriptionElement = document.getElementById('postcardDescription');
        descriptionElement.value = description;
        
        // Trigger word count update
        descriptionElement.dispatchEvent(new Event('input'));
        
        console.log('AI-generated description:', description);
        // Update the description in the preview
        document.getElementById('postcardDescriptionDisplay').textContent = description;
        
    } catch (error) {
        console.error('Error generating description:', error);
        alert('Failed to generate description. Make sure Ollama is running with CORS enabled.');
    } finally {
        // Hide loading indicator
        document.getElementById('aiGenerating').classList.add('hidden');
    }
});

// Word count functionality for description
document.getElementById('postcardDescription').addEventListener('input', function() {
    const text = this.value;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    document.getElementById('wordCount').textContent = `${wordCount}/40 words`;
    
    // Update the preview as user types
    document.getElementById('postcardDescriptionDisplay').textContent = text;
});

// Word count functionality for feelingsJapan
document.getElementById('postcardFeelings').addEventListener('input', function() {
    const text = this.value;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    document.getElementById('feelingsWordCount').textContent = `${wordCount}/15 words`;
    
    // Update the preview as user types
    document.getElementById('postcardFeelingsDisplay').textContent = text;
});

// Location preview update
document.getElementById('postcardLocation').addEventListener('input', function() {
    document.getElementById('postcardLocationDisplay').textContent = this.value || 'Location';
});



// Generate AI description
// generateAIDescription.addEventListener('click', async () => {
//     console.log('Generating AI description...');
//     const location = postcardLocation.value;
//     if (!location) {
//         alert('Please enter a location first');
//         return;
//     }
    
//     // Show loading state
//     aiGenerating.classList.remove('hidden');
//     postcardDescriptionDisplay.textContent = 'Generating description...';
    
//     // In a real implementation, we would call Claude via Poe API
//     // For this demo, we'll simulate an AI response
//     setTimeout(() => {
//         // Hardcoded responses for specific locations
//         let description = '';
//         const lowerLocation = location.toLowerCase();
        
//         if (lowerLocation.includes('tokyo')) {
//             description = 'A vibrant metropolis where tradition meets futurism, Tokyo captivates with its neon-lit streets, ancient temples, and world-class cuisine.';
//         } else if (lowerLocation.includes('kyoto')) {
//             description = 'Kyoto, the cultural heart of Japan, enchants visitors with its 1,600+ Buddhist temples, serene gardens, and glimpses of geisha in the historic Gion district.';
//         } else if (lowerLocation.includes('osaka')) {
//             description = 'Known as "Japan\'s kitchen," Osaka delights with its street food, friendly locals, and vibrant nightlife centered around the lively Dotonbori district.';
//         } else if (lowerLocation.includes('japan')) {
//             description = 'A land of contrasts where ancient traditions harmonize with cutting-edge technology, Japan offers visitors an unforgettable blend of natural beauty, culinary excellence, and cultural treasures.';
//         } else {
//             description = `${location} offers travelers a remarkable blend of cultural experiences, breathtaking scenery, and unforgettable memories waiting to be made.`;
//         }
        
//         // Update the postcard description input and preview
//         postcardDescription.value = description;
//         postcardDescriptionDisplay.textContent = description;
        
//         // Count words
//         const words = description.trim().split(/\s+/).filter(word => word.length > 0).length;
//         wordCount.textContent = `${words}/25 words`;
        
//         // Mark as AI-generated
//         isAIGeneratedDescription = true;
        
//         // Hide loading state
//         aiGenerating.classList.add('hidden');
        
//         // Enable save button
//         updateSavePostcardButton();
//     }, 2000);
// });

// Update save postcard button state
function updateSavePostcardButton() {
    const descriptionWords = postcardDescription.value.trim().split(/\s+/).filter(word => word.length > 0).length;
    const feelingsWords = postcardFeelings.value.trim().split(/\s+/).filter(word => word.length > 0).length;
    
    const isDescriptionValid = postcardDescription.value && descriptionWords <= 25;
    const isFeelingsValid = postcardFeelings.value && feelingsWords <= 15;
    
    if (currentPostcardImage && postcardLocation.value && isDescriptionValid && isFeelingsValid) {
        savePostcard.disabled = false;
    } else {
        savePostcard.disabled = true;
    }
}

// Save postcard
savePostcard.addEventListener('click', () => {
    // Create postcard object
    const postcard = {
        id: `postcard_${Date.now()}`,
        image: currentPostcardImage,
        location: postcardLocation.value,
        description: postcardDescription.value,
        isAIGeneratedDescription: isAIGeneratedDescription,
        feelings: postcardFeelings.value,
        animation: currentAnimation,
        music: backgroundMusic.value
    };
    
    // Add to memory book
    memoryBook.postcards.push(postcard);
    
    // Show success message
    const successMsg = document.createElement('div');
    successMsg.className = 'mt-4 p-3 bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded';
    successMsg.textContent = 'Postcard saved to memory book!';
    postcardPreview.parentNode.appendChild(successMsg);
    
    setTimeout(() => {
        successMsg.remove();
    }, 3000);
    
    // Reset form
    resetPostcardForm();
    
    // Update preview book section
    updateBookPreview();
});

// Reset postcard form
function resetPostcardForm() {
    postcardPhotoSelect.value = '';
    postcardLocation.value = '';
    postcardDescription.value = '';
    postcardFeelings.value = '';
    backgroundMusic.value = 'none';
    isAIGeneratedDescription = false;
    
    // Reset word counts
    wordCount.textContent = '0/40 words';
    wordCount.classList.remove('text-red-500');
    wordCount.classList.add('text-gray-500');
    
    feelingsWordCount.textContent = '0/15 words';
    feelingsWordCount.classList.remove('text-red-500');
    feelingsWordCount.classList.add('text-gray-500');
    
    // Reset preview
    postcardImageContainer.innerHTML = '<p class="text-gray-500">No image selected</p>';
    postcardLocationDisplay.textContent = 'Location';
    postcardDescriptionDisplay.textContent = 'Description will appear here';
    postcardFeelingsDisplay.textContent = 'Your feelings will appear here';
    postcardQrCode.innerHTML = '';
    
    // Reset current values
    currentPostcardImage = null;
    
    // Reset animation
    /* animationButtons.forEach(btn => btn.classList.remove('active'));
    document.querySelector('[data-animation="none"]').classList.add('active');
    currentAnimation = 'none'; */
    
    // Disable save button
    savePostcard.disabled = true;
}