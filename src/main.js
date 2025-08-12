import './styles.css'
import { products } from './js/data.js'

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Check which page we're on and initialize accordingly
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    switch(currentPage) {
        case 'index.html':
        case '':
            initializeHomePage();
            break;
        case 'pdp.html':
            initializePDP();
            break;
        case 'mix-match.html':
            initializeMixMatch();
            break;
        case 'checkout.html':
            initializeCheckout();
            break;
    }
    
    // Update cart count on all pages
    updateCartCount();
});

async function initializeHomePage() {
    try {
        const module = await import('./js/pdp.js');
        if (module.displayFeaturedProducts) {
            module.displayFeaturedProducts();
        }
    } catch (error) {
        console.error('Error loading home page module:', error);
    }
}

async function initializePDP() {
    try {
        const module = await import('./js/pdp.js');
        if (module.initializePage) {
            module.initializePage();
        }
    } catch (error) {
        console.error('Error loading PDP module:', error);
    }
}

async function initializeMixMatch() {
    try {
        const module = await import('./js/mix-match.js');
        if (module.initializeBuilder) {
            module.initializeBuilder();
        }
    } catch (error) {
        console.error('Error loading Mix & Match module:', error);
    }
}

async function initializeCheckout() {
    try {
        const module = await import('./js/checkout.js');
        if (module.initializeCheckout) {
            module.initializeCheckout();
        }
    } catch (error) {
        console.error('Error loading Checkout module:', error);
    }
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 0), 0);
        cartCount.textContent = totalItems;
    }
}
