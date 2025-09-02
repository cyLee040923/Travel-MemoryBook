// Book Preview Functionality
var prevPage = document.getElementById('prevPage');
var nextPage = document.getElementById('nextPage');
var pageIndicator = document.getElementById('pageIndicator');
var bookPreview = document.getElementById('bookPreview');
var previewContent = document.getElementById('previewContent');

var currentPage = 0;
var totalPages = 1;

// Initialize the preview
updateBookPreview();

// Navigate to previous page
prevPage.addEventListener('click', () => {
    if (currentPage > 0) {
        currentPage--;
        renderBookPage();
    }
});

// Navigate to next page
nextPage.addEventListener('click', () => {
    if (currentPage < totalPages - 1) {
        currentPage++;
        renderBookPage();
    }
});

// Update book preview
function updateBookPreview() {
    // Calculate total pages
    totalPages = 1; // Cover
    
    // Add pages for content sections
    if (memoryBook.postcards.length > 0) totalPages += Math.ceil(memoryBook.postcards.length / 2);
    if (memoryBook.flights.length + memoryBook.accommodations.length > 0) totalPages++;
    if (memoryBook.meals.length + memoryBook.places.length > 0) totalPages++;
    if (memoryBook.contacts.length > 0) totalPages += Math.ceil(memoryBook.contacts.length / 3);
    
    // Reset to cover if needed
    if (currentPage >= totalPages) currentPage = 0;
    
    // Render the current page
    renderBookPage();
}

// Render current book page
function renderBookPage() {
    // Update page indicator
    pageIndicator.textContent = `Page ${currentPage + 1} of ${totalPages}`;
    
    // Clear current content
    previewContent.innerHTML = '';
    
    // Render page based on index
    if (currentPage === 0) {
        // Cover page
        renderCoverPage();
    } else {
        // Content pages
        var contentPageIndex = currentPage - 1;
        
        // Postcards pages
        var postcardPages = Math.ceil(memoryBook.postcards.length / 2);
        if (contentPageIndex < postcardPages) {
            renderPostcardsPage(contentPageIndex);
            return;
        }
        contentPageIndex -= postcardPages;
        
        // Travel items page
        if (memoryBook.flights.length + memoryBook.accommodations.length > 0) {
            if (contentPageIndex === 0) {
                renderTravelItemsPage();
                return;
            }
            contentPageIndex--;
        }
        
        // Places and meals page
        if (memoryBook.meals.length + memoryBook.places.length > 0) {
            if (contentPageIndex === 0) {
                renderPlacesAndMealsPage();
                return;
            }
            contentPageIndex--;
        }
        
        // Contacts pages
        if (memoryBook.contacts.length > 0) {
            renderContactsPage(contentPageIndex);
        }
    }
}

// Render cover page
function renderCoverPage() {
    previewContent.innerHTML = '';
    previewContent.className = 'flex-1 flex flex-col items-center justify-center border-2 border-gray-300 rounded p-4 relative';
    previewContent.style.backgroundColor = memoryBook.cover.color;
    previewContent.style.fontFamily = memoryBook.cover.font;
    
    var contentContainer = document.createElement('div');
    contentContainer.className = 'flex flex-col items-center justify-center w-full gap-6';
    
    if (memoryBook.cover.image) {
        var imgContainer = document.createElement('div');
        imgContainer.className = 'w-60 h-40 rounded overflow-hidden';
        
        var img = document.createElement('img');
        img.src = memoryBook.cover.image;
        img.className = 'w-full h-full object-cover';
        
        imgContainer.appendChild(img);
        contentContainer.appendChild(imgContainer);
    } else {
        var imgPlaceholder = document.createElement('div');
        imgPlaceholder.className = 'w-60 h-40 bg-gray-200 flex items-center justify-center rounded';
        imgPlaceholder.innerHTML = '<i class="fas fa-image text-gray-400 text-4xl"></i>';
        contentContainer.appendChild(imgPlaceholder);
    }
    
    var title = document.createElement('div');
    title.className = 'text-center text-2xl font-semibold';
    title.textContent = memoryBook.cover.title;
    
    // Apply font color if available
    if (memoryBook.cover.fontColor) {
        title.style.color = memoryBook.cover.fontColor;
    }
    
    contentContainer.appendChild(title);
    previewContent.appendChild(contentContainer);
    
    // Add sticker if available
    if (memoryBook.cover.sticker) {
        var stickerContainer = document.createElement('div');
        stickerContainer.className = 'absolute bottom-4 right-4';
        
        // If sticker is a file path
        if (memoryBook.cover.sticker.endsWith('.png') || 
            memoryBook.cover.sticker.endsWith('.jpg') || 
            memoryBook.cover.sticker.endsWith('.jpeg') || 
            memoryBook.cover.sticker.endsWith('.gif')) {
            
            // Add as an image
            var stickerImg = document.createElement('img');
            stickerImg.src = 'images/' + memoryBook.cover.sticker;
            stickerImg.className = 'w-16 h-16 object-contain';
            stickerImg.alt = 'Cover sticker';
            
            // Handle image load error
            stickerImg.onerror = function() {
                // Try alternative path
                this.src = '../images/' + memoryBook.cover.sticker;
                
                // If still fails
                this.onerror = function() {
                    console.error(`Failed to load sticker image in preview: ${memoryBook.cover.sticker}`);
                    // Show simple placeholder instead of error
                    stickerContainer.innerHTML = `<div class="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                        <i class="fas fa-image text-gray-400"></i>
                    </div>`;
                };
            };
            
            stickerContainer.appendChild(stickerImg);
        } else {
            // It's a CSS class
            var stickerElement = document.createElement('div');
            stickerElement.className = 'sticker-container ' + memoryBook.cover.sticker;
            stickerElement.style.width = '80px';
            stickerElement.style.height = '80px';
            stickerContainer.appendChild(stickerElement);
        }
        
        previewContent.appendChild(stickerContainer);
    }
}

// Render postcards page
function renderPostcardsPage(pageIndex) {
    previewContent.innerHTML = '';
    previewContent.className = 'flex-1 p-4';
    
    var pageTitle = document.createElement('h2');
    pageTitle.className = 'text-xl font-semibold mb-4 text-center border-b pb-2';
    pageTitle.textContent = 'Digital Postcards';
    previewContent.appendChild(pageTitle);
    
    var startIndex = pageIndex * 2;
    var endIndex = Math.min(startIndex + 2, memoryBook.postcards.length);
    
    if (startIndex < memoryBook.postcards.length) {
        var postcardContainer = document.createElement('div');
        postcardContainer.className = 'grid grid-cols-1 gap-6';
        
        for (var i = startIndex; i < endIndex; i++) {
            var postcard = memoryBook.postcards[i];
            
            var postcardElement = document.createElement('div');
            postcardElement.className = 'vintage-postcard aspect-[3/2] relative overflow-hidden';
            
            postcardElement.innerHTML = `
                <div class="postcard-title">POSTCARD</div>
                <div class="flex h-full">
                    <div class="w-1/2 bg-gray-200 flex items-center justify-center">
                        <img src="${postcard.image}" class="w-full h-full object-cover ${postcard.animation !== 'none' ? postcard.animation : ''}">
                    </div>
                    <div class="w-1/2 flex flex-col p-3 relative">
                        <div class="absolute top-3 right-3 w-16 h-16">
                            <div class="stamp-container">
                                <div class="stamp-image"></div>
                                <div class="postmark"></div>
                            </div>
                        </div>
                        <div class="message-lines">
                            <div class="message-line"></div>
                            <div class="message-line"></div>
                            <div class="message-line"></div>
                            <div class="message-line"></div>
                        </div>
                        <div class="absolute top-36 left-3 right-3">
                            <h3 class="text-lg font-semibold">${postcard.location}</h3>
                            <p class="text-sm text-gray-700 mt-1">${postcard.description}</p>
                            <p class="text-sm italic text-gray-700 mt-2">${postcard.feelings}</p>
                        </div>
                    </div>
                </div>
            `;
            
            postcardContainer.appendChild(postcardElement);
        }
        
        previewContent.appendChild(postcardContainer);
    } else {
        previewContent.innerHTML = '<p class="text-center text-gray-500">No postcards added yet</p>';
    }
}

// Render travel items page
function renderTravelItemsPage() {
    previewContent.innerHTML = '';
    previewContent.className = 'flex-1 p-4';
    
    var pageTitle = document.createElement('h2');
    pageTitle.className = 'text-xl font-semibold mb-4 text-center border-b pb-2';
    pageTitle.textContent = 'Travel Details';
    previewContent.appendChild(pageTitle);
    
    var container = document.createElement('div');
    container.className = 'grid grid-cols-1 gap-6';
    
    // Flights section
    if (memoryBook.flights.length > 0) {
        var flightsSection = document.createElement('div');
        flightsSection.className = 'mb-4';
        
        var flightsTitle = document.createElement('h3');
        flightsTitle.className = 'text-lg font-semibold mb-2 flex items-center';
        flightsTitle.innerHTML = '<i class="fas fa-plane-departure mr-2 text-purple-600"></i>Flights';
        flightsSection.appendChild(flightsTitle);
        
        memoryBook.flights.forEach(flight => {
            var flightCard = document.createElement('div');
            flightCard.className = 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 mb-3';
            
            var formattedDate = flight.date ? new Date(flight.date).toLocaleDateString() : '';
            
            flightCard.innerHTML = `
                <div class="flex justify-between">
                    <div>
                        <p class="font-medium">${flight.airline} ${flight.number}</p>
                        <p class="text-sm text-gray-600 dark:text-gray-400">${formattedDate}</p>
                    </div>
                    <div class="text-right">
                        <p>${flight.from} → ${flight.to}</p>
                    </div>
                </div>
            `;
            
            flightsSection.appendChild(flightCard);
        });
        
        container.appendChild(flightsSection);
    }
    
    // Accommodations section
    if (memoryBook.accommodations.length > 0) {
        var accommodationsSection = document.createElement('div');
        
        var accommodationsTitle = document.createElement('h3');
        accommodationsTitle.className = 'text-lg font-semibold mb-2 flex items-center';
        accommodationsTitle.innerHTML = '<i class="fas fa-bed mr-2 text-purple-600"></i>Accommodations';
        accommodationsSection.appendChild(accommodationsTitle);
        
        memoryBook.accommodations.forEach(accommodation => {
            var accommodationCard = document.createElement('div');
            accommodationCard.className = 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 mb-3';
            
            var checkInDate = accommodation.checkIn ? new Date(accommodation.checkIn).toLocaleDateString() : '';
            var checkOutDate = accommodation.checkOut ? new Date(accommodation.checkOut).toLocaleDateString() : '';
            
            accommodationCard.innerHTML = `
                <div>
                    <p class="font-medium">${accommodation.name}</p>
                    <p class="text-sm text-gray-600 dark:text-gray-400">${accommodation.address}</p>
                    <p class="text-sm">${checkInDate} - ${checkOutDate}</p>
                    ${accommodation.notes ? `<p class="text-sm italic mt-1">${accommodation.notes}</p>` : ''}
                </div>
            `;
            
            accommodationsSection.appendChild(accommodationCard);
        });
        
        container.appendChild(accommodationsSection);
    }
    
    previewContent.appendChild(container);
}

// Render places and meals page
function renderPlacesAndMealsPage() {
    previewContent.innerHTML = '';
    previewContent.className = 'flex-1 p-4';
    
    var pageTitle = document.createElement('h2');
    pageTitle.className = 'text-xl font-semibold mb-4 text-center border-b pb-2';
    pageTitle.textContent = 'Special Places & Meals';
    previewContent.appendChild(pageTitle);
    
    var container = document.createElement('div');
    container.className = 'grid grid-cols-1 gap-6';
    
    // Places section
    if (memoryBook.places.length > 0) {
        var placesSection = document.createElement('div');
        placesSection.className = 'mb-4';
        
        var placesTitle = document.createElement('h3');
        placesTitle.className = 'text-lg font-semibold mb-2 flex items-center';
        placesTitle.innerHTML = '<i class="fas fa-map-marked-alt mr-2 text-purple-600"></i>Special Places';
        placesSection.appendChild(placesTitle);
        
        memoryBook.places.forEach(place => {
            var placeCard = document.createElement('div');
            placeCard.className = 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 mb-3';
            
            var formattedDate = place.date ? new Date(place.date).toLocaleDateString() : '';
            
            placeCard.innerHTML = `
                <div>
                    <p class="font-medium">${place.name}</p>
                    <p class="text-sm text-gray-600 dark:text-gray-400">${place.location} ${formattedDate ? `• ${formattedDate}` : ''}</p>
                    ${place.notes ? `<p class="text-sm italic mt-1">${place.notes}</p>` : ''}
                </div>
            `;
            
            placesSection.appendChild(placeCard);
        });
        
        container.appendChild(placesSection);
    }
    
    // Meals section
    if (memoryBook.meals.length > 0) {
        var mealsSection = document.createElement('div');
        
        var mealsTitle = document.createElement('h3');
        mealsTitle.className = 'text-lg font-semibold mb-2 flex items-center';
        mealsTitle.innerHTML = '<i class="fas fa-utensils mr-2 text-purple-600"></i>Memorable Meals';
        mealsSection.appendChild(mealsTitle);
        
        memoryBook.meals.forEach(meal => {
            var mealCard = document.createElement('div');
            mealCard.className = 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 mb-3';
            
            mealCard.innerHTML = `
                <div>
                    <p class="font-medium">${meal.dish}</p>
                    <p class="text-sm text-gray-600 dark:text-gray-400">${meal.restaurant} • ${meal.location}</p>
                    ${meal.notes ? `<p class="text-sm italic mt-1">${meal.notes}</p>` : ''}
                </div>
            `;
            
            mealsSection.appendChild(mealCard);
        });
        
        container.appendChild(mealsSection);
    }
    
    previewContent.appendChild(container);
}

// Render contacts page
function renderContactsPage(pageIndex) {
    previewContent.innerHTML = '';
    previewContent.className = 'flex-1 p-4';
    
    var pageTitle = document.createElement('h2');
    pageTitle.className = 'text-xl font-semibold mb-4 text-center border-b pb-2';
    pageTitle.textContent = 'New Connections';
    previewContent.appendChild(pageTitle);
    
    var contactsPerPage = 3;
    var startIndex = pageIndex * contactsPerPage;
    var endIndex = Math.min(startIndex + contactsPerPage, memoryBook.contacts.length);
    
    if (startIndex < memoryBook.contacts.length) {
        var contactsContainer = document.createElement('div');
        contactsContainer.className = 'grid grid-cols-1 gap-4';
        
        for (var i = startIndex; i < endIndex; i++) {
            var contact = memoryBook.contacts[i];
            
            var contactCard = document.createElement('div');
            contactCard.className = 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3';
            
            contactCard.innerHTML = `
                <h3 class="text-lg font-semibold">${contact.name}</h3>
                <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">Met in ${contact.location}</p>
                <div class="space-y-1 text-sm">
                    ${contact.email ? `<p><i class="fas fa-envelope mr-2 text-purple-600"></i>${contact.email}</p>` : ''}
                    ${contact.social ? `<p><i class="fas fa-hashtag mr-2 text-purple-600"></i>${contact.social}</p>` : ''}
                </div>
                ${contact.memory ? `
                    <div class="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                        <p class="text-sm text-gray-600 dark:text-gray-400 italic">"${contact.memory}"</p>
                    </div>
                ` : ''}
            `;
            
            contactsContainer.appendChild(contactCard);
        }
        
        previewContent.appendChild(contactsContainer);
    } else {
        previewContent.innerHTML = '<p class="text-center text-gray-500">No contacts added yet</p>';
    }
}