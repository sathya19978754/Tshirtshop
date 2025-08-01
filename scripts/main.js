// Main application logic
class ShopStyleApp {
    constructor() {
        this.currentProduct = null;
        this.selectedSize = null;
        this.selectedColor = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadProducts();
        this.updateCartDisplay();
    }

    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        // Filter functionality
        const categoryFilter = document.getElementById('categoryFilter');
        const sizeFilter = document.getElementById('sizeFilter');
        const priceFilter = document.getElementById('priceFilter');
        const clearFilters = document.getElementById('clearFilters');

        categoryFilter.addEventListener('change', () => this.applyFilters());
        sizeFilter.addEventListener('change', () => this.applyFilters());
        priceFilter.addEventListener('change', () => this.applyFilters());
        clearFilters.addEventListener('click', () => this.clearAllFilters());

        // Modal event listeners
        this.setupModalEventListeners();

        // Cart offcanvas events
        const cartOffcanvas = document.getElementById('cartOffcanvas');
        cartOffcanvas.addEventListener('show.bs.offcanvas', () => {
            cart.renderCart();
        });

        // Smooth scrolling for navigation
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Navbar scroll effect
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.navbar');
            if (window.scrollY > 50) {
                navbar.classList.add('shadow');
            } else {
                navbar.classList.remove('shadow');
            }
        });
    }

    setupModalEventListeners() {
        // Size selection
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('size-option')) {
                document.querySelectorAll('.size-option').forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
                this.selectedSize = e.target.textContent;
            }
        });

        // Color selection
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('color-option')) {
                document.querySelectorAll('.color-option').forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
                this.selectedColor = e.target.dataset.color;
            }
        });

        // Quantity controls
        const decreaseBtn = document.getElementById('decreaseQty');
        const increaseBtn = document.getElementById('increaseQty');
        const quantityInput = document.getElementById('productQuantity');

        decreaseBtn.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
            }
        });

        increaseBtn.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            quantityInput.value = currentValue + 1;
        });

        // Add to cart button
        const addToCartBtn = document.getElementById('addToCartBtn');
        addToCartBtn.addEventListener('click', () => {
            this.addToCart();
        });
    }

    async loadProducts() {
        try {
            const response = await fetch('data/products.json');
            const products = await response.json();
            productManager.setProducts(products);
            this.renderProducts(products);
        } catch (error) {
            console.error('Error loading products:', error);
            this.showError('Failed to load products. Please refresh the page.');
        }
    }

    renderProducts(products) {
        const productsGrid = document.getElementById('productsGrid');
        const loadingSpinner = document.getElementById('loadingSpinner');
        const noProductsMessage = document.getElementById('noProductsMessage');

        // Hide loading spinner
        loadingSpinner.classList.add('d-none');

        if (products.length === 0) {
            noProductsMessage.classList.remove('d-none');
            productsGrid.innerHTML = '';
            return;
        }

        noProductsMessage.classList.add('d-none');

        const productHTML = products.map(product => `
            <div class="col-lg-3 col-md-4 col-sm-6 col-12">
                <div class="card product-card h-100" data-product-id="${product.id}">
                    <div class="product-image position-relative overflow-hidden">
                        <img src="${product.image}" alt="${product.name}" class="img-fluid w-100 h-100" style="object-fit: cover; height: 250px;">
                        <div class="product-overlay position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center opacity-0 transition-all bg-dark bg-opacity-50">
                            <button class="btn btn-light btn-sm" onclick="app.openProductModal(${product.id})">
                                <i class="fas fa-eye me-1"></i>Quick View
                            </button>
                        </div>
                    </div>
                    <div class="card-body product-info d-flex flex-column">
                        <div class="product-category small text-uppercase mb-1" style="color: var(--dazz-red); font-weight: 600;">${product.category}</div>
                        <h5 class="product-title text-dark fw-bold">${product.name}</h5>
                        <p class="card-text text-muted small flex-grow-1">${product.description}</p>
                        <div class="d-flex justify-content-between align-items-center mt-auto">
                            <span class="product-price fw-bold" style="color: var(--dazz-red); font-size: 1.25rem;">₹${product.price}</span>
                            <button class="btn btn-sm" style="background: var(--dazz-red); color: white; border: none;" onclick="app.openProductModal(${product.id})">
                                <i class="fas fa-cart-plus"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        productsGrid.innerHTML = productHTML;

        // Add hover effects
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                const overlay = card.querySelector('.product-overlay');
                overlay.classList.remove('opacity-0');
                overlay.classList.add('opacity-100');
            });

            card.addEventListener('mouseleave', () => {
                const overlay = card.querySelector('.product-overlay');
                overlay.classList.add('opacity-0');
                overlay.classList.remove('opacity-100');
            });
        });

        // Add fade-in animation
        productsGrid.classList.add('fade-in');
    }

    openProductModal(productId) {
        const product = productManager.getProductById(productId);
        if (!product) return;

        this.currentProduct = product;
        this.selectedSize = null;
        this.selectedColor = null;

        // Populate modal with product data
        document.getElementById('modalProductName').textContent = product.name;
        document.getElementById('modalProductDescription').textContent = product.description;
        document.getElementById('modalProductPrice').textContent = `₹${product.price}`;
        
        // Update modal product image
        const modalProductIcon = document.getElementById('modalProductIcon');
        if (product.image) {
            modalProductIcon.innerHTML = `<img src="${product.image}" alt="${product.name}" class="img-fluid rounded" style="max-height: 350px; object-fit: cover;">`;
        } else {
            modalProductIcon.innerHTML = `<i class="fas fa-tshirt display-1 text-muted opacity-25"></i>`;
        }

        // Generate size options
        const sizeOptionsContainer = document.getElementById('modalSizeOptions');
        sizeOptionsContainer.innerHTML = product.sizes.map(size => `
            <button type="button" class="btn btn-outline-secondary size-option">${size}</button>
        `).join('');

        // Generate color options
        const colorOptionsContainer = document.getElementById('modalColorOptions');
        colorOptionsContainer.innerHTML = product.colors.map(color => `
            <div class="color-option" data-color="${color}" style="background-color: ${this.getColorHex(color)}" title="${color}"></div>
        `).join('');

        // Reset quantity
        document.getElementById('productQuantity').value = 1;

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('productModal'));
        modal.show();
    }

    getColorHex(colorName) {
        const colors = {
            'white': '#FFFFFF',
            'black': '#000000',
            'navy': '#2C3E50',
            'gray': '#95A5A6',
            'red': '#E74C3C',
            'blue': '#3498DB',
            'green': '#27AE60',
            'yellow': '#F1C40F',
            'purple': '#9B59B6',
            'orange': '#F39C12'
        };
        return colors[colorName.toLowerCase()] || '#CCCCCC';
    }

    addToCart() {
        if (!this.currentProduct) return;

        if (!this.selectedSize) {
            this.showToast('Please select a size', 'warning');
            return;
        }

        if (!this.selectedColor) {
            this.showToast('Please select a color', 'warning');
            return;
        }

        const quantity = parseInt(document.getElementById('productQuantity').value);

        const cartItem = {
            id: this.currentProduct.id,
            name: this.currentProduct.name,
            price: this.currentProduct.price,
            size: this.selectedSize,
            color: this.selectedColor,
            quantity: quantity,
            category: this.currentProduct.category
        };

        cart.addItem(cartItem);
        this.updateCartDisplay();
        this.showToast(`${this.currentProduct.name} added to cart!`, 'success');

        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
        modal.hide();
    }

    updateCartDisplay() {
        const cartCount = document.getElementById('cartCount');
        const totalItems = cart.getTotalItems();
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'inline' : 'none';
    }

    handleSearch(query) {
        const products = productManager.searchProducts(query);
        this.renderProducts(products);
    }

    applyFilters() {
        const category = document.getElementById('categoryFilter').value;
        const size = document.getElementById('sizeFilter').value;
        const priceRange = document.getElementById('priceFilter').value;

        const filters = {
            category: category || null,
            size: size || null,
            priceRange: priceRange || null
        };

        const filteredProducts = productManager.filterProducts(filters);
        this.renderProducts(filteredProducts);
    }

    clearAllFilters() {
        document.getElementById('categoryFilter').value = '';
        document.getElementById('sizeFilter').value = '';
        document.getElementById('priceFilter').value = '';
        document.getElementById('searchInput').value = '';

        const allProducts = productManager.getAllProducts();
        this.renderProducts(allProducts);
    }

    showToast(message, type = 'info') {
        // Create toast element
        const toastId = 'toast-' + Date.now();
        const toastHTML = `
            <div class="toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'warning' ? 'warning' : 'primary'} border-0" id="${toastId}" role="alert">
                <div class="d-flex">
                    <div class="toast-body">
                        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
                        ${message}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                </div>
            </div>
        `;

        // Create toast container if it doesn't exist
        let toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toastContainer';
            toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
            toastContainer.style.zIndex = '9999';
            document.body.appendChild(toastContainer);
        }

        // Add toast to container
        toastContainer.insertAdjacentHTML('beforeend', toastHTML);

        // Show toast
        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement);
        toast.show();

        // Remove toast element after it's hidden
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    }

    showError(message) {
        const productsGrid = document.getElementById('productsGrid');
        const loadingSpinner = document.getElementById('loadingSpinner');
        
        loadingSpinner.classList.add('d-none');
        
        productsGrid.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-exclamation-triangle display-4 text-warning mb-3"></i>
                <h4 class="text-muted">Oops! Something went wrong</h4>
                <p class="text-muted">${message}</p>
                <button class="btn btn-navy" onclick="location.reload()">
                    <i class="fas fa-redo me-2"></i>Try Again
                </button>
            </div>
        `;
    }
}

// Utility function for smooth scrolling to products section
function scrollToProducts() {
    document.getElementById('products').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ShopStyleApp();
});

// Handle window resize for responsive adjustments
window.addEventListener('resize', () => {
    // Adjust layout if needed
    const navbar = document.querySelector('.navbar-collapse');
    if (window.innerWidth > 992 && navbar.classList.contains('show')) {
        navbar.classList.remove('show');
    }
});

// Add loading states for better UX
window.addEventListener('beforeunload', () => {
    document.body.style.opacity = '0.8';
});

// Performance optimization: Lazy loading for images (if any are added later)
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}
