// Multi-page Checkout System with Split Dispatch

// Global variables
let currentStep = 1;
const totalSteps = 5;
let cart = [];
let shippingInfo = {};
let paymentInfo = {};
let selectedShippingOption = null;
let splitDispatch = false;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializeCheckout();
    setupEventListeners();
});

// Export functions for main.js
export { initializeCheckout };

function initializeCheckout() {
    loadCart();
    displayCartItems();
    calculateTotals();
    updateStepIndicators();
    loadShippingOptions();
    loadPaymentMethods();
}

function setupEventListeners() {
    // Shipping form validation
    const shippingForm = document.querySelector('.shipping-form');
    if (shippingForm) {
        shippingForm.addEventListener('input', validateShippingForm);
    }
    
    // Split dispatch checkbox
    const splitDispatchCheckbox = document.getElementById('split-dispatch');
    if (splitDispatchCheckbox) {
        splitDispatchCheckbox.addEventListener('change', function() {
            splitDispatch = this.checked;
            updateSplitDispatchInfo();
        });
    }
    
    // Payment method selection
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('payment-method')) {
            selectPaymentMethod(event.target.dataset.method);
        }
    });
}

// Load cart from localStorage
function loadCart() {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
}

// Display cart items
function displayCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <h3>Your cart is empty</h3>
                <p>Add some delicious cupcakes to get started!</p>
                <a href="pdp.html" class="btn btn-primary">Shop Now</a>
            </div>
        `;
        return;
    }
    
    cartItemsContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const cartItem = createCartItem(item, index);
        cartItemsContainer.appendChild(cartItem);
    });
}

// Create cart item element
function createCartItem(item, index) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    
    const itemImage = item.image || '🧁';
    const itemName = item.name || 'Custom Cupcake';
    
    cartItem.innerHTML = `
        <div class="item-image">
            ${itemImage.startsWith('/') ? `<img loading="lazy" src="${itemImage}" alt="${itemName}" onerror="this.style.display='none'; this.parentElement.insertAdjacentHTML('beforeend', '<div class=\'img-fallback\'>🧁</div>');">` : itemImage}
        </div>
        <div class="item-details">
            <h4>${itemName}</h4>
            ${item.custom ? `
                <div class="custom-details">
                    <p><strong>Base:</strong> ${item.configuration.base.name}</p>
                    <p><strong>Frosting:</strong> ${item.configuration.frosting.name}</p>
                    ${item.configuration.toppings.length > 0 ? 
                        `<p><strong>Toppings:</strong> ${item.configuration.toppings.map(t => t.name).join(', ')}</p>` : 
                        ''
                    }
                    ${item.configuration.specialInstructions ? 
                        `<p><strong>Special Instructions:</strong> ${item.configuration.specialInstructions}</p>` : 
                        ''
                    }
                </div>
            ` : `
                <p class="item-description">${item.description || ''}</p>
            `}
        </div>
        <div class="item-quantity">
            <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
            <span>${item.quantity}</span>
            <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
        </div>
        <div class="item-price">$${(item.price * item.quantity).toFixed(2)}</div>
        <button class="remove-item" onclick="removeItem(${index})">×</button>
    `;
    
    return cartItem;
}

// Update item quantity
function updateQuantity(index, change) {
    const item = cart[index];
    const newQuantity = item.quantity + change;
    
    if (newQuantity <= 0) {
        removeItem(index);
        return;
    }
    
    if (newQuantity > 12) {
        showNotification('Maximum quantity per item is 12', 'warning');
        return;
    }
    
    item.quantity = newQuantity;
    saveCart();
    displayCartItems();
    calculateTotals();
}

// Remove item from cart
function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
    displayCartItems();
    calculateTotals();
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Calculate totals
function calculateTotals() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08; // 8% tax
    const shipping = selectedShippingOption ? selectedShippingOption.price : 0;
    const total = subtotal + tax + shipping;
    
    // Update displays
    updateDisplay('subtotal', subtotal);
    updateDisplay('tax', tax);
    updateDisplay('total', total);
    
    // Update review step totals
    updateDisplay('review-subtotal', subtotal);
    updateDisplay('review-tax', tax);
        updateDisplay('review-shipping', shipping);
        updateDisplay('review-total', total);
}

// Update display elements
function updateDisplay(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = `$${value.toFixed(2)}`;
    }
}

// Load shipping options
function loadShippingOptions() {
    const shippingOptionsContainer = document.getElementById('shipping-options');
    if (!shippingOptionsContainer) return;
    
    const shippingOptions = [
        { id: 'standard', name: 'Standard Delivery', price: 5.99, days: '3-5 business days' },
        { id: 'express', name: 'Express Delivery', price: 12.99, days: '1-2 business days' },
        { id: 'overnight', name: 'Overnight Delivery', price: 24.99, days: 'Next business day' }
    ];
    
    shippingOptionsContainer.innerHTML = '';
    
    shippingOptions.forEach(option => {
        const optionElement = createShippingOption(option);
        shippingOptionsContainer.appendChild(optionElement);
    });
}

// Create shipping option element
function createShippingOption(option) {
    const optionElement = document.createElement('div');
    optionElement.className = 'shipping-option';
    optionElement.dataset.id = option.id;
    
    optionElement.innerHTML = `
        <div class="shipping-option-content">
            <input type="radio" name="shipping" id="shipping-${option.id}" value="${option.id}">
            <label for="shipping-${option.id}">
                <div class="shipping-info">
                    <span class="shipping-name">${option.name}</span>
                    <span class="shipping-days">${option.days}</span>
                </div>
                <span class="shipping-price">$${option.price.toFixed(2)}</span>
            </label>
        </div>
    `;
    
    optionElement.addEventListener('change', function() {
        selectShippingOption(option);
    });
    
    return optionElement;
}

// Select shipping option
function selectShippingOption(option) {
    selectedShippingOption = option;
    calculateTotals();
    
    // Update UI
    document.querySelectorAll('.shipping-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    document.querySelector(`[data-id="${option.id}"]`).classList.add('selected');
}

// Load payment methods
function loadPaymentMethods() {
    const paymentMethodsContainer = document.getElementById('payment-methods');
    if (!paymentMethodsContainer) return;
    
    const paymentMethods = [
        { id: 'credit-card', name: 'Credit Card', icon: '💳' },
        { id: 'paypal', name: 'PayPal', icon: '📱' },
        { id: 'apple-pay', name: 'Apple Pay', icon: '🍎' },
        { id: 'google-pay', name: 'Google Pay', icon: '🤖' }
    ];
    
    paymentMethodsContainer.innerHTML = '';
    
    paymentMethods.forEach(method => {
        const methodElement = createPaymentMethod(method);
        paymentMethodsContainer.appendChild(methodElement);
    });
}

// Create payment method element
function createPaymentMethod(method) {
    const methodElement = document.createElement('div');
    methodElement.className = 'payment-method';
    methodElement.dataset.method = method.id;
    
    methodElement.innerHTML = `
        <div class="payment-method-content">
            <span class="payment-icon">${method.icon}</span>
            <span class="payment-name">${method.name}</span>
        </div>
    `;
    
    return methodElement;
}

// Select payment method
function selectPaymentMethod(methodId) {
    // Update UI
    document.querySelectorAll('.payment-method').forEach(method => {
        method.classList.remove('selected');
    });
    document.querySelector(`[data-method="${methodId}"]`).classList.add('selected');
    
    // Show/hide credit card form
    const creditCardForm = document.getElementById('credit-card-form');
    if (creditCardForm) {
        creditCardForm.style.display = methodId === 'credit-card' ? 'block' : 'none';
    }
    
    paymentInfo.method = methodId;
}

// Update split dispatch information
function updateSplitDispatchInfo() {
    const splitDispatchInfo = document.querySelector('.split-dispatch-info');
    if (!splitDispatchInfo) return;
    
    if (splitDispatch) {
        splitDispatchInfo.innerHTML = `
            <div class="split-dispatch-details">
                <p><strong>Split Dispatch Enabled:</strong> Your order may be shipped in multiple packages as items become available.</p>
                <ul>
                    <li>Faster delivery for available items</li>
                    <li>No additional shipping charges</li>
                    <li>You'll receive tracking for each package</li>
                </ul>
            </div>
        `;
    } else {
        splitDispatchInfo.innerHTML = `
            <p>All items will be shipped together when your complete order is ready.</p>
        `;
    }
}

// Validate shipping form
function validateShippingForm() {
    const requiredFields = ['firstName', 'lastName', 'email', 'address', 'city', 'state', 'zipCode'];
    let isValid = true;
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field && !field.value.trim()) {
            field.classList.add('error');
            isValid = false;
        } else if (field) {
            field.classList.remove('error');
        }
    });
    
    // Check if shipping option is selected
    if (!selectedShippingOption) {
        isValid = false;
        showNotification('Please select a shipping option', 'warning');
    }
    
    return isValid;
}

// Navigation functions
function nextStep() {
    if (currentStep === 1) {
        if (cart.length === 0) {
            showNotification('Your cart is empty', 'error');
            return;
        }
    } else if (currentStep === 2) {
        if (!validateShippingForm()) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }
        saveShippingInfo();
    } else if (currentStep === 3) {
        if (!validatePaymentInfo()) {
            showNotification('Please complete payment information', 'error');
            return;
        }
        savePaymentInfo();
    } else if (currentStep === 4) {
        // Place order
        placeOrder();
        return;
    }
    
    if (currentStep < totalSteps) {
        currentStep++;
        showStep(currentStep);
        updateStepIndicators();
    }
}

function prevStep() {
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
        updateStepIndicators();
    }
}

// Show specific step
function showStep(stepNumber) {
    // Hide all steps
    document.querySelectorAll('.checkout-step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Show current step
    const currentStepElement = document.getElementById(`step-${stepNumber}`);
    if (currentStepElement) {
        currentStepElement.classList.add('active');
    }
    
    // Update step content based on step number
    switch (stepNumber) {
        case 4:
            prepareReviewStep();
            break;
        case 5:
            prepareConfirmationStep();
            break;
    }
}

// Update step indicators
function updateStepIndicators() {
    document.querySelectorAll('.progress-step').forEach((step, index) => {
        const stepNumber = index + 1;
        step.classList.remove('active', 'completed');
        
        if (stepNumber === currentStep) {
            step.classList.add('active');
        } else if (stepNumber < currentStep) {
            step.classList.add('completed');
        }
    });
}

// Save shipping information
function saveShippingInfo() {
    shippingInfo = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        address2: document.getElementById('address2').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        zipCode: document.getElementById('zipCode').value,
        shippingOption: selectedShippingOption,
        splitDispatch: splitDispatch
    };
}

// Validate payment information
function validatePaymentInfo() {
    if (paymentInfo.method === 'credit-card') {
        const requiredFields = ['cardNumber', 'expiryDate', 'cvv', 'cardName'];
        let isValid = true;
        
        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field && !field.value.trim()) {
                field.classList.add('error');
                isValid = false;
            } else if (field) {
                field.classList.remove('error');
            }
        });
        
        return isValid;
    }
    
    return true;
}

// Save payment information
function savePaymentInfo() {
    if (paymentInfo.method === 'credit-card') {
        paymentInfo.details = {
            cardNumber: document.getElementById('cardNumber').value,
            expiryDate: document.getElementById('expiryDate').value,
            cvv: document.getElementById('cvv').value,
            cardName: document.getElementById('cardName').value
        };
    }
}

// Prepare review step
function prepareReviewStep() {
    // Display order items
    const reviewItemsContainer = document.getElementById('review-items');
    if (reviewItemsContainer) {
        reviewItemsContainer.innerHTML = '';
        cart.forEach(item => {
            const reviewItem = createReviewItem(item);
            reviewItemsContainer.appendChild(reviewItem);
        });
    }
    
    // Display shipping information
    const shippingReviewContainer = document.getElementById('shipping-review');
    if (shippingReviewContainer) {
        shippingReviewContainer.innerHTML = `
            <div class="shipping-review-content">
                <p><strong>${shippingInfo.firstName} ${shippingInfo.lastName}</strong></p>
                <p>${shippingInfo.address}</p>
                ${shippingInfo.address2 ? `<p>${shippingInfo.address2}</p>` : ''}
                <p>${shippingInfo.city}, ${shippingInfo.state} ${shippingInfo.zipCode}</p>
                <p>${shippingInfo.email}</p>
                ${shippingInfo.phone ? `<p>${shippingInfo.phone}</p>` : ''}
                <p><strong>Shipping:</strong> ${shippingInfo.shippingOption.name} (${shippingInfo.shippingOption.days})</p>
                ${shippingInfo.splitDispatch ? '<p><strong>Split Dispatch:</strong> Enabled</p>' : ''}
            </div>
        `;
    }
    
    // Display payment information
    const paymentReviewContainer = document.getElementById('payment-review');
    if (paymentReviewContainer) {
        const paymentMethods = {
            'credit-card': 'Credit Card',
            'paypal': 'PayPal',
            'apple-pay': 'Apple Pay',
            'google-pay': 'Google Pay'
        };
        
        paymentReviewContainer.innerHTML = `
            <div class="payment-review-content">
                <p><strong>Payment Method:</strong> ${paymentMethods[paymentInfo.method]}</p>
                ${paymentInfo.method === 'credit-card' ? 
                    `<p><strong>Card:</strong> **** **** **** ${paymentInfo.details.cardNumber.slice(-4)}</p>` : 
                    ''
                }
            </div>
        `;
    }
}

// Create review item
function createReviewItem(item) {
    const reviewItem = document.createElement('div');
    reviewItem.className = 'review-item';
    
    reviewItem.innerHTML = `
        <div class="review-item-image">
            ${item.image && item.image.startsWith('/') ? `<img loading="lazy" src="${item.image}" alt="${item.name}" onerror="this.style.display='none'; this.parentElement.insertAdjacentHTML('beforeend', '<div class=\'img-fallback\'>🧁</div>');">` : '🧁'}
        </div>
        <div class="review-item-details">
            <h4>${item.name}</h4>
            <p>Quantity: ${item.quantity}</p>
            <p>Price: $${item.price.toFixed(2)} each</p>
        </div>
        <div class="review-item-total">
            $${(item.price * item.quantity).toFixed(2)}
        </div>
    `;
    
    return reviewItem;
}

// Place order
function placeOrder() {
    // Show loading state
    const placeOrderBtn = document.querySelector('#step-4 .btn-primary');
    if (placeOrderBtn) {
        placeOrderBtn.textContent = 'Processing...';
        placeOrderBtn.disabled = true;
    }
    
    // Simulate order processing
    setTimeout(() => {
        // Generate order number
        const orderNumber = '#' + Math.random().toString(36).substr(2, 9).toUpperCase();
        
        // Save order to localStorage (in a real app, this would go to a database)
        const order = {
            orderNumber: orderNumber,
            orderDate: new Date().toISOString(),
            items: cart,
            shipping: shippingInfo,
            payment: paymentInfo,
            totals: {
                subtotal: parseFloat(document.getElementById('review-subtotal').textContent.replace('$', '')),
                tax: parseFloat(document.getElementById('review-tax').textContent.replace('$', '')),
                shipping: parseFloat(document.getElementById('review-shipping').textContent.replace('$', '')),
                total: parseFloat(document.getElementById('review-total').textContent.replace('$', ''))
            }
        };
        
        localStorage.setItem('lastOrder', JSON.stringify(order));
        
        // Clear cart
        cart = [];
        localStorage.removeItem('cart');
        
        // Move to confirmation step
        currentStep = 5;
        showStep(currentStep);
        updateStepIndicators();
        
        // Reset place order button
        if (placeOrderBtn) {
            placeOrderBtn.textContent = 'Place Order';
            placeOrderBtn.disabled = false;
        }
    }, 2000);
}

// Prepare confirmation step
function prepareConfirmationStep() {
    const order = JSON.parse(localStorage.getItem('lastOrder'));
    if (!order) return;
    
    // Update order details
    document.getElementById('order-number').textContent = order.orderNumber;
    document.getElementById('order-date').textContent = new Date(order.orderDate).toLocaleDateString();
    document.getElementById('final-total').textContent = `$${order.totals.total.toFixed(2)}`;
    
    // Calculate estimated delivery
    const shippingDays = {
        'standard': 5,
        'express': 2,
        'overnight': 1
    };
    
    const estimatedDays = shippingDays[order.shipping.shippingOption.id] || 5;
    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + estimatedDays);
    
    document.getElementById('estimated-delivery').textContent = estimatedDate.toLocaleDateString();
}

// Print order
function printOrder() {
    const order = JSON.parse(localStorage.getItem('lastOrder'));
    if (!order) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Order Receipt - ${order.orderNumber}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
                    .order-details { margin-bottom: 20px; }
                    .items { margin-bottom: 20px; }
                    .totals { border-top: 1px solid #ccc; padding-top: 20px; }
                    .item { display: flex; justify-content: space-between; margin-bottom: 10px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Cupcake Delights</h1>
                    <h2>Order Receipt</h2>
                </div>
                <div class="order-details">
                    <p><strong>Order Number:</strong> ${order.orderNumber}</p>
                    <p><strong>Order Date:</strong> ${new Date(order.orderDate).toLocaleDateString()}</p>
                </div>
                <div class="items">
                    <h3>Order Items</h3>
                    ${order.items.map(item => `
                        <div class="item">
                            <span>${item.name} x${item.quantity}</span>
                            <span>$${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="totals">
                    <div class="item">
                        <span>Subtotal:</span>
                        <span>$${order.totals.subtotal.toFixed(2)}</span>
                    </div>
                    <div class="item">
                        <span>Tax:</span>
                        <span>$${order.totals.tax.toFixed(2)}</span>
                    </div>
                    <div class="item">
                        <span>Shipping:</span>
                        <span>$${order.totals.shipping.toFixed(2)}</span>
                    </div>
                    <div class="item">
                        <strong>Total:</strong>
                        <strong>$${order.totals.total.toFixed(2)}</strong>
                    </div>
                </div>
            </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}

// Show notification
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

// Global functions for HTML onclick handlers
window.nextStep = nextStep;
window.prevStep = prevStep;
window.updateQuantity = updateQuantity;
window.removeItem = removeItem;
window.placeOrder = placeOrder;
window.printOrder = printOrder;
