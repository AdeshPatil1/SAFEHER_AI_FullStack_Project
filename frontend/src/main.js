
import './style.css';
import { Geolocation } from '@capacitor/geolocation';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:8080/api';

let token = localStorage.getItem('safeher_token') || '';
let currentUser = JSON.parse(localStorage.getItem('safeher_user') || 'null');
let contacts = [];
let currentLocation = null;

let pendingRegistrationEmail = '';

const app = document.querySelector('#app');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[c]));
}

function toast(message) {
  const el = document.querySelector('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3200);
}

async function apiRequest(path, options = {}, authenticated = false) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (authenticated && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers
  });

  const body = await response.json().catch(() => ({}));

  if (response.status === 401 && authenticated) {
    logout(false);
    throw new Error('Session expired. Please login again.');
  }

  if (!response.ok) {
    throw new Error(
      body.message || body.error || `Request failed (${response.status})`
    );
  }

  return body;
}

function saveSession(data) {
  token = data.token;
  currentUser = {
    userId: data.userId,
    fullName: data.fullName,
    email: data.email
  };

  localStorage.setItem('safeher_token', token);
  localStorage.setItem('safeher_user', JSON.stringify(currentUser));
}

function logout(showMessage = true) {
  token = '';
  currentUser = null;
  contacts = [];

  localStorage.removeItem('safeher_token');
  localStorage.removeItem('safeher_user');

  renderAuth();

  if (showMessage) toast('Logged out successfully.');
}

// AUTHENTICATION SCREENS
function renderAuth() {
  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#">
          <span class="brand-mark">S</span>
          <span>SAFEHER<small>SAFETY COMPANION</small></span>
        </a>
        <span class="status"><i></i> SECURE ACCESS</span>
      </header>

      <section class="hero">
        <div class="eyebrow">YOUR PERSONAL SAFETY NETWORK</div>
        <h1>Safety is not a luxury.<br><em>It is your right.</em></h1>
        <p>Sign in to access your personal safety dashboard.</p>
      </section>

      <section class="auth-layout">
        <article class="panel auth-panel">

          <div class="auth-tabs" id="auth-tabs">
            <button type="button" id="login-tab"
              class="auth-tab active">Login</button>
            <button type="button" id="register-tab"
              class="auth-tab">Create account</button>
          </div>

          <!-- LOGIN FORM -->
          <form id="login-form" class="auth-form">
            <span class="eyebrow">WELCOME BACK</span>
            <h2>Login to SAFEHER</h2>

            <label>Email address</label>
            <input id="login-email" type="email"
              placeholder="Enter your email"
              required autocomplete="email">

            <label>Password</label>
            <input id="login-password" type="password"
              placeholder="Enter your password"
              required autocomplete="current-password">

            <button class="primary" type="submit">
              Login securely
            </button>

            <p class="auth-note">
              Your safety dashboard is available after login.
            </p>
          </form>

          <!-- REGISTRATION FORM -->
          <form id="register-form" class="auth-form hidden">
            <span class="eyebrow">JOIN SAFEHER</span>
            <h2>Create your account</h2>

            <label>Full name</label>
            <input id="register-name" type="text"
              placeholder="Enter your full name"
              maxlength="100" required autocomplete="name">

            <label>Email address</label>
            <input id="register-email" type="email"
              placeholder="Enter your email"
              maxlength="190" required autocomplete="email">

            <label>Password</label>
            <input id="register-password" type="password"
              placeholder="Minimum 8 characters"
              minlength="8" maxlength="72"
              required autocomplete="new-password">

            <button class="primary" type="submit">
              Send verification OTP
            </button>

            <p class="auth-note">
              We will send a verification code to your email.
            </p>
          </form>

          <!-- OTP VERIFICATION FORM -->
          <form id="otp-form" class="auth-form hidden">
            <span class="eyebrow">EMAIL VERIFICATION</span>
            <h2>Verify your email</h2>

            <p class="auth-note" id="otp-description">
              Enter the 6-digit verification code sent to your email.
            </p>

            <label>Verification OTP</label>
            <input
              id="otp-code"
              type="text"
              inputmode="numeric"
              pattern="[0-9]{6}"
              maxlength="6"
              placeholder="Enter 6-digit OTP"
              autocomplete="one-time-code"
              required
            >

            <button class="primary" type="submit">
              Verify OTP & Create Account
            </button>

            <button
              class="secondary"
              type="button"
              id="back-register"
            >
              Back to registration
            </button>

            <p class="auth-note">
              OTP is valid for 5 minutes. Do not share it with anyone.
            </p>
          </form>

        </article>
      </section>

      <footer>
        SAFEHER &bull; Diploma Final Year Project Prototype
        <span>Designed for safer journeys</span>
      </footer>
    </div>

    <div id="toast" class="toast"></div>
  `;

  document.querySelector('#login-tab').onclick =
    () => showAuthForm('login');

  document.querySelector('#register-tab').onclick =
    () => showAuthForm('register');

  // LOGIN
  document.querySelector('#login-form').onsubmit = async e => {
    e.preventDefault();

    const button = e.target.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Logging in...';

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.querySelector('#login-email').value.trim(),
          password: document.querySelector('#login-password').value
        })
      });

      saveSession(data);
      await openDashboard();
      toast('Login successful.');

    } catch (err) {
      toast(err.message);

    } finally {
      if (button.isConnected) {
        button.disabled = false;
        button.textContent = 'Login securely';
      }
    }
  };

  // SEND REGISTRATION OTP
  document.querySelector('#register-form').onsubmit = async e => {
    e.preventDefault();

    const button = e.target.querySelector('button[type="submit"]');

    const fullName =
      document.querySelector('#register-name').value.trim();

    const email =
      document.querySelector('#register-email').value.trim();

    const password =
      document.querySelector('#register-password').value;

    button.disabled = true;
    button.textContent = 'Sending OTP...';

    try {
      await apiRequest('/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          password
        })
      });

      pendingRegistrationEmail = email;

      document.querySelector('#otp-description').textContent =
        `A verification code was sent to ${email}.`;

      showAuthForm('otp');

      document.querySelector('#otp-code').value = '';
      document.querySelector('#otp-code').focus();

      toast('Verification OTP sent to your email.');

    } catch (err) {
      toast(err.message);

    } finally {
      if (button.isConnected) {
        button.disabled = false;
        button.textContent = 'Send verification OTP';
      }
    }
  };

  // VERIFY OTP AND CREATE ACCOUNT
  document.querySelector('#otp-form').onsubmit = async e => {
    e.preventDefault();

    const button = e.target.querySelector('button[type="submit"]');

    const otp = document.querySelector('#otp-code').value.trim();

    if (!/^[0-9]{6}$/.test(otp)) {
      toast('Enter a valid 6-digit OTP.');
      return;
    }

    button.disabled = true;
    button.textContent = 'Verifying...';

    try {
      await apiRequest('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          email: pendingRegistrationEmail,
          otp
        })
      });

      pendingRegistrationEmail = '';

      renderAuth();
      showAuthForm('login');

      toast('Account created successfully. Please login.');

    } catch (err) {
      toast(err.message);

    } finally {
      if (button.isConnected) {
        button.disabled = false;
        button.textContent = 'Verify OTP & Create Account';
      }
    }
  };

  document.querySelector('#back-register').onclick = () => {
    showAuthForm('register');
  };
}

function showAuthForm(type) {
  const login = type === 'login';
  const register = type === 'register';
  const otp = type === 'otp';

  document.querySelector('#login-form')
    .classList.toggle('hidden', !login);

  document.querySelector('#register-form')
    .classList.toggle('hidden', !register);

  document.querySelector('#otp-form')
    .classList.toggle('hidden', !otp);

  document.querySelector('#auth-tabs')
    .classList.toggle('hidden', otp);

  document.querySelector('#login-tab')
    .classList.toggle('active', login);

  document.querySelector('#register-tab')
    .classList.toggle('active', register);
}

async function openDashboard() {
  renderDashboard();
  await loadContacts();
}

// DASHBOARD - EXISTING FEATURES PRESERVED
function renderDashboard() {
  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#">
          <span class="brand-mark">S</span>
          <span>SAFEHER<small>SAFETY COMPANION</small></span>
        </a>

        <div class="user-area">
          <span class="status"><i></i> SYSTEM READY</span>
          <span class="user-name">
            ${escapeHtml(currentUser?.fullName || 'User')}
          </span>
          <button id="logout" class="logout-btn">Logout</button>
        </div>
      </header>

      <main>
        <section class="hero">
          <div class="eyebrow">YOUR PERSONAL SAFETY NETWORK</div>
          <h1>Safety is not a luxury.<br><em>It is your right.</em></h1>
          <p>
            Welcome, ${escapeHtml(currentUser?.fullName || 'User')}.
            Your safety dashboard is ready.
          </p>
        </section>

        <section class="dashboard">
          <article class="sos-card">
            <div class="card-head">
              <span>EMERGENCY RESPONSE</span>
              <span class="live-pill">● READY</span>
            </div>

            <div class="sos-wrap">
              <button id="sos" class="sos-button"
                aria-label="Activate SOS">
                <span>SOS</span>
                <small>PRESS FOR HELP</small>
              </button>
            </div>

            <p class="sos-hint">
              Press to review and confirm an emergency alert.
            </p>

            <div class="sos-actions">
              <button id="locate" class="secondary">
                Get current location
              </button>
              <button id="police" class="secondary">
                Nearby police
              </button>
            </div>

            <div id="location" class="location-box">
              Location has not been requested.
            </div>
          </article>

          <aside class="side">
            <article class="panel">
              <div class="panel-title">
                <div>
                  <span class="eyebrow">YOUR SAFETY CIRCLE</span>
                  <h2>Trusted contacts</h2>
                </div>
                <span class="count" id="count">0</span>
              </div>

              <form id="contact-form" class="contact-form">
                <input id="cname" placeholder="Contact name"
                  maxlength="80" required>

                <input id="cphone" placeholder="Phone number"
                  inputmode="tel" maxlength="24" required>

                <input id="cemail"
                  placeholder="Email address (optional)"
                  type="email">

                <button class="primary" type="submit">
                  + Add contact
                </button>
              </form>

              <div id="contact-list" class="contact-list">
                <p class="empty">Loading contacts...</p>
              </div>
            </article>

            <article class="panel info-panel">
              <span class="eyebrow">EMERGENCY SERVICES · INDIA</span>
              <div class="emergency-number">112</div>

              <p>
                For immediate assistance, call India's emergency
                response number. The app will ask before opening
                the dialer.
              </p>

              <button id="call112" class="outline">Call 112</button>
            </article>
          </aside>
        </section>

        <section class="bottom-grid">
          <article class="mini">
            <span class="mini-icon">⌖</span>
            <div>
              <b>Location privacy</b>
              <p>
                Location is requested only after you tap the
                location or SOS control.
              </p>
            </div>
          </article>

          <article class="mini">
            <span class="mini-icon">◇</span>
            <div>
              <b>Alert transparency</b>
              <p>
                An accepted email request does not confirm
                recipient delivery.
              </p>
            </div>
          </article>

          <article class="mini">
            <span class="mini-icon">♡</span>
            <div>
              <b>Stay connected</b>
              <p>
                Keep trusted contacts current and test only
                with their consent.
              </p>
            </div>
          </article>
        </section>

        <footer>
          SAFEHER &bull; Diploma Final Year Project Prototype
          <span>Designed for safer journeys</span>
        </footer>
      </main>
    </div>

    <div id="modal" class="modal hidden">
      <div class="dialog">
        <div class="dialog-icon">!</div>
        <h2>Confirm emergency alert?</h2>

        <p id="modal-text">
          This will prepare an emergency alert.
        </p>

        <div class="dialog-actions">
          <button id="cancel" class="secondary">Cancel</button>
          <button id="confirm" class="danger">Confirm SOS</button>
        </div>
      </div>
    </div>

    <div id="toast" class="toast"></div>
  `;

  document.querySelector('#logout').onclick = () => logout();

  document.querySelector('#contact-form').onsubmit = addContact;

  document.querySelector('#locate').onclick = () =>
    getLocation()
      .then(() => toast('Fresh location obtained.'))
      .catch(() => {});

  document.querySelector('#police').onclick = () =>
    window.open(
      'https://www.google.com/maps/search/police+station+near+me',
      '_blank',
      'noopener'
    );

  document.querySelector('#call112').onclick = () => {
    if (confirm(
      'Open your phone dialer to call India emergency number 112?'
    )) {
      window.location.href = 'tel:112';
    }
  };

  document.querySelector('#sos').onclick = () => {
    document.querySelector('#modal-text').textContent =
      'After confirmation, SAFEHER will request a fresh location and attempt the configured backend email alert. Do not use this prototype as your only emergency channel.';

    document.querySelector('#modal').classList.remove('hidden');
  };

  document.querySelector('#cancel').onclick = () =>
    document.querySelector('#modal').classList.add('hidden');

  document.querySelector('#confirm').onclick = sendSOS;
}

async function loadContacts() {
  try {
    const data = await apiRequest(
      '/contacts',
      { method: 'GET' },
      true
    );

    contacts = Array.isArray(data)
      ? data
      : (data.contacts || []);

    renderContacts();

  } catch (err) {
    const list = document.querySelector('#contact-list');

    if (list) {
      list.innerHTML =
        `<p class="empty">${escapeHtml(err.message)}</p>`;
    }
  }
}

function renderContacts() {
  const count = document.querySelector('#count');
  const list = document.querySelector('#contact-list');

  if (!count || !list) return;

  count.textContent = contacts.length;

  list.innerHTML = contacts.length
    ? contacts.map(c => {
        const name = c.contactName || '';
        const phone = c.phoneNumber || '';
        const email = c.emailAddress || '';

        return `
          <div class="contact">
            <div class="avatar">
              ${escapeHtml(name.slice(0, 1).toUpperCase())}
            </div>

            <div class="contact-meta">
              <b>${escapeHtml(name)}</b>
              <small>
                ${escapeHtml(phone)}
                ${email ? ' · ' + escapeHtml(email) : ''}
              </small>
            </div>

            <button class="remove"
              data-id="${Number(c.id)}"
              aria-label="Remove contact">×</button>
          </div>
        `;
      }).join('')
    : '<p class="empty">No trusted contacts added yet.</p>';

  list.querySelectorAll('.remove').forEach(button => {
    button.onclick = () =>
      deleteContact(Number(button.dataset.id));
  });
}

async function addContact(event) {
  event.preventDefault();

  const name = document.querySelector('#cname').value.trim();
  const phone = document.querySelector('#cphone').value.trim();
  const email = document.querySelector('#cemail').value.trim();

  if (!/^[+0-9 ()-]{7,24}$/.test(phone)) {
    toast('Enter a valid phone number.');
    return;
  }

  const button = event.target.querySelector(
    'button[type="submit"]'
  );

  button.disabled = true;

  try {
    await apiRequest('/contacts', {
      method: 'POST',
      body: JSON.stringify({
        contactName: name,
        phoneNumber: phone,
        emailAddress: email || null
      })
    }, true);

    event.target.reset();

    await loadContacts();

    toast('Contact saved to your account.');

  } catch (err) {
    toast(err.message);

  } finally {
    button.disabled = false;
  }
}

async function deleteContact(id) {
  if (!confirm('Are you sure you want to delete this contact?')) {
    return;
  }

  try {
    await apiRequest(
      `/contacts/${id}`,
      { method: 'DELETE' },
      true
    );

    await loadContacts();

    toast('Contact deleted.');

  } catch (err) {
    toast(err.message);
  }
}

async function getLocation() {
  const box = document.querySelector('#location');

  if (box) {
    box.textContent = 'Requesting location permission...';
  }

  try {
    const permission = await Geolocation.requestPermissions();

    if (
      permission.location !== 'granted' &&
      permission.coarseLocation !== 'granted'
    ) {
      throw new Error('Location permission was not granted.');
    }

    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    });

    const age = Date.now() - position.timestamp;

    if (age > 30000) {
      throw new Error(
        'Location result is too old. Please try again.'
      );
    }

    currentLocation = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      timestamp: position.timestamp
    };

    const maps =
      `https://www.google.com/maps?q=${position.coords.latitude},${position.coords.longitude}`;

    if (box) {
      box.innerHTML = `
        <b>Location acquired</b><br>
        ${position.coords.latitude.toFixed(6)},
        ${position.coords.longitude.toFixed(6)}<br>

        Accuracy: ±${Math.round(position.coords.accuracy)} m ·
        ${new Date(position.timestamp).toLocaleTimeString()}<br>

        <a href="${maps}" target="_blank" rel="noopener">
          Open in Google Maps →
        </a>
      `;
    }

    return currentLocation;

  } catch (err) {
    currentLocation = null;

    if (box) {
      box.textContent =
        `Location unavailable: ${err.message}`;
    }

    throw err;
  }
}

async function sendSOS() {
  document.querySelector('#modal').classList.add('hidden');

  try {
    const location = await getLocation();

    const mapsUrl =
      `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;

    const result = await apiRequest('/alerts/email', {
      method: 'POST',
      body: JSON.stringify({
        ...location,
        mapsUrl,
        triggerMethod: 'MANUAL_SOS'
      })
    });

    toast(
      result.message ||
      'Email request accepted. Delivery is not confirmed.'
    );

  } catch (err) {
    toast(`Alert not confirmed: ${err.message}`);
  }
}

// START APP
async function startApp() {
  if (!token || !currentUser) {
    renderAuth();
    return;
  }

  try {
    await openDashboard();

  } catch {
    logout(false);
  }
}

startApp();
