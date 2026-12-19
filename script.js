// =================================
// 1. PRODUCT DATA
// =================================

const products = [

    {
        id: 1,
        name: "Wireless Headphones",
        price: 1499,
        category: "Electronics",
        image: "🎧"
    },

    {
        id: 2,
        name: "Smart Watch",
        price: 1999,
        category: "Electronics",
        image: "⌚"
    },

    {
        id: 3,
        name: "Running Shoes",
        price: 1299,
        category: "Fashion",
        image: "👟"
    },

    {
        id: 4,
        name: "Backpack",
        price: 899,
        category: "Accessories",
        image: "🎒"
    },

    {
        id: 5,
        name: "Sunglasses",
        price: 599,
        category: "Fashion",
        image: "🕶️"
    },

    {
        id: 6,
        name: "Digital Camera",
        price: 4999,
        category: "Electronics",
        image: "📷"
    },

    {
        id: 7,
        name: "Water Bottle",
        price: 299,
        category: "Accessories",
        image: "🧴"
    },

    {
        id: 8,
        name: "Desk Lamp",
        price: 699,
        category: "Home",
        image: "💡"
    }

];


// =================================
// 2. CART DATA
// =================================

let cart = {};

try {

    const savedCart = JSON.parse(
        localStorage.getItem("cart") || "{}"
    );

    if (
        savedCart &&
        typeof savedCart === "object" &&
        !Array.isArray(savedCart)
    ) {

        cart = savedCart;

    }

} catch (error) {

    cart = {};

}


// =================================
// 3. FORMAT CURRENCY
// =================================

function formatMoney(amount) {

    return amount.toLocaleString("en-IN", {

        style: "currency",

        currency: "INR",

        maximumFractionDigits: 0

    });

}


// =================================
// 4. RENDER PRODUCTS
// =================================

function renderProducts() {

    const productList = document.getElementById(
        "product-list"
    );

    productList.innerHTML = products.map(product => `

        <div class="product-card">

            <div class="product-image">

                ${product.image}

            </div>

            <div class="product-info">

                <span class="category">

                    ${product.category}

                </span>

                <h3>${product.name}</h3>

                <p class="price">

                    ${formatMoney(product.price)}

                </p>

                <button
                    class="add-btn"
                    data-id="${product.id}"
                >

                    Add to Cart +

                </button>

            </div>

        </div>

    `).join("");

}


// =================================
// 5. ADD TO CART
// =================================

function addToCart(id) {

    const product = products.find(
        item => item.id === Number(id)
    );

    if (!product) return;

    cart[id] = (cart[id] || 0) + 1;

    saveCart();

}


// =================================
// 6. CHANGE QUANTITY
// =================================

function changeQuantity(id, delta) {

    if (!cart[id]) return;

    cart[id] += delta;

    if (cart[id] <= 0) {

        delete cart[id];

    }

    saveCart();

}


// =================================
// 7. REMOVE ITEM
// =================================

function removeItem(id) {

    delete cart[id];

    saveCart();

}


// =================================
// 8. CALCULATE TOTALS
// =================================

function calculateTotals() {

    const subtotal = Object.keys(cart).reduce(
        (sum, id) => {

            const product = products.find(
                item => item.id === Number(id)
            );

            if (!product) return sum;

            return sum + product.price * cart[id];

        },
        0
    );

    const delivery = subtotal > 0 && subtotal < 500
        ? 40
        : 0;

    const total = subtotal + delivery;

    return {
        subtotal,
        delivery,
        total
    };

}


// =================================
// 9. RENDER CART
// =================================

function renderCart() {

    const cartItems = document.getElementById(
        "cart-items"
    );

    const cartCount = document.getElementById(
        "cart-count"
    );

    const items = Object.keys(cart);

    // Remove invalid product IDs

    items.forEach(id => {

        const product = products.find(
            item => item.id === Number(id)
        );

        if (
            !product ||
            !Number.isInteger(cart[id]) ||
            cart[id] <= 0
        ) {

            delete cart[id];

        }

    });

    const validItems = Object.keys(cart);

    // Calculate total item count

    const count = validItems.reduce(
        (sum, id) => sum + cart[id],
        0
    );

    cartCount.textContent = count;


    // Empty cart message

    if (validItems.length === 0) {

        cartItems.innerHTML = `

            <div class="empty-cart">

                <span>🛒</span>

                <h3>Your cart is empty!</h3>

                <p>Add some products to get started.</p>

            </div>

        `;

    } else {

        cartItems.innerHTML = validItems.map(id => {

            const product = products.find(
                item => item.id === Number(id)
            );

            const quantity = cart[id];

            const lineTotal = product.price * quantity;

            return `

                <div class="cart-item">

                    <div class="cart-emoji">

                        ${product.image}

                    </div>

                    <div>

                        <h4>${product.name}</h4>

                        <p>
                            ${formatMoney(product.price)}
                        </p>

                        <div class="quantity-controls">

                            <button data-action="decrease"
                                data-id="${id}">−</button>

                            <span>${quantity}</span>

                            <button data-action="increase"
                                data-id="${id}">+</button>

                        </div>

                        <button
                            class="remove-btn"
                            data-action="remove"
                            data-id="${id}"
                        >

                            Remove

                        </button>

                    </div>

                    <div class="line-total">

                        ${formatMoney(lineTotal)}

                    </div>

                </div>

            `;

        }).join("");

    }


    // Update summary

    const totals = calculateTotals();

    document.getElementById("subtotal").textContent =
        formatMoney(totals.subtotal);

    document.getElementById("delivery").textContent =
        formatMoney(totals.delivery);

    document.getElementById("grand-total").textContent =
        formatMoney(totals.total);

    document.getElementById("checkout-btn").disabled =
        validItems.length === 0;

}


// =================================
// 10. SAVE CART
// =================================

function saveCart() {

    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );

    renderCart();

}


// =================================
// 11. CHECKOUT MODAL
// =================================

const checkoutModal = document.getElementById(
    "checkout-modal"
);

document.getElementById("checkout-btn").addEventListener(
    "click",
    function () {

        const totals = calculateTotals();

        const orderDetails = document.getElementById(
            "order-details"
        );

        orderDetails.innerHTML = Object.keys(cart).map(id => {

            const product = products.find(
                item => item.id === Number(id)
            );

            if (!product) return "";

            return `

                <div class="order-row">

                    <span>
                        ${product.name} × ${cart[id]}
                    </span>

                    <strong>
                        ${formatMoney(product.price * cart[id])}
                    </strong>

                </div>

            `;

        }).join("");

        document.getElementById("modal-total").textContent =
            formatMoney(totals.total);

        checkoutModal.showModal();

    }
);


// Close modal

document.getElementById("close-modal").addEventListener(
    "click",
    function () {

        checkoutModal.close();

    }
);


// Finish demonstration

document.getElementById("finish-order").addEventListener(
    "click",
    function () {

        cart = {};

        saveCart();

        checkoutModal.close();

        alert("Demo completed successfully!");

    }
);


// =================================
// 12. EVENT LISTENERS
// =================================

// Add products

document.getElementById("product-list").addEventListener(
    "click",
    function (event) {

        const button = event.target.closest("[data-id]");

        if (!button) return;

        addToCart(button.dataset.id);

    }
);


// Cart quantity and remove buttons

document.getElementById("cart-items").addEventListener(
    "click",
    function (event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = button.dataset.id;

        const action = button.dataset.action;

        if (action === "increase") {

            changeQuantity(id, 1);

        }

        else if (action === "decrease") {

            changeQuantity(id, -1);

        }

        else if (action === "remove") {

            removeItem(id);

        }

    }
);


// Scroll to cart

function scrollToCart() {

    document.getElementById("cart").scrollIntoView({

        behavior: "smooth"

    });

}


// =================================
// 13. INITIALIZE WEBSITE
// =================================

renderProducts();

renderCart();