const toast = document.getElementById('toast');
const cartBadge = document.querySelector('.cart-badge');
const cartItemsContainer = document.getElementById('cart-items-container');
const emptyCartMsg = document.getElementById('empty-cart-msg');
const orderTotal = document.getElementById('order-total');
const totalPriceEl = document.getElementById('total-price');
const authTrigger = document.getElementById('auth-trigger');
const authOverlay = document.getElementById('auth-overlay');
const authForm = document.getElementById('auth-form');
const authError = document.getElementById('auth-error');
const authName = document.getElementById('auth-name');
const authNameLabel = document.getElementById('auth-name-label');
const reviewForm = document.getElementById('review-form');
const reviewsList = document.getElementById('reviews-list');
const reviewsFilter = document.getElementById('reviews-filter');

let authMode = 'login';
let currentUser = null;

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

async function requestApi(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'The request could not be completed.');
  }
  return data;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function updateAuthUi() {
  const signedIn = Boolean(currentUser);
  authTrigger.hidden = signedIn;
  document.getElementById('sign-out-btn').hidden = !signedIn;
  document.getElementById('account-name').hidden = !signedIn;
  document.getElementById('account-name').textContent = signedIn ? `Hi, ${currentUser.name}` : '';
  document.getElementById('review-signin-prompt').hidden = signedIn;
  reviewForm.hidden = !signedIn;
}

function setAuthMode(mode) {
  authMode = mode;
  const registering = mode === 'register';
  document.getElementById('auth-title').textContent = registering ? 'Create account' : 'Sign in';
  document.getElementById('auth-description').textContent = registering
    ? 'Create an account to share your customer review.'
    : 'Sign in to write a customer review.';
  authName.hidden = !registering;
  authNameLabel.hidden = !registering;
  authName.required = registering;
  document.getElementById('auth-password').autocomplete = registering ? 'new-password' : 'current-password';
  document.getElementById('auth-submit').textContent = registering ? 'Create account' : 'Sign in';
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.authMode === mode);
  });
  authError.hidden = true;
  authError.textContent = '';
}

function openAuthDialog() {
  setAuthMode('login');
  authOverlay.classList.add('show');
  authOverlay.setAttribute('aria-hidden', 'false');
  document.getElementById('auth-email').focus();
}

function closeAuthDialog() {
  authOverlay.classList.remove('show');
  authOverlay.setAttribute('aria-hidden', 'true');
  authForm.reset();
  authError.hidden = true;
}

async function loadReviews() {
  reviewsList.replaceChildren();
  const loading = document.createElement('p');
  loading.className = 'reviews-empty';
  loading.textContent = 'Loading reviews…';
  reviewsList.appendChild(loading);
  const target = reviewsFilter.value;
  const query = target ? `?target=${encodeURIComponent(target)}` : '';

  try {
    const { reviews } = await requestApi(`/api/reviews${query}`);
    reviewsList.replaceChildren();
    if (reviews.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'reviews-empty';
      empty.textContent = 'No reviews yet. Be the first to share your experience!';
      reviewsList.appendChild(empty);
      return;
    }

    reviews.forEach(review => {
      const article = document.createElement('article');
      article.className = 'customer-review';
      const heading = document.createElement('div');
      heading.className = 'customer-review-heading';
      const title = document.createElement('h4');
      title.textContent = review.targetName;
      const rating = document.createElement('span');
      rating.className = 'review-rating';
      rating.textContent = `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}`;
      rating.setAttribute('aria-label', `${review.rating} out of 5 stars`);
      heading.append(title, rating);
      const comment = document.createElement('p');
      comment.textContent = review.body;
      const byline = document.createElement('p');
      byline.className = 'review-byline';
      byline.textContent = `${review.name} · ${new Date(review.createdAt).toLocaleDateString()}`;
      article.append(heading, comment, byline);
      reviewsList.appendChild(article);
    });
  } catch (error) {
    reviewsList.replaceChildren();
    const failure = document.createElement('p');
    failure.className = 'reviews-empty';
    failure.textContent = error.message;
    reviewsList.appendChild(failure);
  }
}

async function loadCurrentUser() {
  try {
    const { user } = await requestApi('/api/auth/me');
    currentUser = user;
    updateAuthUi();
  } catch (error) {
    showToast(error.message);
  }
}

authTrigger.addEventListener('click', openAuthDialog);
document.querySelector('.inline-auth-trigger').addEventListener('click', openAuthDialog);
document.getElementById('auth-close').addEventListener('click', closeAuthDialog);
authOverlay.addEventListener('click', event => {
  if (event.target === authOverlay) closeAuthDialog();
});
document.querySelectorAll('.auth-tab').forEach(tab => {
  tab.addEventListener('click', () => setAuthMode(tab.dataset.authMode));
});

authForm.addEventListener('submit', async event => {
  event.preventDefault();
  authError.hidden = true;
  const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
  const payload = {
    email: document.getElementById('auth-email').value,
    password: document.getElementById('auth-password').value
  };
  if (authMode === 'register') payload.name = authName.value;

  try {
    const { user } = await requestApi(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    currentUser = user;
    updateAuthUi();
    closeAuthDialog();
    showToast(`Signed in as ${user.name}.`);
  } catch (error) {
    authError.textContent = error.message;
    authError.hidden = false;
  }
});

document.getElementById('sign-out-btn').addEventListener('click', async () => {
  try {
    await requestApi('/api/auth/logout', { method: 'POST' });
    currentUser = null;
    updateAuthUi();
    showToast('You have signed out.');
  } catch (error) {
    showToast(error.message);
  }
});

reviewForm.addEventListener('submit', async event => {
  event.preventDefault();
  const submitButton = reviewForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    await requestApi('/api/reviews', {
      method: 'POST',
      body: JSON.stringify({
        target: document.getElementById('review-target').value,
        rating: Number(document.getElementById('review-rating').value),
        body: document.getElementById('review-text').value
      })
    });
    reviewForm.reset();
    showToast('Your review has been submitted.');
    await loadReviews();
  } catch (error) {
    showToast(error.message);
  } finally {
    submitButton.disabled = false;
  }
});

reviewsFilter.addEventListener('change', loadReviews);
Promise.all([loadCurrentUser(), loadReviews()]);
