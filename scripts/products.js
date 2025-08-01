// Product management functionality
class ProductManager {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
    }

    setProducts(products) {
        this.products = products;
        this.filteredProducts = [...products];
    }

    getAllProducts() {
        return this.products;
    }

    getProductById(id) {
        return this.products.find(product => product.id === parseInt(id));
    }

    searchProducts(query) {
        if (!query || query.trim() === '') {
            return this.products;
        }

        const searchTerm = query.toLowerCase().trim();
        return this.products.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm) ||
            product.colors.some(color => color.toLowerCase().includes(searchTerm))
        );
    }

    filterProducts(filters) {
        let filtered = [...this.products];

        // Category filter
        if (filters.category) {
            filtered = filtered.filter(product => 
                product.category.toLowerCase() === filters.category.toLowerCase()
            );
        }

        // Size filter
        if (filters.size) {
            filtered = filtered.filter(product => 
                product.sizes.includes(filters.size)
            );
        }

        // Price range filter
        if (filters.priceRange) {
            const [min, max] = this.parsePriceRange(filters.priceRange);
            filtered = filtered.filter(product => {
                const price = parseFloat(product.price);
                if (max === null) {
                    return price >= min;
                }
                return price >= min && price <= max;
            });
        }

        this.filteredProducts = filtered;
        return filtered;
    }

    parsePriceRange(range) {
        if (range === '100+') {
            return [100, null];
        }

        const [min, max] = range.split('-').map(val => parseFloat(val));
        return [min, max];
    }

    sortProducts(products, sortBy) {
        switch (sortBy) {
            case 'price-low':
                return [...products].sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
            case 'price-high':
                return [...products].sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
            case 'name':
                return [...products].sort((a, b) => a.name.localeCompare(b.name));
            case 'category':
                return [...products].sort((a, b) => a.category.localeCompare(b.category));
            default:
                return products;
        }
    }

    getCategories() {
        const categories = [...new Set(this.products.map(product => product.category))];
        return categories.sort();
    }

    getSizes() {
        const sizes = [...new Set(this.products.flatMap(product => product.sizes))];
        const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
        return sizes.sort((a, b) => sizeOrder.indexOf(a) - sizeOrder.indexOf(b));
    }

    getColors() {
        const colors = [...new Set(this.products.flatMap(product => product.colors))];
        return colors.sort();
    }

    getPriceRange() {
        const prices = this.products.map(product => parseFloat(product.price));
        return {
            min: Math.min(...prices),
            max: Math.max(...prices)
        };
    }

    getProductStats() {
        return {
            totalProducts: this.products.length,
            categories: this.getCategories().length,
            priceRange: this.getPriceRange(),
            availableSizes: this.getSizes(),
            availableColors: this.getColors()
        };
    }

    // Advanced filtering with multiple criteria
    advancedFilter(criteria) {
        let filtered = [...this.products];

        // Multiple categories
        if (criteria.categories && criteria.categories.length > 0) {
            filtered = filtered.filter(product => 
                criteria.categories.includes(product.category)
            );
        }

        // Multiple sizes
        if (criteria.sizes && criteria.sizes.length > 0) {
            filtered = filtered.filter(product => 
                criteria.sizes.some(size => product.sizes.includes(size))
            );
        }

        // Multiple colors
        if (criteria.colors && criteria.colors.length > 0) {
            filtered = filtered.filter(product => 
                criteria.colors.some(color => product.colors.includes(color))
            );
        }

        // Price range
        if (criteria.minPrice !== undefined || criteria.maxPrice !== undefined) {
            filtered = filtered.filter(product => {
                const price = parseFloat(product.price);
                const minCheck = criteria.minPrice === undefined || price >= criteria.minPrice;
                const maxCheck = criteria.maxPrice === undefined || price <= criteria.maxPrice;
                return minCheck && maxCheck;
            });
        }

        // Availability filter
        if (criteria.inStockOnly) {
            filtered = filtered.filter(product => product.inStock !== false);
        }

        return filtered;
    }

    // Get related products (by category)
    getRelatedProducts(productId, limit = 4) {
        const product = this.getProductById(productId);
        if (!product) return [];

        return this.products
            .filter(p => p.id !== productId && p.category === product.category)
            .slice(0, limit);
    }

    // Product recommendations based on cart items
    getRecommendations(cartItems, limit = 6) {
        if (!cartItems || cartItems.length === 0) {
            // Return popular products (highest rated or random selection)
            return this.products
                .sort(() => Math.random() - 0.5)
                .slice(0, limit);
        }

        // Get categories from cart items
        const cartCategories = [...new Set(cartItems.map(item => item.category))];
        
        // Find products from same categories not in cart
        const cartProductIds = cartItems.map(item => item.id);
        const recommendations = this.products.filter(product => 
            !cartProductIds.includes(product.id) &&
            cartCategories.includes(product.category)
        );

        // If not enough recommendations, add random products
        if (recommendations.length < limit) {
            const remainingProducts = this.products.filter(product => 
                !cartProductIds.includes(product.id) &&
                !recommendations.includes(product)
            );
            
            const shuffled = remainingProducts.sort(() => Math.random() - 0.5);
            recommendations.push(...shuffled.slice(0, limit - recommendations.length));
        }

        return recommendations.slice(0, limit);
    }

    // Search with autocomplete suggestions
    getSearchSuggestions(query, limit = 5) {
        if (!query || query.length < 2) return [];

        const searchTerm = query.toLowerCase();
        const suggestions = [];

        // Product names
        this.products.forEach(product => {
            if (product.name.toLowerCase().includes(searchTerm)) {
                suggestions.push({
                    type: 'product',
                    text: product.name,
                    id: product.id
                });
            }
        });

        // Categories
        this.getCategories().forEach(category => {
            if (category.toLowerCase().includes(searchTerm)) {
                suggestions.push({
                    type: 'category',
                    text: category,
                    value: category
                });
            }
        });

        // Colors
        this.getColors().forEach(color => {
            if (color.toLowerCase().includes(searchTerm)) {
                suggestions.push({
                    type: 'color',
                    text: color,
                    value: color
                });
            }
        });

        return suggestions.slice(0, limit);
    }

    // Export products data (for future backend integration)
    exportProducts() {
        return {
            products: this.products,
            stats: this.getProductStats(),
            timestamp: new Date().toISOString()
        };
    }
}

// Initialize product manager
const productManager = new ProductManager();

// Product utility functions
const ProductUtils = {
    formatPrice: (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(price);
    },

    getDiscountPrice: (originalPrice, discountPercent) => {
        return originalPrice * (1 - discountPercent / 100);
    },

    isOnSale: (product) => {
        return product.salePrice && product.salePrice < product.price;
    },

    getStockStatus: (product) => {
        if (product.stock === undefined) return 'In Stock';
        if (product.stock === 0) return 'Out of Stock';
        if (product.stock < 10) return 'Low Stock';
        return 'In Stock';
    },

    getStockStatusClass: (product) => {
        const status = ProductUtils.getStockStatus(product);
        switch (status) {
            case 'Out of Stock': return 'text-danger';
            case 'Low Stock': return 'text-warning';
            default: return 'text-success';
        }
    },

    validateProduct: (product) => {
        const required = ['id', 'name', 'price', 'category', 'sizes', 'colors'];
        return required.every(field => product.hasOwnProperty(field));
    },

    sanitizeProduct: (product) => {
        return {
            id: parseInt(product.id),
            name: String(product.name).trim(),
            description: String(product.description || '').trim(),
            price: parseFloat(product.price),
            salePrice: product.salePrice ? parseFloat(product.salePrice) : null,
            category: String(product.category).trim(),
            sizes: Array.isArray(product.sizes) ? product.sizes : [],
            colors: Array.isArray(product.colors) ? product.colors : [],
            stock: product.stock !== undefined ? parseInt(product.stock) : undefined,
            inStock: product.inStock !== undefined ? Boolean(product.inStock) : true
        };
    }
};

// Advanced search functionality
class AdvancedSearch {
    constructor(productManager) {
        this.productManager = productManager;
        this.searchHistory = JSON.parse(localStorage.getItem('search_history') || '[]');
    }

    search(query, filters = {}) {
        // Save to search history
        this.addToHistory(query);

        // Combine text search with filters
        let results = this.productManager.searchProducts(query);
        
        if (Object.keys(filters).length > 0) {
            results = this.productManager.advancedFilter({
                ...filters,
                products: results
            });
        }

        return results;
    }

    addToHistory(query) {
        if (!query || query.trim() === '') return;

        const trimmedQuery = query.trim().toLowerCase();
        
        // Remove if already exists
        this.searchHistory = this.searchHistory.filter(item => item !== trimmedQuery);
        
        // Add to beginning
        this.searchHistory.unshift(trimmedQuery);
        
        // Keep only last 10 searches
        this.searchHistory = this.searchHistory.slice(0, 10);
        
        // Save to localStorage
        localStorage.setItem('search_history', JSON.stringify(this.searchHistory));
    }

    getSearchHistory() {
        return this.searchHistory;
    }

    clearSearchHistory() {
        this.searchHistory = [];
        localStorage.removeItem('search_history');
    }
}

// Initialize advanced search
let advancedSearch;

document.addEventListener('DOMContentLoaded', () => {
    advancedSearch = new AdvancedSearch(productManager);
});
