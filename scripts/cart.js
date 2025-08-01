// Shopping cart functionality
class ShoppingCart {
    constructor() {
        this.items = [];
        this.loadFromStorage();
    }

    addItem(item) {
        // Check if item with same id, size, and color already exists
        const existingItemIndex = this.items.findIndex(cartItem => 
            cartItem.id === item.id && 
            cartItem.size === item.size && 
            cartItem.color === item.color
        );

        if (existingItemIndex !== -1) {
            // Update quantity if item exists
            this.items[existingItemIndex].quantity += item.quantity;
        } else {
            // Add new item
            this.items.push({
                ...item,
                cartId: this.generateCartId()
            });
        }

        this.saveToStorage();
        this.updateCartUI();
    }

    removeItem(cartId) {
        this.items = this.items.filter(item => item.cartId !== cartId);
        this.saveToStorage();
        this.updateCartUI();
    }

    updateQuantity(cartId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeItem(cartId);
            return;
        }

        const item = this.items.find(item => item.cartId === cartId);
        if (item) {
            item.quantity = newQuantity;
            this.saveToStorage();
            this.updateCartUI();
        }
    }

    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    clearCart() {
        this.items = [];
        this.saveToStorage();
        this.updateCartUI();
    }

    generateCartId() {
        return Date.now().toString() + Math.random().toString(36).substr(2, 9);
    }

    saveToStorage() {
        try {
            localStorage.setItem('shopstyle_cart', JSON.stringify(this.items));
        } catch (error) {
            console.error('Error saving cart to localStorage:', error);
        }
    }

    loadFromStorage() {
        try {
            const savedCart = localStorage.getItem('shopstyle_cart');
            if (savedCart) {
                this.items = JSON.parse(savedCart);
            }
        } catch (error) {
            console.error('Error loading cart from localStorage:', error);
            this.items = [];
        }
    }

    updateCartUI() {
        // Update cart count badge
        const cartCount = document.getElementById('cartCount');
        const totalItems = this.getTotalItems();
        
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'inline' : 'none';
        }

        // Update checkout button state
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.disabled = totalItems === 0;
        }
    }

    renderCart() {
        const cartItemsContainer = document.getElementById('cartItems');
        const emptyCartDiv = document.getElementById('emptyCart');
        const cartTotal = document.getElementById('cartTotal');

        if (this.items.length === 0) {
            cartItemsContainer.style.display = 'none';
            emptyCartDiv.style.display = 'block';
            cartTotal.textContent = '$0.00';
            return;
        }

        cartItemsContainer.style.display = 'block';
        emptyCartDiv.style.display = 'none';

        const cartHTML = this.items.map(item => `
            <div class="cart-item" data-cart-id="${item.cartId}">
                <div class="row align-items-center">
                    <div class="col-3">
                        <div class="cart-item-image">
                            <i class="fas fa-tshirt text-navy"></i>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="cart-item-details">
                            <h6 class="mb-1">${item.name}</h6>
                            <div class="cart-item-meta">
                                <small class="text-muted">
                                    Size: ${item.size} | Color: ${item.color}
                                </small>
                            </div>
                            <div class="text-coral fw-bold">$${item.price}</div>
                        </div>
                    </div>
                    <div class="col-3">
                        <div class="quantity-controls">
                            <button class="btn btn-sm" onclick="cart.updateQuantity('${item.cartId}', ${item.quantity - 1})">
                                <i class="fas fa-minus"></i>
                            </button>
                            <span class="mx-2 fw-bold">${item.quantity}</span>
                            <button class="btn btn-sm" onclick="cart.updateQuantity('${item.cartId}', ${item.quantity + 1})">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        <div class="text-center mt-2">
                            <button class="btn btn-sm text-danger" onclick="cart.removeItem('${item.cartId}')" title="Remove item">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        cartItemsContainer.innerHTML = cartHTML;
        cartTotal.textContent = `$${this.getTotal().toFixed(2)}`;

        // Add animation to cart items
        setTimeout(() => {
            document.querySelectorAll('.cart-item').forEach((item, index) => {
                item.style.animationDelay = `${index * 0.1}s`;
                item.classList.add('fade-in');
            });
        }, 50);
    }

    // Checkout functionality (frontend simulation)
    checkout() {
        if (this.items.length === 0) {
            app.showToast('Your cart is empty!', 'warning');
            return;
        }

        // Simulate checkout process
        const modal = document.createElement('div');
        modal.innerHTML = `
            <div class="modal fade" id="checkoutModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title text-navy fw-bold">Checkout</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="checkout-summary">
                                <h6 class="fw-bold mb-3">Order Summary</h6>
                                ${this.items.map(item => `
                                    <div class="d-flex justify-content-between mb-2">
                                        <span>${item.name} (${item.size}, ${item.color}) x${item.quantity}</span>
                                        <span>$${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                `).join('')}
                                <hr>
                                <div class="d-flex justify-content-between fw-bold">
                                    <span>Total</span>
                                    <span class="text-coral">$${this.getTotal().toFixed(2)}</span>
                                </div>
                            </div>
                            
                            <div class="checkout-form mt-4">
                                <h6 class="fw-bold mb-3">Shipping Information</h6>
                                <form id="checkoutForm">
                                    <div class="row">
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">First Name</label>
                                            <input type="text" class="form-control" required>
                                        </div>
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">Last Name</label>
                                            <input type="text" class="form-control" required>
                                        </div>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label">Email</label>
                                        <input type="email" class="form-control" required>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label">Address</label>
                                        <input type="text" class="form-control" required>
                                    </div>
                                    <div class="row">
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">City</label>
                                            <input type="text" class="form-control" required>
                                        </div>
                                        <div class="col-md-6 mb-3">
                                            <label class="form-label">ZIP Code</label>
                                            <input type="text" class="form-control" required>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-navy" onclick="cart.processOrder()">
                                <i class="fas fa-credit-card me-2"></i>Place Order
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        const checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
        
        // Clean up modal when hidden
        document.getElementById('checkoutModal').addEventListener('hidden.bs.modal', () => {
            modal.remove();
        });

        checkoutModal.show();
    }

    processOrder() {
        // Simulate order processing
        const form = document.getElementById('checkoutForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        // Show processing state
        const orderBtn = document.querySelector('#checkoutModal .btn-navy');
        const originalText = orderBtn.innerHTML;
        orderBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
        orderBtn.disabled = true;

        // Simulate API call delay
        setTimeout(() => {
            // Hide checkout modal
            const checkoutModal = bootstrap.Modal.getInstance(document.getElementById('checkoutModal'));
            checkoutModal.hide();

            // Show success message
            app.showToast('Order placed successfully! You will receive a confirmation email shortly.', 'success');

            // Clear cart
            this.clearCart();

            // Hide cart offcanvas
            const cartOffcanvas = bootstrap.Offcanvas.getInstance(document.getElementById('cartOffcanvas'));
            if (cartOffcanvas) {
                cartOffcanvas.hide();
            }

        }, 2000);
    }

    // Export cart data (for future backend integration)
    exportCartData() {
        return {
            items: this.items,
            total: this.getTotal(),
            totalItems: this.getTotalItems(),
            timestamp: new Date().toISOString()
        };
    }

    // Import cart data (for future backend integration)
    importCartData(cartData) {
        if (cartData && cartData.items && Array.isArray(cartData.items)) {
            this.items = cartData.items;
            this.saveToStorage();
            this.updateCartUI();
        }
    }
}

// Initialize cart
const cart = new ShoppingCart();

// Setup checkout button event listener
document.addEventListener('DOMContentLoaded', () => {
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            cart.checkout();
        });
    }
});

// Keyboard shortcuts for cart
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Shift + C to open cart
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        const cartOffcanvas = new bootstrap.Offcanvas(document.getElementById('cartOffcanvas'));
        cartOffcanvas.show();
    }
});

// Auto-save cart every 30 seconds (in case of browser issues)
setInterval(() => {
    cart.saveToStorage();
}, 30000);

// Handle browser back/forward buttons
window.addEventListener('popstate', () => {
    // Close any open modals/offcanvas when navigating
    const openModals = document.querySelectorAll('.modal.show');
    openModals.forEach(modal => {
        const modalInstance = bootstrap.Modal.getInstance(modal);
        if (modalInstance) modalInstance.hide();
    });

    const openOffcanvas = document.querySelectorAll('.offcanvas.show');
    openOffcanvas.forEach(offcanvas => {
        const offcanvasInstance = bootstrap.Offcanvas.getInstance(offcanvas);
        if (offcanvasInstance) offcanvasInstance.hide();
    });
});
