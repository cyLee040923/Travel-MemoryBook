// Photo Editing Functionality
var photoUpload = document.getElementById('photoUpload');
var photoPreviewContainer = document.getElementById('photoPreviewContainer');
var removeBackgroundBtn = document.getElementById('removeBackground');
var resetPhotoBtn = document.getElementById('resetPhoto');
var saveEditedPhotoBtn = document.getElementById('saveEditedPhoto');
var filterButtons = document.querySelectorAll('.filter-btn');
var stickerCollection = document.getElementById('stickerCollection');
var bgRemovalResultContainer = document.getElementById('bgRemovalResultContainer');
var bgRemovalOriginal = document.getElementById('bgRemovalOriginal');
var bgRemovalResultImg = document.getElementById('bgRemovalResultImg');
var useBgRemovedImage = document.getElementById('useBgRemovedImage');
var saveAsSticker = document.getElementById('saveAsSticker');
var convertToCartoonBtn = document.getElementById('convertToCartoon');
var cartoonResultContainer = document.getElementById('cartoonResultContainer');
var cartoonOriginal = document.getElementById('cartoonOriginal');
var cartoonResultImg = document.getElementById('cartoonResultImg');
var useCartoonImage = document.getElementById('useCartoonImage');
var addDesignBtn = document.getElementById('addDesign');



var currentPhotoFile = null;
var currentPhotoDataUrl = null;
var currentPhotoCanvas = null;
var originalPhotoDataUrl = null;
var bodyPixModel = null;
var lastRemovedBgImage = null;
var fabricCanvas = null;

// Create an array to store stickers
var stickers = [];

// Load photo into editor
photoUpload.addEventListener('change', (event) => {
    var file = event.target.files[0];
    if (file) {
        currentPhotoFile = file;
        var reader = new FileReader();
        reader.onload = (e) => {
            originalPhotoDataUrl = e.target.result;
            setupFabricCanvas(originalPhotoDataUrl);
            removeBackgroundBtn.disabled = false;
            resetPhotoBtn.disabled = false;
            saveEditedPhotoBtn.disabled = false;
            convertToCartoonBtn.disabled = false;
            addDesignBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    }
});

// Setup Fabric.js canvas for advanced editing
function setupFabricCanvas(dataUrl) {
    photoPreviewContainer.innerHTML = '';
    
    // Create a canvas element
    var canvasElement = document.createElement('canvas');
    canvasElement.id = 'editCanvas';
    photoPreviewContainer.appendChild(canvasElement);
    
    // Initialize fabric canvas
    fabricCanvas = new fabric.Canvas('editCanvas', {
        width: photoPreviewContainer.clientWidth,
        height: photoPreviewContainer.clientHeight
    });
    
    // Load the image into fabric canvas
    fabric.Image.fromURL(dataUrl, (img) => {
        // Scale image to fit canvas while maintaining aspect ratio
        var scale = Math.min(
            fabricCanvas.width / img.width,
            fabricCanvas.height / img.height
        );
        
        img.set({
            scaleX: scale,
            scaleY: scale,
            originX: 'center',
            originY: 'center',
            left: fabricCanvas.width / 2,
            top: fabricCanvas.height / 2,
            selectable: false  // Base image is not selectable
        });
        
        // Add image to canvas
        fabricCanvas.add(img);
        fabricCanvas.setBackgroundImage(img);
        fabricCanvas.renderAll();
        
        // Save current state
        currentPhotoDataUrl = fabricCanvas.toDataURL('image/png');
    });
}

// Reset photo to original
resetPhotoBtn.addEventListener('click', () => {
    if (originalPhotoDataUrl) {
        setupFabricCanvas(originalPhotoDataUrl);
        // Hide the background removal result if it's visible
        bgRemovalResultContainer.classList.add('hidden');
        // Hide the cartoon result if it's visible
        cartoonResultContainer.classList.add('hidden');

    }
});

// Apply filters
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (!fabricCanvas) return;
        
        // Update active button
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Get filter type
        var filter = button.getAttribute('data-filter');
        
        if (filter === 'none') {
            // Reset to original
            var bgImage = fabricCanvas.backgroundImage;
            bgImage.filters = [];
            bgImage.applyFilters();
            fabricCanvas.renderAll();
        } else {
            // Apply the selected filter
            var bgImage = fabricCanvas.backgroundImage;
            bgImage.filters = [];
            
            switch(filter) {
                case 'grayscale':
                    bgImage.filters.push(new fabric.Image.filters.Grayscale());
                    break;
                case 'sepia': 
                    bgImage.filters.push(new fabric.Image.filters.Sepia());
                    break;
                case 'blur':
                    bgImage.filters.push(new fabric.Image.filters.Blur({
                        blur: 0.25
                    }));
                    break;
                case 'brightness':
                    bgImage.filters.push(new fabric.Image.filters.Brightness({
                        brightness: 0.1
                    }));
                    break;
                case 'contrast':
                    bgImage.filters.push(new fabric.Image.filters.Contrast({
                        contrast: 0.25
                    }));
                    break;
            }
            
            bgImage.applyFilters();
            fabricCanvas.renderAll();
        }
        
        // Update data URL
        currentPhotoDataUrl = fabricCanvas.toDataURL('image/png');
    });
});

// Helper function to dynamically load a script
function loadScript(src) {
    return new Promise((resolve, reject) => {
        var script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Remove Background with AI
removeBackgroundBtn.addEventListener('click', async () => {
    if (!fabricCanvas) return;
    
    // Show loading state
    var aiGenerating = document.createElement('div');
    aiGenerating.className = 'absolute inset-0 bg-white bg-opacity-80 dark:bg-gray-800 dark:bg-opacity-80 flex items-center justify-center';
    aiGenerating.innerHTML = `
        <div class="text-center">
            <div class="loading mb-2"></div>
            <p>Loading AI model...</p>
        </div>
    `;
    photoPreviewContainer.style.position = 'relative';
    photoPreviewContainer.appendChild(aiGenerating);
    
    try {
        // Check if TensorFlow.js is loaded
        if (typeof tf === 'undefined') {
            console.log("Loading TensorFlow.js");
            await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.11.0/dist/tf.min.js');
        }
        
        // Check if BodyPix is loaded
        if (typeof bodyPix === 'undefined') {
            console.log("Loading BodyPix");
            await loadScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/body-pix@2.2.0/dist/body-pix.min.js');
        }
        
        // Load the model if not already loaded
        if (!bodyPixModel) {
            console.log("Initializing BodyPix model");
            bodyPixModel = await bodyPix.load({
                architecture: 'MobileNetV1',
                outputStride: 16,
                multiplier: 0.75,
                quantBytes: 2
            });
        }
        
        // Update loading message
        aiGenerating.querySelector('p').textContent = 'Analyzing image...';
        
        // Get the current image from the canvas
        var dataUrl = fabricCanvas.toDataURL('image/png');
        
        // Create an image element from the current photo
        var img = new Image();
        img.src = dataUrl;
        
        await new Promise((resolve) => {
            img.onload = resolve;
        });
        
        // Update loading message
        aiGenerating.querySelector('p').textContent = 'Removing background...';
        
        // Get segmentation data from the model
        console.log("Running person segmentation");
        var segmentation = await bodyPixModel.segmentPerson(img, {
            flipHorizontal: false,
            internalResolution: 'medium',
            segmentationThreshold: 0.7
        });
        
        // Create a canvas for the output
        var canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        var ctx = canvas.getContext('2d');
        
        // Draw original image
        ctx.drawImage(img, 0, 0);
        
        // Get the pixel data
        var imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        var data = imageData.data;
        
        // Remove background - make non-person pixels transparent
        for (var i = 0; i < segmentation.data.length; i++) {
            // If not part of a person
            if (!segmentation.data[i]) {
                var pixelIndex = i * 4;
                data[pixelIndex + 3] = 0; // Set alpha to 0 (transparent)
            }
        }
        
        // Put the modified image data back
        ctx.putImageData(imageData, 0, 0);
        
        // Get data URL of the result
        var resultDataUrl = canvas.toDataURL('image/png');
        lastRemovedBgImage = resultDataUrl;
        
        // Remove the loading indicator
        photoPreviewContainer.removeChild(aiGenerating);
        
        // Show the comparison and options
        console.log("Showing background removal result");
        bgRemovalResultContainer.classList.remove('hidden');
        bgRemovalOriginal.src = dataUrl;
        bgRemovalResultImg.src = resultDataUrl;
        
    } catch (error) {
        console.error('Error with background removal:', error);
        photoPreviewContainer.removeChild(aiGenerating);
        
        var errorMsg = document.createElement('div');
        errorMsg.className = 'absolute inset-0 bg-white bg-opacity-80 dark:bg-gray-800 dark:bg-opacity-80 flex items-center justify-center';
        errorMsg.innerHTML = `
            <div class="text-center text-red-600">
                <p>Error removing background: ${error.message}</p>
            </div>
        `;
        photoPreviewContainer.appendChild(errorMsg);
        
        setTimeout(() => {
            photoPreviewContainer.removeChild(errorMsg);
        }, 3000);
    }
});

// Use the background-removed image
useBgRemovedImage.addEventListener('click', () => {
    if (lastRemovedBgImage) {
        setupFabricCanvas(lastRemovedBgImage);
        bgRemovalResultContainer.classList.add('hidden');
    }
});

// Save as sticker
saveAsSticker.addEventListener('click', () => {
    if (lastRemovedBgImage) {
        // Create a sticker object
        var sticker = {
            id: `sticker_${Date.now()}`,
            dataUrl: lastRemovedBgImage,
            name: currentPhotoFile ? currentPhotoFile.name : 'sticker.png'
        };
        
        // Add to stickers array
        stickers.push(sticker);
        
        // Update sticker collection UI
        updateStickerCollection();
        
        // Show success notification
        var successMsg = document.createElement('div');
        successMsg.className = 'text-center text-green-600 mt-2';
        successMsg.textContent = 'Sticker saved!';
        bgRemovalResultContainer.appendChild(successMsg);
        
        setTimeout(() => {
            successMsg.remove();
            bgRemovalResultContainer.classList.add('hidden');
        }, 2000);
    }
});

// Update sticker collection display
function updateStickerCollection() {
    stickerCollection.innerHTML = '';
    
    if (stickers.length === 0) {
        stickerCollection.innerHTML = `
            <div class="flex items-center justify-center text-gray-400 text-sm col-span-4">
                <p>No stickers yet. Remove backgrounds to create stickers!</p>
            </div>
        `;
        return;
    }
    
    stickers.forEach(sticker => {
        var stickerItem = document.createElement('div');
        stickerItem.className = 'aspect-square border rounded overflow-hidden cursor-pointer hover:border-blue-500 bg-gray-100 dark:bg-gray-700 relative';
        stickerItem.innerHTML = `
            <img src="${sticker.dataUrl}" class="w-full h-full object-contain">
        `;
        
        // Add click event to add sticker to canvas
        stickerItem.addEventListener('click', () => {
            addStickerToCanvas(sticker.dataUrl);
        });
        
        stickerCollection.appendChild(stickerItem);
    });
}

// Add sticker to canvas
function addStickerToCanvas(stickerUrl) {
    if (!fabricCanvas) return;
    
    fabric.Image.fromURL(stickerUrl, (img) => {
        // Calculate a reasonable size for the sticker (max 1/3 of canvas)
        var maxWidth = fabricCanvas.width / 3;
        var maxHeight = fabricCanvas.height / 3;
        var scale = Math.min(
            maxWidth / img.width,
            maxHeight / img.height
        );
        
        img.set({
            scaleX: scale,
            scaleY: scale,
            originX: 'center',
            originY: 'center',
            left: fabricCanvas.width / 2,
            top: fabricCanvas.height / 2,
            cornerColor: 'blue',
            cornerSize: 8,
            transparentCorners: false,
            borderColor: 'blue'
        });
        
        // Add sticker to canvas
        fabricCanvas.add(img);
        fabricCanvas.setActiveObject(img);
        fabricCanvas.renderAll();
        
        // Update data URL
        currentPhotoDataUrl = fabricCanvas.toDataURL('image/png');
    });
}

// Save edited photo
saveEditedPhotoBtn.addEventListener('click', () => {
    if (fabricCanvas) {
        // Create a unique ID for the photo
        var photoId = `photo_${Date.now()}`;
        
        // Get the final composite image
        var finalImageUrl = fabricCanvas.toDataURL('image/png');
        
        // Make sure we have a memoryBook object
        if (typeof memoryBook === 'undefined') {
            window.memoryBook = {
                photos: [],
                postcards: []
            };
        }
        
        // Save to memory book
        memoryBook.photos.push({
            id: photoId,
            dataUrl: finalImageUrl,
            filename: currentPhotoFile ? currentPhotoFile.name : 'edited_photo.png'
        });

        console.log(memoryBook.photos)
        
        // Show success message
        var successMsg = document.createElement('div');
        successMsg.className = 'mt-4 p-3 bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded';
        successMsg.textContent = 'Photo saved to memory book!';
        photoPreviewContainer.parentNode.appendChild(successMsg);
        
        setTimeout(() => {
            successMsg.remove();
        }, 3000);
        
        // Placeholder for updateBookPreview if it doesn't exist
        if (typeof updateBookPreview === 'undefined') {
            window.updateBookPreview = function() {
                console.log('Book preview updated');
            };
        }
        
        // Update book preview
        updateBookPreview();
    }
});


// Helper function to get image size in bytes
function getImageSizeInBytes(dataUrl) {
    // Remove the data URL prefix to get just the base64 data
    const base64 = dataUrl.split(',')[1];
    
    // Calculate size: each Base64 digit represents 6 bits, so 4 digits = 3 bytes
    // But we need to account for padding characters '='
    const paddingSize = base64.endsWith('==') ? 2 : (base64.endsWith('=') ? 1 : 0);
    return Math.floor(((base64.length - paddingSize) * 3) / 4);
}

// Helper function to upload image to LightX API
async function uploadImageToLightX(dataUrl, apiKey) {
    try {
        // Determine content type based on the data URL prefix
        const contentType = dataUrl.startsWith('data:image/png') ? 'image/png' : 'image/jpeg';

        // Convert dataUrl to blob for accurate size calculation
        const response = await fetch(dataUrl);
        const imageBlob = await response.blob();
        const size = imageBlob.size;

        console.log(`Image size: ${size} bytes, Content type: ${contentType}`);

        // Step 1: Get upload URL from LightX
        console.log("Getting upload URL from LightX API");
        const uploadResponse = await fetch('https://api.lightxeditor.com/external/api/v2/uploadImageUrl', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey
            },
            body: JSON.stringify({
                uploadType: "imageUrl",
                size: size,
                contentType: contentType
            })
        });

        if (!uploadResponse.ok) {
            let errorText = await uploadResponse.text();
            console.error("Upload URL error response:", errorText);
            throw new Error(`Failed to get upload URL: ${uploadResponse.status} - ${errorText}`);
        }

        // Parse response
        const uploadData = await uploadResponse.json();
        console.log("Upload URL response:", uploadData);

        // Validate response data
        if (!uploadData.body || !uploadData.body.uploadImage || !uploadData.body.imageUrl) {
            console.error("Invalid response structure:", uploadData);
            throw new Error("Invalid response from upload URL API");
        }

        // Extract upload URL and final image URL
        const uploadUrl = uploadData.body.uploadImage;
        const finalImageUrl = uploadData.body.imageUrl;

        console.log("Upload URL:", uploadUrl);
        console.log("Final image URL will be:", finalImageUrl);

        // Step 2: Upload the actual image to the provided S3 URL
        console.log("Uploading image to S3...");
        const uploadImageResponse = await fetch(uploadUrl, {
            method: 'PUT',
            headers: {
                'Content-Type': contentType
            },
            body: imageBlob
        });

        console.log(`S3 upload response status: ${uploadImageResponse.status}`);

        if (!uploadImageResponse.ok) {
            let errorText = await uploadImageResponse.text();
            console.error("S3 upload error response:", errorText);
            throw new Error(`Failed to upload image: ${uploadImageResponse.status} - ${errorText}`);
        }

        console.log("Image uploaded successfully");

        // Return the final image URL that can be used in the cartoon API
        return finalImageUrl;
    } catch (error) {
        console.error('Error in uploadImageToLightX:', error);
        throw error;
    }
}


// Add the use cartoon image handler
useCartoonImage.addEventListener('click', () => {
    if (cartoonResultImg.src) {
        setupFabricCanvas(cartoonResultImg.src);
        cartoonResultContainer.classList.add('hidden');
    }
});



// Convert to Cartoon (with fallback)
convertToCartoonBtn.addEventListener('click', async () => {
    if (!fabricCanvas) return;
    
    // Show loading state
    var aiGenerating = document.createElement('div');
    aiGenerating.className = 'absolute inset-0 bg-white bg-opacity-80 dark:bg-gray-800 dark:bg-opacity-80 flex items-center justify-center';
    aiGenerating.innerHTML = `
        <div class="text-center">
            <div class="loading mb-2"></div>
            <p>Converting to cartoon style...</p>
        </div>
    `;
    photoPreviewContainer.style.position = 'relative';
    photoPreviewContainer.appendChild(aiGenerating);
    
    try {
        // Get the current image from the canvas
        const dataUrl = fabricCanvas.toDataURL('image/png');
        
        // Get upload URL from server
        const uploadResponse = await fetch('/api/get-upload-url', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                size: getImageSizeInBytes(dataUrl),
                contentType: dataUrl.startsWith('data:image/png') ? 'image/png' : 'image/jpeg'
            })
        });
        
        if (!uploadResponse.ok) {
            throw new Error('Failed to get upload URL');
        }
        
        const uploadData = await uploadResponse.json();
        const uploadUrl = uploadData.body.uploadImage;
        const finalImageUrl = uploadData.body.imageUrl;
        
        // Upload image to LightX
        const imageBlob = await fetch(dataUrl).then(r => r.blob());
        await fetch(uploadUrl, {
            method: 'PUT',
            headers: { 'Content-Type': 'image/png' },
            body: imageBlob
        });
        
        // Call the Image to Image API
        aiGenerating.querySelector('p').textContent = 'Applying cartoon effect...';
        
        const cartoonResponse = await fetch('/api/create-cartoon-image-to-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageUrl: finalImageUrl })
        });
        
        if (!cartoonResponse.ok) {
            throw new Error('Failed to create cartoon');
        }
        
        const cartoonData = await cartoonResponse.json();
        const orderId = cartoonData.body.orderId;
        
        // Poll for status
        aiGenerating.querySelector('p').textContent = 'Processing cartoon...';
        
        let retries = 0;
        const maxRetries = 10;
        
        let resultImageUrl = null;
        
        while (retries < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            const statusResponse = await fetch('/api/check-order-status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId })
            });
            
            if (!statusResponse.ok) {
                throw new Error('Failed to check status');
            }
            
            const statusData = await statusResponse.json();
            
            if (statusData.body.status === 'active') {
                resultImageUrl = statusData.body.output;
                break;
            } else if (statusData.body.status === 'failed') {
                throw new Error('Cartoon generation failed');
            }
            
            retries++;
        }
        
        if (!resultImageUrl) {
            throw new Error('Timed out');
        }
        
        // Display the result
        cartoonOriginal.src = dataUrl;
        cartoonResultImg.src = resultImageUrl;
        cartoonResultContainer.classList.remove('hidden');
        
        // Hide background removal if visible
        bgRemovalResultContainer.classList.add('hidden');
        
    } catch (error) {
        console.error('Cartoon conversion error:', error);
        alert(`Error converting to cartoon: ${error.message}`);
    } finally {
        photoPreviewContainer.removeChild(aiGenerating);
    }
});

var currentMaskIndex = 0;
var maskIds = [1, 2, 3];
var currentMaskObject = null;
var fabricCanvas = new fabric.Canvas('editCanvas');

// Add event listener to add design button
document.getElementById('addDesign').addEventListener('click', () => {
    if (!fabricCanvas) return;
    
    var maskDesign = maskIds[currentMaskIndex];
    
    // Remove existing mask if it exists
    if (currentMaskObject) {
        fabricCanvas.remove(currentMaskObject);
    }
    
    // Get background image dimensions (the photo being edited)
    const bgImage = fabricCanvas.backgroundImage;
    if (!bgImage) {
        alert("Please upload an image first");
        return;
    }
    
    // Calculate the actual displayed dimensions of the background image
    const bgWidth = bgImage.width * bgImage.scaleX;
    const bgHeight = bgImage.height * bgImage.scaleY;
    const bgLeft = bgImage.left;
    const bgTop = bgImage.top;
    
    // Add mask design to canvas at a specific position
    fabric.Image.fromURL(`images/mask${maskDesign}.png`, (img) => {
        // Make mask cover the entire image being edited
        const scaleX = bgWidth / img.width;
        const scaleY = bgHeight / img.height;
        
        img.set({
            scaleX: scaleX,
            scaleY: scaleY,
            originX: 'center',
            originY: 'center',
            left: bgLeft,         // Center the mask horizontally with the image
            top: bgTop,           // Center the mask vertically with the image
            cornerColor: 'blue',
            cornerSize: 8,
            transparentCorners: false,
            borderColor: 'blue',
            selectable: true,     // Allow user to adjust after auto-placement
            opacity: 0.85         // Slightly transparent to see the image underneath
        });
        
        // Add mask to canvas
        fabricCanvas.add(img);
        fabricCanvas.setActiveObject(img);
        currentMaskObject = img;
        fabricCanvas.renderAll();
        
        // Update data URL
        currentPhotoDataUrl = fabricCanvas.toDataURL('image/png');
        
        // Move to the next mask
        currentMaskIndex = (currentMaskIndex + 1) % maskIds.length;
    }, (error) => {
        console.error('Error loading mask image:', error);
        
        // Try alternative path if the first fails
        const alternativePath = `../images/mask${maskDesign}.png`;
        console.log(`Trying alternative path: ${alternativePath}`);
        
        fabric.Image.fromURL(alternativePath, (img) => {
            // Make mask cover the entire image being edited
            const scaleX = bgWidth / img.width;
            const scaleY = bgHeight / img.height;
            
            img.set({
                scaleX: scaleX,
                scaleY: scaleY,
                originX: 'center',
                originY: 'center',
                left: bgLeft,         // Center the mask horizontally with the image
                top: bgTop,           // Center the mask vertically with the image
                cornerColor: 'blue',
                cornerSize: 8,
                transparentCorners: false,
                borderColor: 'blue',
                selectable: true,     // Allow user to adjust after auto-placement
                opacity: 0.85         // Slightly transparent to see the image underneath
            });
            
            fabricCanvas.add(img);
            fabricCanvas.setActiveObject(img);
            currentMaskObject = img;
            fabricCanvas.renderAll();
            
            currentPhotoDataUrl = fabricCanvas.toDataURL('image/png');
            currentMaskIndex = (currentMaskIndex + 1) % maskIds.length;
        }, (secondError) => {
            console.error('Error loading mask image with alternative path:', secondError);
            
            createPlaceholderMask(bgWidth, bgHeight, bgLeft, bgTop, maskDesign);
        });
    });
});

function createPlaceholderMask(width, height, left, top, maskId) {
    const rect = new fabric.Rect({
        width: width,
        height: height,
        left: left,
        top: top,
        originX: 'center',
        originY: 'center',
        fill: 'rgba(200, 200, 200, 0.5)',
        stroke: 'blue',
        strokeWidth: 1,
        strokeDashArray: [5, 5],
        selectable: true
    });
    
    const text = new fabric.Text(`Mask ${maskId}`, {
        left: left,
        top: top,
        originX: 'center',
        originY: 'center',
        fill: 'rgba(0, 0, 255, 0.7)',
        fontSize: 24
    });
    
    const group = new fabric.Group([rect, text], {
        left: left,
        top: top,
        originX: 'center',
        originY: 'center',
        selectable: true
    });
    
    fabricCanvas.add(group);
    fabricCanvas.setActiveObject(group);
    currentMaskObject = group;
    fabricCanvas.renderAll();
    
    // Move to the next mask
    currentMaskIndex = (currentMaskIndex + 1) % maskIds.length;
    
    alert(`Could not load mask${maskId}.png. Using a placeholder instead.`);
}