// Cover Design Functionality
var tripTitleInput = document.getElementById('tripTitle');
var coverTitlePreview = document.getElementById('coverTitlePreview');
var coverImageInput = document.getElementById('coverImage');
var coverPreview = document.getElementById('coverPreview').querySelector('.flex-1');
var fontStyleSelect = document.getElementById('fontStyle');
var fontColorPicker = document.getElementById('fontColorPicker');

// Set initial values from memoryBook
tripTitleInput.value = memoryBook.cover.title;
coverTitlePreview.textContent = memoryBook.cover.title;
coverPreview.style.backgroundColor = memoryBook.cover.color;
coverTitlePreview.style.fontFamily = memoryBook.cover.font;
fontStyleSelect.value = memoryBook.cover.font;


// If there's a saved cover image, display it
if (memoryBook.cover.image) {
    var imgContainer = coverPreview.querySelector('.w-56');
    imgContainer.innerHTML = '';
    var img = document.createElement('img');
    img.src = memoryBook.cover.image;
    img.className = 'w-full h-full object-cover rounded';
    imgContainer.appendChild(img);
}

if (memoryBook.cover.fontColor) {
    coverTitlePreview.style.color = memoryBook.cover.fontColor;
    fontColorPicker.value = memoryBook.cover.fontColor;
} else {
    // Set default if not specified
    memoryBook.cover.fontColor = "#000000";
    fontColorPicker.value = "#000000";
}


// Update cover title when input changes
tripTitleInput.addEventListener('input', () => {
    var title = tripTitleInput.value || "Japan Summer 2024";
    coverTitlePreview.textContent = title;
    memoryBook.cover.title = title;
});

// Update cover image when file selected
coverImageInput.addEventListener('change', (event) => {
    var file = event.target.files[0];
    if (file) {
        var reader = new FileReader();
        reader.onload = (e) => {
            var imgContainer = coverPreview.querySelector('.w-56');
            
            // Clear existing content and create image
            imgContainer.innerHTML = '';
            var img = document.createElement('img');
            img.src = e.target.result;
            img.className = 'w-full h-full object-cover rounded';
            imgContainer.appendChild(img);
            
            // Store in memory book
            memoryBook.cover.image = e.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// Update cover color when color picker changes
var coverColorPicker = document.getElementById('coverColorPicker');
coverColorPicker.value = memoryBook.cover.color;
coverColorPicker.addEventListener('input', () => {
    var color = coverColorPicker.value;
    coverPreview.style.backgroundColor = color;
    memoryBook.cover.color = color;
});

// Update font style when selection changes
fontStyleSelect.addEventListener('change', () => {
    var font = fontStyleSelect.value;
    coverTitlePreview.style.fontFamily = font;
    memoryBook.cover.font = font;
});

var fontColorPicker = document.getElementById('fontColorPicker');
fontColorPicker.addEventListener('input', () => {
    var color = fontColorPicker.value;
    coverTitlePreview.style.color = color;
    memoryBook.cover.fontColor = color;
});


// Sticker selection handling
var stickerContainer = document.getElementById('sticker-container');
var coverDesignSelect = document.getElementById('coverDesign');

// Initialize sticker if already set in memory book
if (memoryBook.cover.sticker) {
    stickerContainer.className = 'sticker-container ' + memoryBook.cover.sticker;
}

coverDesignSelect.addEventListener('change', (event) => {
    var design = event.target.value;
    
    // Reset the container
    stickerContainer.className = 'sticker-container';
    
    // Apply the selected sticker
    if (design === 'airplane') {
        stickerContainer.classList.add('sticker-airplane');
        memoryBook.cover.sticker = 'sticker-airplane';
    } else if (design === 'passport') {
        stickerContainer.classList.add('sticker-passport');
        memoryBook.cover.sticker = 'sticker-passport';
    } else if (design === 'location-pin') {
        stickerContainer.classList.add('sticker-location-pin');
        memoryBook.cover.sticker = 'sticker-location-pin';
    } else if (design === 'tickets') {
        stickerContainer.classList.add('sticker-flight-ticket');
        memoryBook.cover.sticker = 'sticker-flight-ticket';
    } else {
        // Simple design - no sticker
        memoryBook.cover.sticker = '';
    }
});