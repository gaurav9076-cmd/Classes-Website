// Enhanced JavaScript for CP Acharya Classes Website

// API Configuration
const API_BASE_URL = window.location.origin + '/api';

// Utility functions
const showNotification = (message, type = 'success') => {
  const notification = document.createElement('div');
  notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
    type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
  }`;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 5000);
};

const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

const setAuthToken = (token) => {
  localStorage.setItem('authToken', token);
};

const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

const isAuthenticated = () => {
  return !!getAuthToken();
};

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers
    },
    ...options
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }
    
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Authentication functions
const registerUser = async (userData) => {
  try {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    
    if (response.success) {
      setAuthToken(response.data.token);
      showNotification('Registration successful! Welcome to CP Acharya Classes.');
      return response.data;
    }
  } catch (error) {
    showNotification(error.message, 'error');
    throw error;
  }
};

const loginUser = async (credentials) => {
  try {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    
    if (response.success) {
      setAuthToken(response.data.token);
      showNotification('Login successful! Welcome back.');
      return response.data;
    }
  } catch (error) {
    showNotification(error.message, 'error');
    throw error;
  }
};

const logoutUser = () => {
  removeAuthToken();
  showNotification('Logged out successfully.');
  updateAuthUI();
};

const getUserProfile = async () => {
  try {
    const response = await apiRequest('/auth/me');
    return response.data.user;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

// Contact form handling
const submitContactForm = async (formData) => {
  try {
    const response = await apiRequest('/contact', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
    
    if (response.success) {
      showNotification('Thank you for your message! We will get back to you soon.');
      return response.data;
    }
  } catch (error) {
    showNotification(error.message, 'error');
    throw error;
  }
};

// Image upload functions
const uploadImage = async (imageFile, imageData) => {
  try {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('title', imageData.title);
    formData.append('description', imageData.description);
    formData.append('category', imageData.category);
    formData.append('tags', JSON.stringify(imageData.tags));
    formData.append('dateTaken', imageData.dateTaken);

    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/images/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Error uploading image');
    }
    
    if (data.success) {
      showNotification('Image uploaded successfully!');
      return data.data;
    }
  } catch (error) {
    showNotification(error.message, 'error');
    throw error;
  }
};

const uploadMultipleImages = async (files, imagesData) => {
  try {
    const formData = new FormData();
    
    files.forEach((file, index) => {
      formData.append('images', file);
    });
    
    formData.append('images', JSON.stringify(imagesData));

    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/images/upload-multiple`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Error uploading images');
    }
    
    if (data.success) {
      showNotification(`${data.data.successfullyUploaded} images uploaded successfully!`);
      return data.data;
    }
  } catch (error) {
    showNotification(error.message, 'error');
    throw error;
  }
};

// Course functions
const getCourses = async (filters = {}) => {
  try {
    const queryParams = new URLSearchParams(filters);
    const response = await apiRequest(`/courses?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching courses:', error);
    return { courses: [], pagination: {} };
  }
};

const getFeaturedCourses = async (limit = 6) => {
  try {
    const response = await apiRequest(`/courses/featured?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching featured courses:', error);
    return [];
  }
};

// Image gallery functions
const getImages = async (filters = {}) => {
  try {
    const queryParams = new URLSearchParams(filters);
    const response = await apiRequest(`/images?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching images:', error);
    return { images: [], pagination: {} };
  }
};

// UI update functions
const updateAuthUI = () => {
  const authButtons = document.getElementById('auth-buttons');
  const userMenu = document.getElementById('user-menu');
  const userInfo = document.getElementById('user-info');
  
  if (isAuthenticated()) {
    // Show user menu
    if (authButtons) authButtons.style.display = 'none';
    if (userMenu) userMenu.style.display = 'block';
    
    // Update user info
    getUserProfile().then(user => {
      if (user && userInfo) {
        userInfo.innerHTML = `
          <span class="text-sm font-medium text-gray-700">${user.name}</span>
          <span class="text-xs text-gray-500">${user.role}</span>
        `;
      }
    });
  } else {
    // Show auth buttons
    if (authButtons) authButtons.style.display = 'block';
    if (userMenu) userMenu.style.display = 'none';
  }
};

// Initialize authentication UI
const initAuthUI = () => {
  updateAuthUI();
  
  // Add auth buttons to navigation if they don't exist
  const nav = document.querySelector('nav .max-w-7xl');
  if (nav && !document.getElementById('auth-buttons')) {
    const authButtons = document.createElement('div');
    authButtons.id = 'auth-buttons';
    authButtons.className = 'flex items-center space-x-4';
    authButtons.innerHTML = `
      <button id="login-btn" class="text-gray-700 hover:text-primary transition-colors">Login</button>
      <button id="register-btn" class="bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg transition-colors">Register</button>
    `;
    
    const userMenu = document.createElement('div');
    userMenu.id = 'user-menu';
    userMenu.className = 'flex items-center space-x-4';
    userMenu.style.display = 'none';
    userMenu.innerHTML = `
      <div id="user-info" class="text-right">
        <span class="text-sm font-medium text-gray-700">Loading...</span>
        <span class="text-xs text-gray-500">Student</span>
      </div>
      <button id="logout-btn" class="text-gray-700 hover:text-red-600 transition-colors">Logout</button>
    `;
    
    nav.appendChild(authButtons);
    nav.appendChild(userMenu);
    
    // Add event listeners
    document.getElementById('login-btn')?.addEventListener('click', showLoginModal);
    document.getElementById('register-btn')?.addEventListener('click', showRegisterModal);
    document.getElementById('logout-btn')?.addEventListener('click', logoutUser);
  }
};

// Modal functions
const showLoginModal = () => {
  const modal = document.createElement('div');
  modal.id = 'login-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  modal.innerHTML = `
    <div class="bg-white rounded-lg p-8 max-w-md w-full mx-4">
      <h2 class="text-2xl font-bold mb-6 text-center">Login</h2>
      <form id="login-form" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input type="email" name="email" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <input type="password" name="password" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
        </div>
        <button type="submit" class="w-full bg-primary hover:bg-secondary text-white font-semibold py-3 px-6 rounded-lg transition-colors">
          Login
        </button>
      </form>
      <button class="absolute top-4 right-4 text-gray-500 hover:text-gray-700" onclick="this.closest('#login-modal').remove()">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Handle form submission
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
      await loginUser({
        email: formData.get('email'),
        password: formData.get('password')
      });
      
      modal.remove();
      updateAuthUI();
    } catch (error) {
      console.error('Login failed:', error);
    }
  });
};

const showRegisterModal = () => {
  const modal = document.createElement('div');
  modal.id = 'register-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  modal.innerHTML = `
    <div class="bg-white rounded-lg p-8 max-w-md w-full mx-4">
      <h2 class="text-2xl font-bold mb-6 text-center">Register</h2>
      <form id="register-form" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Name</label>
          <input type="text" name="name" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input type="email" name="email" required class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
          <input type="password" name="password" required minlength="6" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Role</label>
          <select name="role" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent">
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
        </div>
        <button type="submit" class="w-full bg-primary hover:bg-secondary text-white font-semibold py-3 px-6 rounded-lg transition-colors">
          Register
        </button>
      </form>
      <button class="absolute top-4 right-4 text-gray-500 hover:text-gray-700" onclick="this.closest('#register-modal').remove()">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
            </button>
        </div>
    `;
    
  document.body.appendChild(modal);
  
  // Handle form submission
  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
      await registerUser({
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
        role: formData.get('role')
      });
      
      modal.remove();
      updateAuthUI();
    } catch (error) {
      console.error('Registration failed:', error);
    }
  });
};

// Enhanced contact form handling
const initContactForm = () => {
  const contactForm = document.querySelector('#contact form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(contactForm);
      const contactData = {
        name: formData.get('name'),
        email: formData.get('email'),
        subject: 'Website Contact Form',
        message: formData.get('message'),
        phone: formData.get('phone') || ''
      };
      
      try {
        await submitContactForm(contactData);
        contactForm.reset();
      } catch (error) {
        console.error('Contact form submission failed:', error);
      }
    });
  }
};

// ===== IMAGE MANAGEMENT FUNCTIONALITY =====

// Global variables for images
let currentImagesPage = 1;
let hasMoreImages = true;
let currentImageFilter = 'all';

// Initialize image functionality
function initializeImageFunctionality() {
    loadImages();
    initImageUpload();
    setupImageFilters();
}

// Load images from API
async function loadImages(page = 1, append = false, filter = 'all') {
    try {
        let url = `${API_BASE_URL}/images?page=${page}&limit=12`;
        if (filter !== 'all') {
            url += `&category=${filter}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.success) {
            const images = data.data.items;
            hasMoreImages = data.data.pagination.currentPage < data.data.pagination.totalPages;
            
            if (append) {
                displayImages(images, true);
            } else {
                displayImages(images, false);
            }
            
            currentImagesPage = page;
            currentImageFilter = filter;
            updateLoadMoreImagesButton();
        }
    } catch (error) {
        console.error('Error loading images:', error);
        showNotification('Error loading images. Please try again.', 'error');
    }
}

// Display images in the gallery
function displayImages(images, append = false) {
    const container = document.getElementById('image-gallery');
    if (!container) return;
    
    if (!append) {
        container.innerHTML = '';
    }
    
    if (images.length === 0 && !append) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-images text-4xl text-gray-300 mb-4"></i>
                <p class="text-gray-500 text-lg">No images found. Be the first to upload!</p>
            </div>
        `;
        return;
    }
    
    images.forEach(image => {
        const imageCard = createImageCard(image);
        container.appendChild(imageCard);
    });
}

// Create an image card element
function createImageCard(image) {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow';
    
    const formattedDate = new Date(image.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    card.innerHTML = `
        <div class="relative group">
            <img src="${image.cloudinaryUrl}" 
                 alt="${image.title || 'Image'}" 
                 class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                 loading="lazy">
            <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                <button onclick="openImageModal('${image.cloudinaryUrl}', '${image.title || 'Image'}', '${image.description || ''}')" 
                        class="opacity-0 group-hover:opacity-100 bg-white text-gray-800 px-4 py-2 rounded-lg font-semibold transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
                    <i class="fas fa-expand mr-2"></i>View
                </button>
            </div>
        </div>
        <div class="p-4">
            <h3 class="font-semibold text-gray-900 mb-2">${image.title || 'Untitled'}</h3>
            <p class="text-sm text-gray-600 mb-3 line-clamp-2">${image.description || 'No description available'}</p>
            <div class="flex items-center justify-between text-sm text-gray-500">
                <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">${image.category || 'General'}</span>
                <span>${formattedDate}</span>
            </div>
        </div>
    `;
    
    return card;
}

// Open image modal for full view
function openImageModal(imageUrl, title, description) {
    // Remove existing modal
    const existingModal = document.querySelector('.image-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.className = 'image-modal fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4';
    
    modal.innerHTML = `
        <div class="bg-white rounded-xl max-w-4xl max-h-full overflow-auto">
            <div class="p-4 border-b border-gray-200 flex items-center justify-between">
                <h3 class="text-lg font-semibold text-gray-900">${title}</h3>
                <button onclick="this.closest('.image-modal').remove()" class="text-gray-400 hover:text-gray-600">
                    <i class="fas fa-times text-xl"></i>
                </button>
            </div>
            <div class="p-4">
                <img src="${imageUrl}" alt="${title}" class="w-full h-auto max-h-96 object-contain rounded-lg">
                ${description ? `<p class="mt-4 text-gray-700">${description}</p>` : ''}
            </div>
        </div>
    `;
    
    // Close modal on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    document.body.appendChild(modal);
}

// Setup image filters
function setupImageFilters() {
    const filterButtons = document.querySelectorAll('[data-image-filter]');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.dataset.imageFilter;
            
            // Update active filter button
            filterButtons.forEach(btn => btn.classList.remove('bg-primary', 'text-white'));
            filterButtons.forEach(btn => btn.classList.add('bg-gray-200', 'text-gray-700'));
            this.classList.remove('bg-gray-200', 'text-gray-700');
            this.classList.add('bg-primary', 'text-white');
            
            // Load images with filter
            loadImages(1, false, filter);
        });
    });
}

// Update load more images button state
function updateLoadMoreImagesButton() {
    const button = document.getElementById('load-more-images');
    if (button) {
        button.style.display = hasMoreImages ? 'inline-block' : 'none';
        button.textContent = hasMoreImages ? 'Load More Images' : 'No More Images';
    }
}

// Load more images
function loadMoreImages() {
    if (hasMoreImages) {
        loadImages(currentImagesPage + 1, true, currentImageFilter);
    }
}

// Enhanced image upload handling
function initImageUpload() {
    const imageUploadForm = document.getElementById('image-upload-form');
    const imageInput = document.getElementById('image-input');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const imagePreview = document.getElementById('image-preview');
    
    if (!imageUploadForm || !imageInput) return;
    
    // Setup browse button
    const browseBtn = document.getElementById('browse-btn');
    if (browseBtn) {
        browseBtn.addEventListener('click', () => {
            imageInput.click();
        });
    }
    
    // Handle file selection
    imageInput.addEventListener('change', function() {
        const files = Array.from(this.files);
        
        if (files.length === 0) {
            imagePreviewContainer.classList.add('hidden');
            return;
        }
        
        imagePreviewContainer.classList.remove('hidden');
        imagePreview.innerHTML = '';
        
        files.forEach((file, index) => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const previewDiv = document.createElement('div');
                    previewDiv.className = 'relative';
                    previewDiv.innerHTML = `
                        <img src="${e.target.result}" alt="Preview ${index + 1}" class="w-full h-24 object-cover rounded-lg">
                        <div class="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs cursor-pointer" onclick="removeImagePreview(${index})">
                            ×
                        </div>
                    `;
                    imagePreview.appendChild(previewDiv);
                };
                reader.readAsDataURL(file);
            }
        });
    });
    
    // Handle form submission
    imageUploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!isAuthenticated()) {
            showNotification('Please login to upload images', 'error');
            return;
        }
        
        const files = Array.from(imageInput.files);
        if (files.length === 0) {
            showNotification('Please select at least one image', 'error');
            return;
        }
        
        const submitBtn = document.getElementById('upload-btn');
        const originalText = submitBtn.innerHTML;
        
        // Disable submit button
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Uploading...';
        
        try {
            const formData = new FormData(imageUploadForm);
            
            // Get image metadata
            const imageData = {
                title: formData.get('title') || 'Untitled',
                description: formData.get('description') || '',
                category: formData.get('category') || 'general',
                date: formData.get('date') || new Date().toISOString().split('T')[0],
                tags: formData.get('tags') || ''
            };
            
            if (files.length === 1) {
                await uploadImage(files[0], imageData);
            } else {
                await uploadMultipleImages(files, imageData);
            }
            
            // Reset form and preview
            imageUploadForm.reset();
            imagePreviewContainer.classList.add('hidden');
            imagePreview.innerHTML = '';
            
            // Reload images to show new uploads
            setTimeout(() => {
                loadImages(1, false, currentImageFilter);
            }, 1000);
            
        } catch (error) {
            console.error('Image upload failed:', error);
            showNotification(error.message || 'Image upload failed', 'error');
        } finally {
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });
}

// Remove image preview
function removeImagePreview(index) {
    const imageInput = document.getElementById('image-input');
    const files = Array.from(imageInput.files);
    const newFiles = files.filter((_, i) => i !== index);
    
    // Create new FileList-like object
    const dt = new DataTransfer();
    newFiles.forEach(file => dt.items.add(file));
    imageInput.files = dt.files;
    
    // Update preview
    const imagePreview = document.getElementById('image-preview');
    const previewDivs = imagePreview.querySelectorAll('div');
    if (previewDivs[index]) {
        previewDivs[index].remove();
    }
    
    // Hide preview container if no images
    if (newFiles.length === 0) {
        document.getElementById('image-preview-container').classList.add('hidden');
    }
}

// ===== REVIEWS AND FEEDBACK FUNCTIONALITY =====

// Global variables for reviews
let currentReviewsPage = 1;
let hasMoreReviews = true;

// Initialize reviews and feedback functionality
function initializeReviewsAndFeedback() {
    loadReviews();
    setupFeedbackForm();
    setupRatingSystem();
}

// Load reviews from API
async function loadReviews(page = 1, append = false) {
    try {
        const response = await fetch(`${API_BASE_URL}/feedback?type=review&page=${page}&limit=6`);
        const data = await response.json();
        
        if (data.success) {
            const reviews = data.data.items;
            hasMoreReviews = data.data.pagination.currentPage < data.data.pagination.totalPages;
            
            if (append) {
                displayReviews(reviews, true);
            } else {
                displayReviews(reviews, false);
            }
            
            currentReviewsPage = page;
            updateLoadMoreButton();
        }
    } catch (error) {
        console.error('Error loading reviews:', error);
        showNotification('Error loading reviews. Please try again.', 'error');
    }
}

// Display reviews in the container
function displayReviews(reviews, append = false) {
    const container = document.getElementById('reviews-container');
    
    if (!append) {
        container.innerHTML = '';
    }
    
    if (reviews.length === 0 && !append) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-comments text-4xl text-gray-300 mb-4"></i>
                <p class="text-gray-500 text-lg">No reviews yet. Be the first to share your experience!</p>
            </div>
        `;
        return;
    }
    
    reviews.forEach(review => {
        const reviewCard = createReviewCard(review);
        container.appendChild(reviewCard);
    });
}

// Create a review card element
function createReviewCard(review) {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow';
    
    const ratingStars = generateRatingStars(review.rating);
    const formattedDate = new Date(review.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    card.innerHTML = `
        <div class="flex items-start justify-between mb-4">
            <div class="flex items-center space-x-3">
                <div class="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold text-lg">
                    ${review.name.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h4 class="font-semibold text-gray-900">${review.name}</h4>
                    <p class="text-sm text-gray-500">${formattedDate}</p>
                </div>
            </div>
            <div class="flex items-center space-x-1">
                ${ratingStars}
            </div>
        </div>
        <p class="text-gray-700 leading-relaxed">${review.message}</p>
    `;
    
    return card;
}

// Generate rating stars HTML
function generateRatingStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += '<span class="text-yellow-400">★</span>';
        } else {
            stars += '<span class="text-gray-300">★</span>';
        }
    }
    return stars;
}

// Update load more button state
function updateLoadMoreButton() {
    const button = document.getElementById('load-more-reviews');
    if (button) {
        button.style.display = hasMoreReviews ? 'inline-block' : 'none';
        button.textContent = hasMoreReviews ? 'Load More Reviews' : 'No More Reviews';
    }
}

// Load more reviews
function loadMoreReviews() {
    if (hasMoreReviews) {
        loadReviews(currentReviewsPage + 1, true);
    }
}

// Setup feedback form
function setupFeedbackForm() {
    const form = document.getElementById('feedback-form');
    const typeSelect = document.getElementById('feedback-type');
    const ratingContainer = document.getElementById('rating-container');
    
    if (typeSelect) {
        typeSelect.addEventListener('change', function() {
            if (this.value === 'review') {
                ratingContainer.classList.remove('hidden');
                document.getElementById('feedback-rating').required = true;
            } else {
                ratingContainer.classList.add('hidden');
                document.getElementById('feedback-rating').required = false;
                document.getElementById('feedback-rating').value = '';
                resetRatingStars();
            }
        });
    }
    
    if (form) {
        form.addEventListener('submit', handleFeedbackSubmission);
    }
}

// Setup rating system
function setupRatingSystem() {
    const stars = document.querySelectorAll('.rating-star');
    const ratingInput = document.getElementById('feedback-rating');
    
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.dataset.rating);
            ratingInput.value = rating;
            updateRatingStars(rating);
        });
        
        star.addEventListener('mouseenter', function() {
            const rating = parseInt(this.dataset.rating);
            highlightStars(rating);
        });
        
        star.addEventListener('mouseleave', function() {
            const currentRating = parseInt(ratingInput.value) || 0;
            updateRatingStars(currentRating);
        });
    });
}

// Update rating stars display
function updateRatingStars(rating) {
    const stars = document.querySelectorAll('.rating-star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.remove('text-gray-300');
            star.classList.add('text-yellow-400');
        } else {
            star.classList.remove('text-yellow-400');
            star.classList.add('text-gray-300');
        }
    });
}

// Highlight stars on hover
function highlightStars(rating) {
    const stars = document.querySelectorAll('.rating-star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.remove('text-gray-300');
            star.classList.add('text-yellow-400');
        } else {
            star.classList.remove('text-yellow-400');
            star.classList.add('text-gray-300');
        }
    });
}

// Reset rating stars
function resetRatingStars() {
    const stars = document.querySelectorAll('.rating-star');
    stars.forEach(star => {
        star.classList.remove('text-yellow-400');
        star.classList.add('text-gray-300');
    });
}

// Handle feedback form submission
async function handleFeedbackSubmission(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = document.getElementById('submit-feedback-btn');
    const originalText = submitBtn.innerHTML;
    
    // Disable submit button
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Submitting...';
    
    try {
        const formData = new FormData(form);
        const feedbackData = {
            type: formData.get('type'),
            name: formData.get('name'),
            email: formData.get('email'),
            message: formData.get('message')
        };
        
        if (feedbackData.type === 'review') {
            const rating = formData.get('rating');
            if (!rating) {
                showNotification('Please select a rating for your review.', 'error');
                return;
            }
            feedbackData.rating = parseInt(rating);
        }
        
        const response = await fetch(`${API_BASE_URL}/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(feedbackData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showFeedbackSuccess();
            form.reset();
            resetRatingStars();
            ratingContainer.classList.add('hidden');
            
            // Reload reviews if this was a review submission
            if (feedbackData.type === 'review') {
                setTimeout(() => {
                    loadReviews(1, false);
                }, 1000);
            }
        } else {
            showNotification(data.message || 'Error submitting feedback. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Error submitting feedback:', error);
        showNotification('Error submitting feedback. Please try again.', 'error');
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// Show feedback success message
function showFeedbackSuccess() {
    const successDiv = document.getElementById('feedback-success');
    if (successDiv) {
        successDiv.classList.remove('hidden');
        setTimeout(() => {
            successDiv.classList.add('hidden');
        }, 5000);
    }
}

// ===== ENHANCED NOTIFICATION SYSTEM =====

// Show notification with better styling
function showNotification(message, type = 'info', duration = 5000) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification fixed top-4 right-4 z-50 max-w-sm w-full bg-white rounded-lg shadow-lg border-l-4 p-4 transform transition-all duration-300 translate-x-full`;
    
    // Set border color based on type
    const borderColors = {
        success: 'border-green-500',
        error: 'border-red-500',
        warning: 'border-yellow-500',
        info: 'border-blue-500'
    };
    
    const iconColors = {
        success: 'text-green-500',
        error: 'text-red-500',
        warning: 'text-yellow-500',
        info: 'text-blue-500'
    };
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    notification.className = notification.className.replace('border-l-4', borderColors[type] || borderColors.info);
    
    notification.innerHTML = `
        <div class="flex items-start">
            <div class="flex-shrink-0">
                <i class="fas ${icons[type]} ${iconColors[type]} text-xl"></i>
            </div>
            <div class="ml-3 w-0 flex-1">
                <p class="text-sm font-medium text-gray-900">${message}</p>
            </div>
            <div class="ml-4 flex-shrink-0 flex">
                <button class="bg-white rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                    <span class="sr-only">Close</span>
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    `;
    
    // Add close functionality
    const closeBtn = notification.querySelector('button');
    closeBtn.addEventListener('click', () => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 300);
    });
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Auto-remove after duration
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.add('translate-x-full');
            setTimeout(() => notification.remove(), 300);
        }
    }, duration);
}

// ===== ENHANCED FORM HANDLING =====

// Enhanced contact form submission
async function handleContactFormSubmission(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    // Disable submit button
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Sending...';
    
    try {
        const formData = new FormData(form);
        const contactData = {
            name: formData.get('name'),
            email: formData.get('email'),
            subject: formData.get('subject'),
            message: formData.get('message')
        };
        
        const response = await fetch(`${API_BASE_URL}/contact`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(contactData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Thank you for your message! We will get back to you soon.', 'success');
            form.reset();
        } else {
            showNotification(data.message || 'Error sending message. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Error sending contact form:', error);
        showNotification('Error sending message. Please try again.', 'error');
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// ===== INITIALIZATION =====

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize existing functionality
    initializeMobileMenu();
    initializeSmoothScrolling();
    initializeContactForm();
    
    // Initialize new reviews and feedback functionality
    initializeReviewsAndFeedback();
    initializeImageFunctionality(); // Initialize image functionality
    
    // Setup load more reviews button
    const loadMoreBtn = document.getElementById('load-more-reviews');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreReviews);
    }

    // Setup load more images button
    const loadMoreImagesBtn = document.getElementById('load-more-images');
    if (loadMoreImagesBtn) {
        loadMoreImagesBtn.addEventListener('click', loadMoreImages);
    }
    
    console.log('✅ CP Acharya Classes website fully initialized with reviews and feedback functionality!');
});

// ===== UTILITY FUNCTIONS =====

// Initialize mobile menu
function initializeMobileMenu() {
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
}

// Initialize smooth scrolling
function initializeSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
            // Close mobile menu if open
            const mobileMenu = document.getElementById('mobile-menu');
            if (mobileMenu) {
                mobileMenu.classList.add('hidden');
            }
        });
    });
}

// Initialize contact form
function initializeContactForm() {
    const contactForm = document.querySelector('#contact form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactFormSubmission);
    }
} 