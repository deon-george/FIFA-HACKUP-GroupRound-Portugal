const toast = document.getElementById('toast');
const cartBadge = document.querySelector('.cart-badge');
const cartItemsContainer = document.getElementById('cart-items-container');
const emptyCartMsg = document.getElementById('empty-cart-msg');
const orderTotal = document.getElementById('order-total');
const totalPriceEl = document.getElementById('total-price');

let cartItems = [];

// Initialize Order Details on Load
function initOrderDetails() {
  const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
  document.getElementById('order-id').innerText = orderId;
  
  const date = new Date();
  date.setDate(date.getDate() + 5); // Est. delivery 5 days from today
  const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
  document.getElementById('delivery-date').innerText = date.toLocaleDateString('en-US', options);
}

initOrderDetails();

function updateCartSummary() {
  cartItemsContainer.innerHTML = '';
  let total = 0;

  if (cartItems.length === 0) {
    emptyCartMsg.style.display = 'block';
    orderTotal.style.display = 'none';
    return;
  }

  emptyCartMsg.style.display = 'none';
  orderTotal.style.display = 'block';

  cartItems.forEach(item => {
    // Add to total
    const priceNum = parseInt(item.price.replace(/[^0-9]/g, ''), 10);
    total += priceNum;

    // Create item element
    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';
    itemEl.innerHTML = `
      <img src="${item.imgSrc}" alt="${item.name}">
      <div class="cart-item-details">
        <h4>${item.name}</h4>
        <p>Size: ${item.size}</p>
        <p><strong>${item.price}</strong></p>
      </div>
    `;
    cartItemsContainer.appendChild(itemEl);
  });

  totalPriceEl.innerText = `₹${total.toLocaleString('en-IN')}`;
}

document.querySelectorAll('.card').forEach(card => {
  // Handle size selection
  const sizeBtns = card.querySelectorAll('.size-btn');
  sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all buttons in this card
      sizeBtns.forEach(b => b.classList.remove('active'));
      // Add active to clicked button
      btn.classList.add('active');
    });
  });

  // Handle Add to Cart
  const addBtn = card.querySelector('.add-to-cart-btn');
  addBtn.onclick = () => {
    const activeSize = card.querySelector('.size-btn.active');
    const size = activeSize ? activeSize.textContent : 'M';
    
    const name = card.dataset.name;
    const price = card.querySelector('.price').innerText;
    const imgSrc = card.querySelector('.img-wrapper img').src;

    // Add to cart array
    cartItems.push({ name, size, price, imgSrc });
    updateCartSummary();

    // Update Cart Badge
    cartBadge.textContent = cartItems.length;

    // Show Toast
    toast.textContent = `✓ ${name} (Size: ${size}) added to your shopping bag!`;
    toast.classList.add('show');
    
    // Hide toast after 2.5s
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  };
});

// --- NEW CODE ADDED BELOW TO HANDLE ORDER CONFIRMATION POPUP ---

const orderForm = document.getElementById('order-form');
const orderPopup = document.getElementById('order-popup');
const closePopupBtn = document.getElementById('close-popup-btn');

orderForm.addEventListener('submit', function(e) {
  e.preventDefault(); // Prevent traditional form submission behavior

  // Check if the cart is empty before completing order setup
  if (cartItems.length === 0) {
    toast.textContent = "⚠ Your shopping cart is empty! Add items before checking out.";
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
    return;
  }

  // Populate dynamic textual information fields on popup template
  document.getElementById('popup-order-id').innerText = document.getElementById('order-id').innerText;
  document.getElementById('popup-delivery-date').innerText = document.getElementById('delivery-date').innerText;

  // Make popup block viewport container visible
  orderPopup.classList.add('show');
});

closePopupBtn.addEventListener('click', function() {
  // Hide active popup layout structure window container
  orderPopup.classList.remove('show');

  // Reset transactional states cleanly
  cartItems = [];
  updateCartSummary();
  cartBadge.textContent = '0';
  orderForm.reset();
  
  // Reinitialize structural state identifiers for upcoming context configurations
  initOrderDetails();
});
