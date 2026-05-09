import { db, auth, storage } from './js/services/firebase-config.js';
import { store } from './js/services/store.js';
import './js/services/auth.js'; 

console.log("🚀 Firebase Initialized for Project:", db.app.options.projectId);
// Global Firebase Access (Useful for debugging)
window.firebase_db = db;
window.firebase_auth = auth;
import { Home } from './js/pages/Home.js';
import { ProductList } from './js/pages/ProductList.js';
import { ProductDetail } from './js/pages/ProductDetail.js';
import { Cart, initCart } from './js/pages/Cart.js';
import { Login, initLogin } from './js/pages/Login.js';
import { Checkout, initCheckout } from './js/pages/Checkout.js';
import { Orders } from './js/pages/Orders.js';
import { Wishlist, initWishlist } from './js/pages/Wishlist.js';

const routes = {
    'home': { render: Home },
    'shop': { render: ProductList },
    'product': { render: ProductDetail },
    'cart': { render: Cart, init: initCart },
    'login': { render: Login, init: initLogin },
    'checkout': { render: Checkout, init: initCheckout },
    'orders': { render: Orders },
    'wishlist': { render: Wishlist, init: initWishlist }
};

async function router() {
    const hash = window.location.hash.slice(1) || 'home';
    const [path, query] = hash.split('?');
    const params = new URLSearchParams(query);
    
    const route = routes[path] || { render: async () => `
        <div class="container" style="text-align: center; padding: 120px 0;">
            <h1 style="font-size: 120px; color: #EEE;">404</h1>
            <h2>Oops! Toy Not Found</h2>
            <p style="color: var(--text-muted); margin-bottom: 30px;">The page you are looking for has been misplaced in the toy box.</p>
            <a href="#home" class="btn btn-blue">Return Home</a>
        </div>
    ` };

    const app = document.getElementById('app');
    const loadingBar = document.getElementById('loading-bar');
    
    if (loadingBar) loadingBar.style.width = '30%';
    app.style.opacity = 0;
    
    setTimeout(async () => {
        if (loadingBar) loadingBar.style.width = '70%';
        app.innerHTML = await route.render(params);
        if (loadingBar) {
            loadingBar.style.width = '100%';
            setTimeout(() => loadingBar.style.width = '0', 300);
        }
        lucide.createIcons();
        if (route.init) route.init();
        app.style.opacity = 1;
        window.scrollTo(0, 0);
    }, 200);
}

window.addEventListener('hashchange', router);
window.addEventListener('load', () => {
    router();
    store.notify();
});

// Toast Helper
export function showToast(message, icon = 'check-circle') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i data-lucide="${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    lucide.createIcons();
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Global Event Listeners
document.addEventListener('click', async (e) => {
    // Add to Cart
    const cartBtn = e.target.closest('.add-to-cart-btn');
    if (cartBtn) {
        const productId = cartBtn.dataset.id;
        const { getProductById } = await import('./js/services/products.js');
        const product = await getProductById(productId);
        if (product) {
            store.addToCart(product);
            showToast(`${product.name} added to cart!`);
        }
    }

    // Add to Wishlist
    const wishlistBtn = e.target.closest('.add-wishlist-btn');
    if (wishlistBtn) {
        const productId = wishlistBtn.dataset.id;
        const { getProductById } = await import('./js/services/products.js');
        const product = await getProductById(productId);
        if (product) {
            const added = store.addToWishlist(product);
            if (added) {
                showToast(`${product.name} added to wishlist!`, 'heart');
                wishlistBtn.querySelector('i').style.fill = 'var(--primary-red)';
            } else {
                store.removeFromWishlist(productId);
                showToast('Removed from wishlist');
                wishlistBtn.querySelector('i').style.fill = 'none';
            }
        }
    }
});

// Global Search
const searchInput = document.getElementById('global-search');
if (searchInput) {
    let timeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            const q = e.target.value;
            if (q.length > 2 || q.length === 0) {
                window.location.hash = `#shop?search=${encodeURIComponent(q)}`;
            }
        }, 500);
    });
}

export { router };
