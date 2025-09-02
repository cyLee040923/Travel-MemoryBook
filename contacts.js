// Contacts Functionality
var addNewContact = document.getElementById('addNewContact');
var contactForm = document.getElementById('contactForm');
var saveContact = document.getElementById('saveContact');
var cancelContact = document.getElementById('cancelContact');
var contactsList = document.getElementById('contactsList');

// Load existing contacts
updateContactsList();

// Show contact form
addNewContact.addEventListener('click', () => {
    contactForm.classList.remove('hidden');
});

// Hide contact form
cancelContact.addEventListener('click', () => {
    contactForm.classList.add('hidden');
    clearContactForm();
});

// Save contact
saveContact.addEventListener('click', () => {
    var contact = {
        id: `contact_${Date.now()}`,
        name: document.getElementById('contactName').value,
        location: document.getElementById('contactLocation').value,
        email: document.getElementById('contactEmail').value,
        social: document.getElementById('contactSocial').value,
        memory: document.getElementById('contactMemory').value
    };
    
    // Add to memory book
    memoryBook.contacts.push(contact);
    
    // Hide form and clear inputs
    contactForm.classList.add('hidden');
    clearContactForm();
    
    // Update contacts list
    updateContactsList();
    
    // Update preview
    updateBookPreview();
});

// Clear contact form
function clearContactForm() {
    document.getElementById('contactName').value = '';
    document.getElementById('contactLocation').value = '';
    document.getElementById('contactEmail').value = '';
    document.getElementById('contactSocial').value = '';
    document.getElementById('contactMemory').value = '';
}

// Update contacts list
function updateContactsList() {
    contactsList.innerHTML = '';
    
    if (memoryBook.contacts.length === 0) {
        contactsList.innerHTML = `
            <div class="text-center text-gray-500 dark:text-gray-400 col-span-full p-8">
                <i class="fas fa-users text-4xl mb-3 block"></i>
                <p>No contacts added yet</p>
            </div>
        `;
        return;
    }
    
    memoryBook.contacts.forEach(contact => {
        var contactCard = document.createElement('div');
        contactCard.className = 'bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700';
        contactCard.innerHTML = `
            <h3 class="text-lg font-semibold text-gray-700 dark:text-gray-300">${contact.name}</h3>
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
        
        contactsList.appendChild(contactCard);
    });
}