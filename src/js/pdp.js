import { products, categories, priceRanges } from './data.js';

// Global variables
let currentProducts = [...products];
let filteredProducts = [...products];
let currentPage = 1;
const productsPerPage = 8;
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// DOM elements
const productsGrid = document.getElementById('products-grid');
const featuredProductsGrid = document.getElementById('featured-products');
const categoryFilter = document.getElementById('category-filter');
const priceFilter = document.getElementById('price-filter');
const popularityFilter = document.getElementById('popularity-filter');
const sortFilter = document.getElementById('sort-filter');
const clearFiltersBtn = document.getElementById('clear-filters');
const applyFiltersBtn = document.getElementById('apply-filters');
const productsCount = document.getElementById('products-count');
const showingCount = document.getElementById('showing-count');
const totalCount = document.getElementById('total-count');
const pagination = document.getElementById('pagination');
const cartCount = document.getElementById('cart-count');

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
    setupEventListeners();
    updateCartCount();
});

// Export functions for main.js
export { initializePage, displayFeaturedProducts, updateCartCount };

function initializePage() {
    if (productsGrid) {
        // Apply URL params if present
        const params = new URLSearchParams(window.location.search);
        const categoryParam = params.get('category');
        const quickParam = params.get('quick');

        if (categoryParam) {
            filteredProducts = products.filter(p => p.category === categoryParam);
            if (categoryFilter) categoryFilter.value = categoryParam;
        }

        displayProducts(filteredProducts);
        updateProductCounts();
        setupPagination();

        if (quickParam) {
            const product = products.find(p => String(p.id) === String(quickParam));
            if (product) {
                showQuickView(product);
            }
        }
    }
    
    if (featuredProductsGrid) {
        displayFeaturedProducts();
    }
}

function setupEventListeners() {
    // Filter event listeners
    if (categoryFilter) categoryFilter.addEventListener('change', applyFilters);
    if (priceFilter) priceFilter.addEventListener('change', applyFilters);
    if (popularityFilter) popularityFilter.addEventListener('change', applyFilters);
    if (sortFilter) sortFilter.addEventListener('change', applySorting);
    
    // Button event listeners
    if (clearFiltersBtn) clearFiltersBtn.addEventListener('click', clearFilters);
    if (applyFiltersBtn) applyFiltersBtn.addEventListener('click', applyFilters);
}

// Display products with pagination
function displayProducts(productsToShow) {
    if (!productsGrid) return;
    
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    const productsToDisplay = productsToShow.slice(startIndex, endIndex);
    
    productsGrid.innerHTML = '';
    
    if (productsToDisplay.length === 0) {
        productsGrid.innerHTML = `
            <div class="no-products">
                <h3>No cupcakes found</h3>
                <p>Try adjusting your filters or search criteria</p>
                <button class="btn btn-primary" onclick="clearFilters()">Clear Filters</button>
            </div>
        `;
        return;
    }
    
    productsToDisplay.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
    
    updateProductCounts();
    setupPagination();
}

// Display featured products on homepage
function displayFeaturedProducts() {
    if (!featuredProductsGrid) return;
    
    const featuredProducts = products
        .filter(product => product.popularity >= 4)
        .slice(0, 6);
    
    featuredProductsGrid.innerHTML = '';
    
    featuredProducts.forEach(product => {
        const productCard = createProductCard(product);
        featuredProductsGrid.appendChild(productCard);
    });
}

// Create enhanced product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    card.innerHTML = `
        <div class="product-image">
            ${product.image ? `<img loading="lazy" src="${product.image}" alt="${product.name}" onerror="this.style.display='none'; this.parentElement.insertAdjacentHTML('beforeend', '<div class=\'img-fallback\'>🧁</div>');">` : '🧁'}
            <div class="product-overlay">
                <button class="quick-view-btn" data-product-id="${product.id}">Quick View</button>
            </div>
        </div>
        <div class="product-info">
            <h3 class="product-title">${product.name}</h3>
            <div class="product-meta">
                <span class="product-category">${product.category}</span>
                <span class="product-rating">${'⭐'.repeat(product.popularity)}</span>
            </div>
            <p class="product-description">${product.description}</p>
            <div class="product-allergens">
                <span class="allergen-label">Allergens:</span>
                <span class="allergen-list">${product.allergens.join(', ')}</span>
            </div>
            <div class="product-price">$${product.price.toFixed(2)}</div>
            <div class="product-actions">
                <button class="btn btn-primary add-to-cart" data-product-id="${product.id}">
                    Add to Cart
                </button>
                <button class="btn btn-secondary view-details" data-product-id="${product.id}">
                    View Details
                </button>
            </div>
        </div>
    `;
    
    // Add event listeners
    const addToCartBtn = card.querySelector('.add-to-cart');
    addToCartBtn.addEventListener('click', () => addToCart(product));
    
    const viewDetailsBtn = card.querySelector('.view-details');
    viewDetailsBtn.addEventListener('click', () => viewProductDetails(product));
    
    const quickViewBtn = card.querySelector('.quick-view-btn');
    quickViewBtn.addEventListener('click', () => showQuickView(product));
    
    return card;
}

// Add product to cart
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart count
    updateCartCount();
    
    // Show success modal
    showCartSuccessModal(product);
}

// Show cart success modal
function showCartSuccessModal(product) {
    const modal = document.getElementById('cart-success-modal');
    const message = document.getElementById('cart-success-message');
    
    message.textContent = `${product.name} has been added to your cart!`;
    modal.style.display = 'block';
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        modal.style.display = 'none';
    }, 3000);
}

// Close cart modal
function closeCartModal() {
    document.getElementById('cart-success-modal').style.display = 'none';
}

// Go to cart
function goToCart() {
    window.location.href = 'checkout.html';
}

// View product details
function viewProductDetails(product) {
    // In a real app, this would navigate to a detailed product page
    showQuickView(product);
}

// Show quick view modal
function showQuickView(product) {
    const modal = document.getElementById('quick-view-modal');
    const modalBody = document.getElementById('modal-body');

    // If modal not present (e.g., on Home page), redirect to PDP with quick view param
    if (!modal || !modalBody) {
        window.location.href = `pdp.html?quick=${product.id}`;
        return;
    }
    
    modalBody.innerHTML = `
        <div class="quick-view-content">
            <div class="quick-view-image">
                ${product.image ? `<img loading=\"lazy\" src=\"${product.image}\" alt=\"${product.name}\" onerror=\"this.style.display='none'; this.parentElement.insertAdjacentHTML('beforeend', '<div class=\\'img-fallback\\'>🧁</div>');\">` : '🧁'}
            </div>
            <div class="quick-view-details">
                <h3>${product.name}</h3>
                <div class="quick-view-meta">
                    <span class="category">${product.category}</span>
                    <span class="rating">${'⭐'.repeat(product.popularity)}</span>
                </div>
                <p class="description">${product.description}</p>
                <div class="ingredients">
                    <h4>Ingredients:</h4>
                    <p>${product.ingredients.join(', ')}</p>
                </div>
                <div class="allergens">
                    <h4>Allergens:</h4>
                    <p>${product.allergens.join(', ')}</p>
                </div>
                <div class="price">$${product.price.toFixed(2)}</div>
                <button class="btn btn-primary" onclick="addToCartFromQuickView(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Add to cart from quick view
function addToCartFromQuickView(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        addToCart(product);
        document.getElementById('quick-view-modal').style.display = 'none';
    }
}

// Apply filters
function applyFilters() {
    filteredProducts = [...products];
    
    // Category filter
    const selectedCategory = categoryFilter?.value;
    if (selectedCategory) {
        filteredProducts = filteredProducts.filter(product => 
            product.category === selectedCategory
        );
    }
    
    // Price filter
    const selectedPriceRange = priceFilter?.value;
    if (selectedPriceRange) {
        const priceRange = priceRanges.find(pr => pr.id === selectedPriceRange);
        if (priceRange) {
            filteredProducts = filteredProducts.filter(product => 
                product.price >= priceRange.min && product.price <= priceRange.max
            );
        }
    }
    
    // Popularity filter
    const selectedPopularity = popularityFilter?.value;
    if (selectedPopularity) {
        filteredProducts = filteredProducts.filter(product => 
            product.popularity >= parseInt(selectedPopularity)
        );
    }
    
    // Reset to first page
    currentPage = 1;
    
    // Display filtered results
    displayProducts(filteredProducts);
}

// Apply sorting
function applySorting() {
    const sortBy = sortFilter?.value;
    
    switch (sortBy) {
        case 'name':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'popularity':
            filteredProducts.sort((a, b) => b.popularity - a.popularity);
            break;
        case 'newest':
            filteredProducts.sort((a, b) => b.id - a.id);
            break;
    }
    
    currentPage = 1;
    displayProducts(filteredProducts);
}

// Clear all filters
function clearFilters() {
    if (categoryFilter) categoryFilter.value = '';
    if (priceFilter) priceFilter.value = '';
    if (popularityFilter) popularityFilter.value = '';
    if (sortFilter) sortFilter.value = 'name';
    
    filteredProducts = [...products];
    currentPage = 1;
    displayProducts(filteredProducts);
}

// Setup pagination
function setupPagination() {
    if (!pagination) return;
    
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    if (currentPage > 1) {
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(${currentPage - 1})">Previous</button>`;
    }
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
            paginationHTML += `<span class="pagination-current">${i}</span>`;
        } else if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            paginationHTML += `<button class="pagination-btn" onclick="goToPage(${i})">${i}</button>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
    }
    
    // Next button
    if (currentPage < totalPages) {
        paginationHTML += `<button class="pagination-btn" onclick="goToPage(${currentPage + 1})">Next</button>`;
    }
    
    pagination.innerHTML = paginationHTML;
}

// Go to specific page
function goToPage(page) {
    currentPage = page;
    displayProducts(filteredProducts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Update product counts
function updateProductCounts() {
    if (!productsCount) return;
    
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = Math.min(startIndex + productsPerPage, filteredProducts.length);
    
    showingCount.textContent = `${startIndex + 1}-${endIndex}`;
    totalCount.textContent = filteredProducts.length;
}

// Update cart count
function updateCartCount() {
    if (!cartCount) return;
    
    const cartCountTotal = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = cartCountTotal;
}

// Close quick view modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('quick-view-modal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

// Close quick view modal with X button
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('close-modal')) {
        event.target.closest('.modal').style.display = 'none';
    }
});
