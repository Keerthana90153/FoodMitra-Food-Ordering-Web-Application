function initializeAccountMenu() {
    const accountMenu = document.getElementById("accountMenu");
    const profileNav = document.getElementById("profileNav");
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (currentUser) {
        // User is logged in - show Profile in navbar and update dropdown
        profileNav.style.display = "flex";
        
        accountMenu.innerHTML = `
            <li><a class="dropdown-item" href="profile.html">👤 Profile</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="#" onclick="logout()">🚪 Logout</a></li>
        `;
    } else {
        // User is not logged in - hide profile and show login/register
        profileNav.style.display = "none";
        
        accountMenu.innerHTML = `
            <li><a class="dropdown-item" href="login.html">Login</a></li>
            <li><a class="dropdown-item" href="register.html">Register</a></li>
        `;
    }
}

function logout() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem("currentUser");
        initializeAccountMenu(); // Refresh the menu
        alert("You have been logged out successfully!");
    }
}

document.addEventListener("DOMContentLoaded", function () {

    // Initialize account menu based on login status
    initializeAccountMenu();

    let cart = [];
    let cartCount = 0;

    const buttons = document.querySelectorAll(".card button");

    buttons.forEach(function (button) {
        button.addEventListener("click", function (e) {
            e.preventDefault();

            const card = this.closest(".card");
            const name = card.querySelector(".card-title").innerText;
            const priceText = card.querySelector(".card-text").innerText;
            const price = parseInt(priceText.replace("Price:", "").trim());

            // Check if item already exists in cart
            const existingItem = cart.find(item => item.name === name);

            if (existingItem) {
                existingItem.quantity++;
                existingItem.totalPrice = existingItem.price * existingItem.quantity;
            } else {
                const item = {
                    name: name,
                    price: price,
                    quantity: 1,
                    totalPrice: price
                };
                cart.push(item);
            }

            cartCount++;
            document.getElementById("cart-count").innerText = cartCount;

            // Update floating checkout button
            document.getElementById("floating-cart-count").innerText = cartCount;
            const floatingBtn = document.getElementById("floatingCheckout");
            if (cartCount > 0) {
                floatingBtn.classList.add("show");
            }

            // Show success animation
            const btn = this;
            const originalText = btn.innerText;
            btn.innerText = "✅ Added!";
            btn.style.backgroundColor = "#28a745";
            setTimeout(() => {
                btn.innerText = originalText;
                btn.style.backgroundColor = "#c1121f";
            }, 1500);
        });
    });


    // When Modal Opens → Show Order Items
    const orderModal = document.getElementById("orderModal");

    orderModal.addEventListener("show.bs.modal", function () {
        const orderList = document.getElementById("order-list");
        const totalPriceElement = document.getElementById("total-price");

        orderList.innerHTML = "";
        let total = 0;

        if (cart.length === 0) {
            orderList.innerHTML = "<li class='list-group-item text-center text-muted'>Your cart is empty! Add items to continue.</li>";
            totalPriceElement.innerText = 0;
            return;
        }

        cart.forEach(function (item, index) {
            total += item.totalPrice;

            const li = document.createElement("li");
            li.classList.add("list-group-item", "d-flex", "justify-content-between", "align-items-center");
            li.innerHTML = `
                <div>
                    <strong>${item.name}</strong>
                    <br>
                    <small class="text-muted">₹${item.price} each</small>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <button class="btn btn-sm btn-outline-danger qty-btn" data-action="decrease" data-index="${index}">−</button>
                    <span class="qty-display" style="min-width: 25px; text-align: center;">${item.quantity}</span>
                    <button class="btn btn-sm btn-outline-success qty-btn" data-action="increase" data-index="${index}">+</button>
                    <strong style="margin-left: 15px; min-width: 60px; text-align: right;">₹${item.totalPrice}</strong>
                    <button class="btn btn-sm btn-outline-danger remove-btn" data-index="${index}" style="margin-left: 10px;">🗑️</button>
                </div>
            `;
            orderList.appendChild(li);
        });

        // Add quantity control listeners
        document.querySelectorAll(".qty-btn").forEach(btn => {
            btn.addEventListener("click", function () {
                const index = this.getAttribute("data-index");
                const action = this.getAttribute("data-action");

                if (action === "increase") {
                    cart[index].quantity++;
                    cart[index].totalPrice = cart[index].price * cart[index].quantity;
                    cartCount++;
                } else if (action === "decrease") {
                    if (cart[index].quantity > 1) {
                        cart[index].quantity--;
                        cart[index].totalPrice = cart[index].price * cart[index].quantity;
                        cartCount--;
                    }
                }

                document.getElementById("cart-count").innerText = cartCount;
                document.getElementById("floating-cart-count").innerText = cartCount;
                orderModal.dispatchEvent(new Event("show.bs.modal"));
            });
        });

        // Add remove button listeners
        document.querySelectorAll(".remove-btn").forEach(btn => {
            btn.addEventListener("click", function () {
                const index = this.getAttribute("data-index");
                cartCount -= cart[index].quantity;
                cart.splice(index, 1);
                document.getElementById("cart-count").innerText = cartCount;
                document.getElementById("floating-cart-count").innerText = cartCount;
                
                // Hide floating button if cart is empty
                const floatingBtn = document.getElementById("floatingCheckout");
                if (cartCount === 0) {
                    floatingBtn.classList.remove("show");
                }
                
                orderModal.dispatchEvent(new Event("show.bs.modal"));
            });
        });

        totalPriceElement.innerText = total;

        // Initialize payment method selection
        const codOption = document.querySelector('.payment-option[data-method="cod"]');
        if (codOption) {
            paymentOptions.forEach(opt => opt.classList.remove('selected'));
            codOption.classList.add('selected');
            document.getElementById('cod').checked = true;
            cardDetails.style.display = 'none';
            upiDetails.style.display = 'none';
            walletDetails.style.display = 'none';
        }
    });


    // Confirm Order
    document.getElementById("confirmOrder").addEventListener("click", function () {
        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        // Validate delivery details
        const name = document.getElementById("customerName").value.trim();
        const phone = document.getElementById("customerPhone").value.trim();
        const address = document.getElementById("customerAddress").value.trim();
        const city = document.getElementById("customerCity").value.trim();
        const pincode = document.getElementById("customerPincode").value.trim();

        if (!name || !phone || !address || !city || !pincode) {
            alert("⚠️ Please fill in all delivery details!");
            return;
        }

        if (phone.length < 10) {
            alert("⚠️ Please enter a valid phone number!");
            return;
        }

        // Get selected payment method
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
        if (!paymentMethod) {
            alert("⚠️ Please select a payment method!");
            return;
        }

        const selectedPayment = paymentMethod.value;
        let paymentDetails = {};

        // Validate payment details based on method
        if (selectedPayment === 'card') {
            const cardNumber = document.getElementById('cardNumber').value.trim();
            const cardExpiry = document.getElementById('cardExpiry').value.trim();
            const cardCVV = document.getElementById('cardCVV').value.trim();
            const cardName = document.getElementById('cardName').value.trim();

            if (!cardNumber || !cardExpiry || !cardCVV || !cardName) {
                alert("⚠️ Please fill in all card details!");
                return;
            }

            if (cardNumber.length < 16) {
                alert("⚠️ Please enter a valid card number!");
                return;
            }

            paymentDetails = {
                method: 'Credit/Debit Card',
                cardNumber: '**** **** **** ' + cardNumber.slice(-4),
                cardExpiry: cardExpiry,
                cardName: cardName
            };
        } else if (selectedPayment === 'upi') {
            const upiId = document.getElementById('upiId').value.trim();
            if (!upiId) {
                alert("⚠️ Please enter your UPI ID!");
                return;
            }
            paymentDetails = {
                method: 'UPI',
                upiId: upiId
            };
        } else if (selectedPayment === 'wallet') {
            const walletType = document.getElementById('walletType').value;
            const walletNumber = document.getElementById('walletNumber').value.trim();
            if (!walletType || !walletNumber) {
                alert("⚠️ Please fill in all wallet details!");
                return;
            }
            paymentDetails = {
                method: 'Digital Wallet',
                walletType: walletType,
                walletNumber: walletNumber
            };
        } else {
            paymentDetails = {
                method: 'Cash on Delivery'
            };
        }

        // Process payment (simulated)
        let paymentSuccess = true;
        if (selectedPayment !== 'cod') {
            // Simulate payment processing
            alert(`🔄 Processing ${paymentDetails.method} payment...`);
            
            // Simulate processing delay
            setTimeout(() => {
                paymentSuccess = confirm(`✅ Payment of ₹${total} via ${paymentDetails.method} was successful!\n\nClick OK to confirm your order.`);
                
                if (paymentSuccess) {
                    completeOrder(name, phone, address, city, pincode, paymentDetails);
                }
            }, 2000);
        } else {
            completeOrder(name, phone, address, city, pincode, paymentDetails);
        }
    });

    // Complete Order Function
    function completeOrder(name, phone, address, city, pincode, paymentDetails) {
        // Build order summary
        let orderSummary = "🎉 ORDER CONFIRMED!\n\n";
        orderSummary += `📦 Items Ordered:\n`;
        let total = 0;
        cart.forEach(item => {
            orderSummary += `- ${item.name} × ${item.quantity} = ₹${item.totalPrice}\n`;
            total += item.totalPrice;
        });
        orderSummary += `\n💰 Total Amount: ₹${total}\n`;
        orderSummary += `\n💳 Payment Method: ${paymentDetails.method}\n`;
        orderSummary += `\n📍 Delivery Address:\n${name}\n${phone}\n${address}\n${city} - ${pincode}\n`;
        orderSummary += `\n✅ Your order will be delivered in 30-45 minutes!`;

        alert(orderSummary);

        // Save order to localStorage
        const orderRecord = {
            orderId: Math.floor(Math.random() * 1000000),
            timestamp: new Date().toLocaleString(),
            customerName: name,
            customerPhone: phone,
            customerAddress: address,
            customerCity: city,
            customerPincode: pincode,
            paymentMethod: paymentDetails,
            items: cart.map(item => ({
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                totalPrice: item.totalPrice
            })),
            totalAmount: total,
            status: "Confirmed"
        };

        let orders = JSON.parse(localStorage.getItem("foodOrders")) || [];
        orders.unshift(orderRecord);
        localStorage.setItem("foodOrders", JSON.stringify(orders));

        // Clear Cart and Form
        cart = [];
        cartCount = 0;
        document.getElementById("cart-count").innerText = 0;
        document.getElementById("floating-cart-count").innerText = 0;
        document.getElementById("floatingCheckout").classList.remove("show");
        document.getElementById("deliveryForm").reset();
        
        // Clear payment forms
        document.getElementById('cardNumber').value = '';
        document.getElementById('cardExpiry').value = '';
        document.getElementById('cardCVV').value = '';
        document.getElementById('cardName').value = '';
        document.getElementById('upiId').value = '';
        document.getElementById('walletType').value = '';
        document.getElementById('walletNumber').value = '';
        
        // Reset payment method to COD
        document.getElementById('cod').checked = true;
        cardDetails.style.display = 'none';
        upiDetails.style.display = 'none';
        walletDetails.style.display = 'none';
        paymentOptions.forEach(opt => opt.classList.remove('selected'));
        document.querySelector('.payment-option[data-method="cod"]').classList.add('selected');
        
        document.getElementById("order-list").innerHTML = "";
        document.getElementById("total-price").innerText = 0;

        // Refresh orders display
        displayOrders();

        const modal = bootstrap.Modal.getInstance(orderModal);
        modal.hide();
    }

    // Display Orders Function
    function displayOrders() {
        const ordersContainer = document.getElementById("ordersContainer");
        const orders = JSON.parse(localStorage.getItem("foodOrders")) || [];

        if (orders.length === 0) {
            ordersContainer.innerHTML = '<div class="col-12 text-center"><p class="text-muted fs-5">No orders yet. Start ordering delicious food now! 🍔</p></div>';
            return;
        }

        ordersContainer.innerHTML = "";
        orders.forEach((order, index) => {
            const orderCard = document.createElement("div");
            orderCard.className = "col-md-6 col-lg-4 mb-4";
            
            let itemsHTML = order.items.map(item => 
                `<li class="list-group-item d-flex justify-content-between">
                    <span>${item.name} × ${item.quantity}</span>
                    <strong>₹${item.totalPrice}</strong>
                </li>`
            ).join("");

            orderCard.innerHTML = `
                <div class="card h-100 rounded-4 shadow-sm border-0">
                    <div style="background: linear-gradient(135deg, #c1121f, #d74851); color: white; padding: 15px; border-radius: 15px 15px 0 0;">
                        <h6 class="fw-bold mb-1">🧾 Order #${order.orderId}</h6>
                        <small>${order.timestamp}</small>
                    </div>
                    <div class="card-body">
                        <h6 class="fw-bold mb-2">📦 Items:</h6>
                        <ul class="list-group list-group-flush mb-3">
                            ${itemsHTML}
                        </ul>
                        
                        <hr>
                        
                        <h6 class="fw-bold mb-2">📍 Delivery To:</h6>
                        <p class="small mb-1"><strong>${order.customerName}</strong></p>
                        <p class="small mb-1">${order.customerPhone}</p>
                        <p class="small text-muted">${order.customerAddress}, ${order.customerCity} - ${order.customerPincode}</p>
                        
                        <h6 class="fw-bold mb-2">💳 Payment:</h6>
                        <p class="small mb-1">${order.paymentMethod ? order.paymentMethod.method : 'Cash on Delivery'}</p>
                        
                        <hr>
                        
                        <div class="d-flex justify-content-between align-items-center">
                            <h6 class="fw-bold">Total: ₹${order.totalAmount}</h6>
                            <span class="badge bg-success">${order.status}</span>
                        </div>
                    </div>
                </div>
            `;
            ordersContainer.appendChild(orderCard);
        });
    }

    // Load orders on page load
    displayOrders();


    // Payment Method Handling
    const paymentOptions = document.querySelectorAll('.payment-option');
    const cardDetails = document.getElementById('cardDetails');
    const upiDetails = document.getElementById('upiDetails');
    const walletDetails = document.getElementById('walletDetails');

    paymentOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected class from all options
            paymentOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            this.classList.add('selected');
            
            // Check the radio button
            const radio = this.querySelector('input[type="radio"]');
            radio.checked = true;
            
            // Show/hide payment details based on selection
            const method = this.getAttribute('data-method');
            
            // Hide all details first
            cardDetails.style.display = 'none';
            upiDetails.style.display = 'none';
            walletDetails.style.display = 'none';
            
            // Show relevant details
            if (method === 'card') {
                cardDetails.style.display = 'block';
            } else if (method === 'upi') {
                upiDetails.style.display = 'block';
            } else if (method === 'wallet') {
                walletDetails.style.display = 'block';
            }
        });
    });

    // Payment input formatting
    document.getElementById('cardNumber').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        let formattedValue = '';
        for (let i = 0; i < value.length; i++) {
            if (i > 0 && i % 4 === 0) {
                formattedValue += ' ';
            }
            formattedValue += value[i];
        }
        e.target.value = formattedValue;
    });

    document.getElementById('cardExpiry').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    });

    document.getElementById('cardCVV').addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });

    // Load orders on page load
    displayOrders();
});

function searchFood(){

let input = document.getElementById("searchInput").value.toLowerCase();

let cards = document.querySelectorAll(".card");

cards.forEach(function(card){

let title = card.querySelector(".card-title").textContent.toLowerCase();

if(title.includes(input)){
card.closest(".col").style.display = "block";
}else{
card.closest(".col").style.display = "none";
}

});

}

