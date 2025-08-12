import { baseOptions, frostingOptions, toppingOptions } from './data.js';

// Global variables
let currentCupcake = {
    base: null,
    frosting: null,
    toppings: [],
    specialInstructions: '',
    quantity: 1,
    totalPrice: 0
};

let recentlyCreated = JSON.parse(localStorage.getItem('recentlyCreated')) || [];

// DOM elements
const cupcakePreview = document.getElementById('cupcake-preview');
const previewBase = document.getElementById('preview-base');
const previewFrosting = document.getElementById('preview-frosting');
const previewToppings = document.getElementById('preview-toppings');
const cupcakeName = document.getElementById('cupcake-name');
const cupcakeDescription = document.getElementById('cupcake-description');
const basePrice = document.getElementById('base-price');
const frostingPrice = document.getElementById('frosting-price');
const toppingsPrice = document.getElementById('toppings-price');
const toppingsPriceRow = document.getElementById('toppings-price-row');
const totalPrice = document.getElementById('total-price');
const addToCartBtn = document.getElementById('add-to-cart');
const resetBuilderBtn = document.getElementById('reset-builder');
const specialInstructions = document.getElementById('special-instructions');
const quantityDisplay = document.getElementById('quantity-display');
const decreaseQuantityBtn = document.getElementById('decrease-quantity');
const increaseQuantityBtn = document.getElementById('increase-quantity');
const recentCupcakesGrid = document.getElementById('recent-cupcakes');
const cartCount = document.getElementById('cart-count');

// Initialize the page (called from main.js)

// Export functions for main.js
export { initializeBuilder, updateCartCount };

function initializeBuilder() {
    populateOptions();
    setupEventListeners();
    loadRecentlyCreated();
    updatePreview();
    updateCartCount();
}

// Populate option buttons for base, frosting, and toppings
function populateOptions() {
    // Base flavor options
    const baseOptionsContainer = document.getElementById('base-options');
    if (baseOptionsContainer) {
        baseOptionsContainer.innerHTML = '';
        baseOptions.forEach(option => {
            const button = createOptionButton(option, 'base');
            baseOptionsContainer.appendChild(button);
        });
    }

    // Frosting options
    const frostingOptionsContainer = document.getElementById('frosting-options');
    if (frostingOptionsContainer) {
        frostingOptionsContainer.innerHTML = '';
        frostingOptions.forEach(option => {
            const button = createOptionButton(option, 'frosting');
            frostingOptionsContainer.appendChild(button);
        });
    }

    // Topping options
    const toppingOptionsContainer = document.getElementById('topping-options');
    if (toppingOptionsContainer) {
        toppingOptionsContainer.innerHTML = '';
        toppingOptions.forEach(option => {
            const button = createOptionButton(option, 'topping');
            toppingOptionsContainer.appendChild(button);
        });
    }
}

function setupEventListeners() {
    // Special instructions
    if (specialInstructions) {
        specialInstructions.addEventListener('input', function() {
            currentCupcake.specialInstructions = this.value;
        });
    }

    // Quantity controls
    if (decreaseQuantityBtn) {
        decreaseQuantityBtn.addEventListener('click', decreaseQuantity);
    }
    if (increaseQuantityBtn) {
        increaseQuantityBtn.addEventListener('click', increaseQuantity);
    }

    // Action buttons
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', addCustomCupcakeToCart);
    }
    if (resetBuilderBtn) {
        resetBuilderBtn.addEventListener('click', resetBuilder);
    }
}

function createOptionButton(option, type) {
    const button = document.createElement('button');
    button.className = 'option-btn';
    button.dataset.id = option.id;
    button.dataset.type = type;
    button.dataset.price = option.price;
    
    button.innerHTML = `
        <div class="option-content">
            <span class="option-emoji">${option.emoji}</span>
            <span class="option-name">${option.name}</span>
            <span class="option-price">$${option.price.toFixed(2)}</span>
        </div>
        <div class="option-description">${option.description}</div>
    `;
    
    button.addEventListener('click', () => selectOption(option, type));
    
    return button;
}

function selectOption(option, type) {
    switch (type) {
        case 'base':
            selectBase(option);
            break;
        case 'frosting':
            selectFrosting(option);
            break;
        case 'topping':
            selectTopping(option);
            break;
    }
}

function selectBase(option) {
    // Remove active class from all base buttons
    document.querySelectorAll('#base-options .option-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Add active class to selected button
    const selectedBtn = document.querySelector(`#base-options .option-btn[data-id="${option.id}"]`);
    if (selectedBtn) {
        selectedBtn.classList.add('active');
    }
    
    // Update cupcake configuration
    currentCupcake.base = option;
    
    updatePreview();
    calculateTotal();
    updateAddToCartButton();
}

function selectFrosting(option) {
    // Remove active class from all frosting buttons
    document.querySelectorAll('#frosting-options .option-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Add active class to selected button
    const selectedBtn = document.querySelector(`#frosting-options .option-btn[data-id="${option.id}"]`);
    if (selectedBtn) {
        selectedBtn.classList.add('active');
    }
    
    // Update cupcake configuration
    currentCupcake.frosting = option;
    
    updatePreview();
    calculateTotal();
    updateAddToCartButton();
}

function selectTopping(option) {
    const button = document.querySelector(`#topping-options .option-btn[data-id="${option.id}"]`);
    
    // Toggle topping selection
    if (button.classList.contains('active')) {
        // Remove topping
        button.classList.remove('active');
        currentCupcake.toppings = currentCupcake.toppings.filter(t => t.id !== option.id);
    } else {
        // Add topping
        button.classList.add('active');
        currentCupcake.toppings.push(option);
    }
    
    updatePreview();
    calculateTotal();
}

function updatePreview() {
    if (!cupcakePreview) return;
    
    // Update base preview
    if (currentCupcake.base) {
        previewBase.textContent = currentCupcake.base.emoji;
        previewBase.className = 'preview-base active';
        cupcakeName.textContent = `Custom ${currentCupcake.base.name} Cupcake`;
        cupcakeDescription.textContent = `A delicious ${currentCupcake.base.name.toLowerCase()} base with premium ingredients`;
    } else {
        previewBase.textContent = '🧁';
        previewBase.className = 'preview-base';
        cupcakeName.textContent = 'Custom Cupcake';
        cupcakeDescription.textContent = 'Select your base and frosting to see details';
    }
    
    // Update frosting preview
    if (currentCupcake.frosting) {
        previewFrosting.textContent = currentCupcake.frosting.emoji;
        previewFrosting.className = 'preview-frosting active';
        cupcakeDescription.textContent += ` topped with ${currentCupcake.frosting.name.toLowerCase()}`;
    } else {
        previewFrosting.textContent = '';
        previewFrosting.className = 'preview-frosting';
    }
    
    // Update toppings preview
    if (currentCupcake.toppings.length > 0) {
        const toppingEmojis = currentCupcake.toppings.map(t => t.emoji).join('');
        previewToppings.textContent = toppingEmojis;
        previewToppings.className = 'preview-toppings active';
        cupcakeDescription.textContent += ` and ${currentCupcake.toppings.map(t => t.name.toLowerCase()).join(', ')}`;
    } else {
        previewToppings.textContent = '';
        previewToppings.className = 'preview-toppings';
    }
}

function calculateTotal() {
    let total = 0;
    
    // Base price
    if (currentCupcake.base) {
        total += currentCupcake.base.price;
        basePrice.textContent = `$${currentCupcake.base.price.toFixed(2)}`;
    } else {
        basePrice.textContent = '$0.00';
    }
    
    // Frosting price
    if (currentCupcake.frosting) {
        total += currentCupcake.frosting.price;
        frostingPrice.textContent = `$${currentCupcake.frosting.price.toFixed(2)}`;
    } else {
        frostingPrice.textContent = '$0.00';
    }
    
    // Toppings price
    if (currentCupcake.toppings.length > 0) {
        const toppingsTotal = currentCupcake.toppings.reduce((sum, topping) => sum + topping.price, 0);
        total += toppingsTotal;
        toppingsPrice.textContent = `$${toppingsTotal.toFixed(2)}`;
        toppingsPriceRow.style.display = 'flex';
    } else {
        toppingsPrice.textContent = '$0.00';
        toppingsPriceRow.style.display = 'none';
    }
    
    // Multiply by quantity
    total *= currentCupcake.quantity;
    currentCupcake.totalPrice = total;
    
    // Update display
    totalPrice.textContent = `$${total.toFixed(2)}`;
}

function updateAddToCartButton() {
    if (!addToCartBtn) return;
    
    const isComplete = currentCupcake.base && currentCupcake.frosting;
    addToCartBtn.disabled = !isComplete;
    
    if (isComplete) {
        addToCartBtn.textContent = 'Add to Cart';
        addToCartBtn.classList.remove('disabled');
    } else {
        addToCartBtn.textContent = 'Select Base & Frosting';
        addToCartBtn.classList.add('disabled');
    }
}

function decreaseQuantity() {
    if (currentCupcake.quantity > 1) {
        currentCupcake.quantity--;
        quantityDisplay.textContent = currentCupcake.quantity;
        calculateTotal();
    }
}

function increaseQuantity() {
    if (currentCupcake.quantity < 12) { // Max 12 cupcakes
        currentCupcake.quantity++;
        quantityDisplay.textContent = currentCupcake.quantity;
        calculateTotal();
    }
}

function addCustomCupcakeToCart() {
    if (!isCupcakeComplete()) {
        showNotification('Please select a base flavor and frosting before adding to cart.', 'error');
        return;
    }
    
    // Create custom cupcake object
    const customCupcake = {
        id: Date.now(), // Unique ID for custom cupcakes
        name: cupcakeName.textContent,
        price: currentCupcake.totalPrice / currentCupcake.quantity, // Price per cupcake
        custom: true,
        quantity: currentCupcake.quantity,
        configuration: {
            base: currentCupcake.base,
            frosting: currentCupcake.frosting,
            toppings: currentCupcake.toppings,
            specialInstructions: currentCupcake.specialInstructions
        },
        totalPrice: currentCupcake.totalPrice
    };
    
    // Get existing cart from localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Add to cart
    cart.push(customCupcake);
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Add to recently created
    addToRecentlyCreated(customCupcake);
    
    // Show success message
    showSuccessModal(customCupcake);
    
    // Update cart count
    updateCartCount();
}

function isCupcakeComplete() {
    return currentCupcake.base && currentCupcake.frosting;
}

function addToRecentlyCreated(cupcake) {
    // Remove oldest if more than 6 items
    if (recentlyCreated.length >= 6) {
        recentlyCreated.shift();
    }
    
    // Add new cupcake
    recentlyCreated.push(cupcake);
    
    // Save to localStorage
    localStorage.setItem('recentlyCreated', JSON.stringify(recentlyCreated));
    
    // Update display
    loadRecentlyCreated();
}

function loadRecentlyCreated() {
    if (!recentCupcakesGrid) return;
    
    if (recentlyCreated.length === 0) {
        recentCupcakesGrid.innerHTML = '<p class="no-recent">No custom cupcakes created yet. Start building!</p>';
        return;
    }
    
    recentCupcakesGrid.innerHTML = '';
    
    recentlyCreated.forEach(cupcake => {
        const recentCard = createRecentCard(cupcake);
        recentCupcakesGrid.appendChild(recentCard);
    });
}

function createRecentCard(cupcake) {
    const card = document.createElement('div');
    card.className = 'recent-card';
    
    card.innerHTML = `
        <div class="recent-preview">
            <div class="recent-base">${cupcake.configuration.base.emoji}</div>
            <div class="recent-frosting">${cupcake.configuration.frosting.emoji}</div>
            ${cupcake.configuration.toppings.length > 0 ? 
                `<div class="recent-toppings">${cupcake.configuration.toppings.map(t => t.emoji).join('')}</div>` : 
                ''
            }
        </div>
        <div class="recent-details">
            <h4>${cupcake.name}</h4>
            <p class="recent-price">$${cupcake.price.toFixed(2)} each</p>
            <p class="recent-quantity">Qty: ${cupcake.quantity}</p>
            <button class="btn btn-primary btn-sm" onclick="reorderCupcake(${cupcake.id})">
                Reorder
            </button>
        </div>
    `;
    
    return card;
}

function reorderCupcake(cupcakeId) {
    const cupcake = recentlyCreated.find(c => c.id === cupcakeId);
    if (cupcake) {
        // Reset builder and load this configuration
        resetBuilder();
        
        // Load the configuration
        currentCupcake.base = cupcake.configuration.base;
        currentCupcake.frosting = cupcake.configuration.frosting;
        currentCupcake.toppings = cupcake.configuration.toppings;
        currentCupcake.specialInstructions = cupcake.configuration.specialInstructions;
        currentCupcake.quantity = cupcake.quantity;
        
        // Update UI
        updateBuilderUI();
        updatePreview();
        calculateTotal();
        updateAddToCartButton();
        
        // Scroll to builder
        document.querySelector('.mix-match-builder').scrollIntoView({ behavior: 'smooth' });
    }
}

function updateBuilderUI() {
    // Update base selection
    if (currentCupcake.base) {
        document.querySelectorAll('#base-options .option-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.id === currentCupcake.base.id) {
                btn.classList.add('active');
            }
        });
    }
    
    // Update frosting selection
    if (currentCupcake.frosting) {
        document.querySelectorAll('#frosting-options .option-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.id === currentCupcake.frosting.id) {
                btn.classList.add('active');
            }
        });
    }
    
    // Update toppings selection
    document.querySelectorAll('#topping-options .option-btn').forEach(btn => {
        btn.classList.remove('active');
        if (currentCupcake.toppings.find(t => t.id === btn.dataset.id)) {
            btn.classList.add('active');
        }
    });
    
    // Update special instructions
    if (specialInstructions) {
        specialInstructions.value = currentCupcake.specialInstructions;
    }
    
    // Update quantity
    quantityDisplay.textContent = currentCupcake.quantity;
}

function resetBuilder() {
    // Reset configuration
    currentCupcake = {
        base: null,
        frosting: null,
        toppings: [],
        specialInstructions: '',
        quantity: 1,
        totalPrice: 0
    };
    
    // Remove active classes from all buttons
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Clear special instructions
    if (specialInstructions) {
        specialInstructions.value = '';
    }
    
    // Reset quantity
    quantityDisplay.textContent = '1';
    
    // Update preview and total
    updatePreview();
    calculateTotal();
    updateAddToCartButton();
}

function showSuccessModal(cupcake) {
    const modal = document.getElementById('success-modal');
    const message = document.getElementById('success-message');
    
    message.textContent = `${cupcake.name} has been added to your cart! You can continue shopping or view your cart.`;
    modal.style.display = 'block';
}

function closeSuccessModal() {
    document.getElementById('success-modal').style.display = 'none';
    resetBuilder();
}

function goToCart() {
    window.location.href = 'checkout.html';
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function updateCartCount() {
    if (!cartCount) return;
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCountTotal = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = cartCountTotal;
}

// Global functions for HTML onclick handlers
window.reorderCupcake = reorderCupcake;
window.closeSuccessModal = closeSuccessModal;
window.goToCart = goToCart;
