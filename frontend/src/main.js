import './style.css';
import { Geolocation } from '@capacitor/geolocation';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:8080/api';
let currentLocation = null;
let contacts = JSON.parse(localStorage.getItem('safeher_contacts') || '[]');

document.querySelector('#app').innerHTML = `
<div class="shell">
  <header class="topbar">
    <a class="brand" href="#"><span class="brand-mark">S</span><span>SAFEHER<small>SAFETY COMPANION</small></span></a>
    <span class="status"><i></i> SYSTEM READY</span>
  </header>
  <main>
    <section class="hero">
      <div class="eyebrow">YOUR PERSONAL SAFETY NETWORK</div>
      <h1>Safety is not a luxury.<br><em>It is your right.</em></h1>
      <p>One tap connects your trusted circle with your emergency location.</p>
    </section>
    <section class="dashboard">
      <article class="sos-card">
        <div class="card-head"><span>EMERGENCY RESPONSE</span><span class="live-pill">● READY</span></div>
        <div class="sos-wrap"><button id="sos" class="sos-button" aria-label="Activate SOS"><span>SOS</span><small>PRESS FOR HELP</small></button></div>
        <p class="sos-hint">Press to review and confirm an emergency alert.</p>
        <div class="sos-actions">
          <button id="locate" class="secondary">◎ Get current location</button>
          <button id="police" class="secondary">⌖ Nearby police</button>
        </div>
        <div id="location" class="location-box">Location has not been requested.</div>
      </article>
      <aside class="side">
        <article class="panel">
          <div class="panel-title"><div><span class="eyebrow">YOUR SAFETY CIRCLE</span><h2>Trusted contacts</h2></div><span class="count" id="count">0</span></div>
          <form id="contact-form" class="contact-form">
            <input id="cname" placeholder="Contact name" maxlength="80" required />
            <input id="cphone" placeholder="Phone number" inputmode="tel" maxlength="20" required />
            <input id="cemail" placeholder="Email address (optional)" type="email" />
            <button class="primary" type="submit">+ Add contact</button>
          </form>
          <div id="contact-list" class="contact-list"></div>
        </article>
        <article class="panel info-panel">
          <span class="eyebrow">EMERGENCY SERVICES · INDIA</span>
          <div class="emergency-number">112</div>
          <p>For immediate assistance, call India's emergency response number. The app will ask before opening the dialer.</p>
          <button id="call112" class="outline">Call 112</button>
        </article>
      </aside>
    </section>
    <section class="bottom-grid">
      <article class="mini"><span class="mini-icon">⌖</span><div><b>Location privacy</b><p>Location is requested only after you tap the location or SOS control.</p></div></article>
      <article class="mini"><span class="mini-icon">◇</span><div><b>Alert transparency</b><p>Delivery status must come from the service provider; a request is not proof of delivery.</p></div></article>
      <article class="mini"><span class="mini-icon">♡</span><div><b>Stay connected</b><p>Keep trusted contacts current and test only with their consent.</p></div></article>
    </section>
    <footer>SAFEHER • Diploma Final Year Project Prototype <span>Designed for safer journeys</span></footer>
  </main>
</div>
<div id="modal" class="modal hidden"><div class="dialog"><div class="dialog-icon">!</div><h2>Confirm emergency alert?</h2><p id="modal-text">This will prepare an emergency alert.</p><div class="dialog-actions"><button id="cancel" class="secondary">Cancel</button><button id="confirm" class="danger">Confirm SOS</button></div></div></div>
<div id="toast" class="toast"></div>
`;

function toast(msg) {
  const el = document.querySelector('#toast');
  el.textContent = msg; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3200);
}
function renderContacts() {
  document.querySelector('#count').textContent = contacts.length;
  document.querySelector('#contact-list').innerHTML = contacts.length ? contacts.map((c,i) =>
    `<div class="contact"><div class="avatar">${escapeHtml(c.name.slice(0,1).toUpperCase())}</div><div class="contact-meta"><b>${escapeHtml(c.name)}</b><small>${escapeHtml(c.phone)}${c.email ? ' · '+escapeHtml(c.email) : ''}</small></div><button class="remove" data-i="${i}" aria-label="Remove ${escapeHtml(c.name)}">×</button></div>`
  ).join('') : '<p class="empty">No trusted contacts added yet.</p>';
  document.querySelectorAll('.remove').forEach(b => b.onclick = () => { contacts.splice(Number(b.dataset.i),1); saveContacts(); });
}
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function saveContacts() { localStorage.setItem('safeher_contacts', JSON.stringify(contacts)); renderContacts(); }

document.querySelector('#contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.querySelector('#cname').value.trim();
  const phone = document.querySelector('#cphone').value.trim();
  const email = document.querySelector('#cemail').value.trim();
  if (!/^[+0-9 ()-]{7,20}$/.test(phone)) return toast('Enter a valid phone number.');
  contacts.push({name,phone,email}); saveContacts(); e.target.reset(); toast('Contact saved on this device.');
});
renderContacts();

async function getLocation() {
  const box = document.querySelector('#location');
  box.textContent = 'Requesting location permission…';
  try {
    const perm = await Geolocation.requestPermissions();
    if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') throw new Error('Location permission was not granted.');
    const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    const age = Date.now() - p.timestamp;
    if (age > 30000) throw new Error('Location result is too old. Please try again.');
    currentLocation = { latitude:p.coords.latitude, longitude:p.coords.longitude, accuracy:p.coords.accuracy, timestamp:p.timestamp };
    const maps = `https://www.google.com/maps?q=${p.coords.latitude},${p.coords.longitude}`;
    box.innerHTML = `<b>Location acquired</b><br>${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}<br>Accuracy: ±${Math.round(p.coords.accuracy)} m · ${new Date(p.timestamp).toLocaleTimeString()}<br><a href="${maps}" target="_blank" rel="noopener">Open in Google Maps ↗</a>`;
    return currentLocation;
  } catch (err) { currentLocation = null; box.textContent = `Location unavailable: ${err.message}`; throw err; }
}
document.querySelector('#locate').onclick = () => getLocation().then(()=>toast('Fresh location obtained.')).catch(()=>{});
document.querySelector('#police').onclick = () => window.open('https://www.google.com/maps/search/police+station+near+me','_blank','noopener');
document.querySelector('#call112').onclick = () => { if(confirm('Open your phone dialer to call India emergency number 112?')) window.location.href='tel:112'; };

document.querySelector('#sos').onclick = () => {
  document.querySelector('#modal-text').textContent = 'After confirmation, SAFEHER will request a fresh location and attempt the configured backend email alert. Do not use this prototype as your only emergency channel.';
  document.querySelector('#modal').classList.remove('hidden');
};
document.querySelector('#cancel').onclick = () => document.querySelector('#modal').classList.add('hidden');
document.querySelector('#confirm').onclick = async () => {
  document.querySelector('#modal').classList.add('hidden');
  try {
    const loc = await getLocation();
    const res = await fetch(`${API}/alerts/email`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...loc, recipient:'aadeshpatil024@gmail.com', mapsUrl:`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`, triggerMethod:'MANUAL_SOS'})});
    const body = await res.json().catch(()=>({}));
    if (!res.ok) throw new Error(body.message || `Server returned ${res.status}`);
    toast('Email request accepted by backend. This does not confirm recipient delivery.');
  } catch(err) { toast(`Alert not confirmed: ${err.message}`); }
};
