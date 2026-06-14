// Firebase Web SDK module imports.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-analytics.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// EcoShift Firebase project configuration.
const firebaseConfig = {
  apiKey: "AIzaSyBa3P8J0Ovi0jlCL3SAkyxAkljWFp42YYg",
  authDomain: "ecoshift-76359.firebaseapp.com",
  projectId: "ecoshift-76359",
  storageBucket: "ecoshift-76359.firebasestorage.app",
  messagingSenderId: "374984100014",
  appId: "1:374984100014:web:f3ee940cccf05c9385853f",
  measurementId: "G-6V0382HYT9"
};

// Initialize Firebase and Analytics.
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

const auth = getAuth(app);

const ui = {
  loginForm: document.querySelector('[data-login-form]'),
  signupForm: document.querySelector('[data-signup-form]'),
  loginStatus: document.getElementById('loginStatus'),
  signupStatus: document.getElementById('signupStatus'),
  googleBtn: document.querySelector('.google-btn'),
  carbonForm: document.querySelector('[data-carbon-form]'),
  slider: document.getElementById('slider'),
  yearElem: document.getElementById('year'),
  probElem: document.getElementById('probabilityValue'),
  dots: document.querySelectorAll('.projection-dots span'),
  earth: document.querySelector('.earth-3d'),
  habitSummary: document.getElementById('habitSummary'),
  dashboardUserName: document.getElementById('dashboardUserName'),
};

console.log('Firebase connected successfully!');

function setStatus(element, message, type = 'info') {
  if (!element) return;
  element.textContent = message || '';
  element.className = type === 'error' ? 'form-feedback form-feedback-error' : 'form-feedback';
}

function sanitizeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getInputValue(form, selector) {
  const element = form?.querySelector(selector);
  return element?.value?.trim() || '';
}

// Monitor auth state across pages (useful for redirects or UI updates)
onAuthStateChanged(auth, (user) => {
  console.log(user ? `Auth: user signed in ${user.email}` : 'Auth: no user signed in');
  if (ui.dashboardUserName) {
    ui.dashboardUserName.textContent = user?.email ? user.email.split('@')[0] : 'User';
  }
});

async function handleLogin(event) {
  event.preventDefault();
  const email = getInputValue(ui.loginForm, '#loginEmail');
  const password = getInputValue(ui.loginForm, '#loginPassword');
  if (!isValidEmail(email)) {
    setStatus(ui.loginStatus, 'Please enter a valid email address.', 'error');
    return;
  }
  if (password.length < 6) {
    setStatus(ui.loginStatus, 'Password must be at least 6 characters.', 'error');
    return;
  }
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    setStatus(ui.loginStatus, `Signed in as ${cred.user.email}. Redirecting...`);
    window.location.href = 'dashboard.html';
  } catch (err) {
    console.error('Login error', err);
    setStatus(ui.loginStatus, err.message || 'Login failed. Please try again.', 'error');
  }
}

async function handleGoogleSignIn() {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    setStatus(ui.loginStatus || ui.signupStatus, `Signed in as ${result.user.email}. Redirecting...`);
    window.location.href = 'dashboard.html';
  } catch (err) {
    console.error('Google sign-in error', err);
    setStatus(ui.loginStatus || ui.signupStatus, err.message || 'Google sign-in failed.', 'error');
  }
}

async function handleSignup(event) {
  event.preventDefault();
  const email = getInputValue(ui.signupForm, '#signupEmail');
  const password = getInputValue(ui.signupForm, '#signupPassword');
  const confirm = getInputValue(ui.signupForm, '#signupConfirmPassword');
  if (!isValidEmail(email)) {
    setStatus(ui.signupStatus, 'Please enter a valid email address.', 'error');
    return;
  }
  if (password.length < 6) {
    setStatus(ui.signupStatus, 'Password must be at least 6 characters.', 'error');
    return;
  }
  if (password !== confirm) {
    setStatus(ui.signupStatus, 'Passwords do not match.', 'error');
    return;
  }
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    setStatus(ui.signupStatus, `Account created for ${cred.user.email}. Redirecting...`);
    window.location.href = 'dashboard.html';
  } catch (err) {
    console.error('Signup error', err);
    setStatus(ui.signupStatus, err.message || 'Signup failed. Please try again.', 'error');
  }
}

if (ui.loginForm) {
  ui.loginForm.addEventListener('submit', handleLogin);
}

if (ui.signupForm) {
  ui.signupForm.addEventListener('submit', handleSignup);
}

if (ui.googleBtn) {
  ui.googleBtn.addEventListener('click', handleGoogleSignIn);
}

// Export a sign-out helper for other pages to call if needed
window.ecoAuth = {
  signOut: async () => {
    try {
      await signOut(auth);
      console.log('Signed out');
      window.location.href = 'index.html';
    } catch (err) {
      console.error('Sign-out error', err);
    }
  },
};

// Generic navigation: buttons with `data-navigate` attribute
document.querySelectorAll('[data-navigate]').forEach((el) => {
  el.addEventListener('click', (e) => {
    const target = el.getAttribute('data-navigate');
    if (target) {
      window.location.href = target;
    }
  });
});

// Sync range inputs with outputs (data-output attributes)
document.querySelectorAll('input[type="range"][data-output]').forEach((range) => {
  const outId = range.getAttribute('data-output');
  const output = document.getElementById(outId);
  const update = () => {
    if (output) output.value = range.value;
  };
  range.addEventListener('input', update);
  update();
});

// Carbon input form handling: save values to localStorage and redirect
if (ui.carbonForm) {
  ui.carbonForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {};
    ui.carbonForm.querySelectorAll('input[name], select[name]').forEach((el) => {
      const name = el.name;
      if (!name) return;
      data[name] = el.value.trim();
    });
    try {
      localStorage.setItem('eco_carbon_input', JSON.stringify(data));
      console.log('Saved carbon input', data);
    } catch (err) {
      console.error('Error saving carbon input', err);
    }
    window.location.href = 'dashboard.html';
  });
}

// Time Machine: Next button and slider sync
const projectionNext = document.querySelector('[data-projection-next]');
const slider = document.getElementById('slider');
const yearElem = document.getElementById('year');
const probElem = document.getElementById('probabilityValue');
const dots = document.querySelectorAll('.projection-dots span');

function updateProjectionUI(val) {
  const min = slider ? Number(slider.min || 2025) : 2025;
  const max = slider ? Number(slider.max || 2050) : 2050;
  if (yearElem) yearElem.textContent = String(val);
  // compute year factor (0..1) where later years => higher risk
  const yearFactor = (val - min) / Math.max(1, (max - min));
  // compute an impact score from saved inputs (0..1)
  const impact = computeImpactFromInputs();
  // Combine impact and year to a single probability (0..100)
  const combined = Math.min(100, Math.max(0, impact * 70 + yearFactor * 30) );
  if (probElem) probElem.textContent = combined.toFixed(1) + '%';
  // update matrix fill width if present
  const matrixFill = document.querySelector('.matrix-fill');
  if (matrixFill) matrixFill.style.width = combined.toFixed(1) + '%';
  if (dots && dots.length) {
    const idxVal = ((val - min) / Math.max(1, (max - min))) * (dots.length - 1);
    const idx = Math.round(Math.min(dots.length - 1, Math.max(0, idxVal)));
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }
  const headline = document.getElementById('projectionHeadline');
  const pText = document.getElementById('projectionText');
  if (headline) headline.textContent = `Projection for ${val}`;
  if (pText) pText.textContent = `Simulated trajectory for year ${val} using your saved habits.`;

  // Animate Earth visuals based on combined score (0..100)
  const norm = combined / 100; // 0..1
  const earth = document.querySelector('.earth-3d');
  if (earth) {
    // haze: 0.2 - 1.0
    const haze = 0.2 + 0.8 * norm;
    // map opacity: 0.95 -> 0.35 (more impact => less green map visibility)
    const mapOpacity = 0.95 - 0.6 * norm;
    // shadow darkness 0.4 -> 0.95
    const shadowDark = 0.4 + 0.55 * norm;
    const glow = 1 - 0.5 * norm;
    earth.style.setProperty('--earth-haze', String(haze));
    earth.style.setProperty('--map-opacity', String(mapOpacity));
    earth.style.setProperty('--shadow-dark', String(shadowDark));
    earth.style.setProperty('--earth-glow', String(glow));
    // subtle scale/tilt to indicate severity
    earth.style.transform = `rotateX(${8 + 4 * norm}deg) rotateY(${ -14 - 6 * norm }deg) scale(${1 - 0.06 * norm})`;
  }
}

// Compute impact from saved or current input values (returns 0..1)
function computeImpactFromInputs() {
  try {
    // priority: use saved localStorage if available, otherwise read DOM
    const stored = localStorage.getItem('eco_carbon_input');
    let data = stored ? JSON.parse(stored) : {};
    // read DOM fallbacks
    const distanceOut = document.getElementById('distanceValue');
    const acOut = document.getElementById('acValue');
    const laptopOut = document.getElementById('laptopValue');
    const waterInput = document.querySelector('input[name="water_lpd"]');
    const distance = Number(data.transport_distance || (distanceOut ? distanceOut.textContent : 0)) || 0;
    const ac = Number(data.ac_hours || (acOut ? acOut.textContent : 0)) || 0;
    const laptop = Number(data.laptop_hours || (laptopOut ? laptopOut.textContent : 0)) || 0;
    const water = Number(data.water_lpd || (waterInput ? waterInput.value : 0)) || 0;

    // normalize components
    const normDistance = Math.min(1, distance / 80); // assume max 80 km
    const normAC = Math.min(1, ac / 14);
    const normLaptop = Math.min(1, laptop / 16);
    const normWater = Math.min(1, water / 500); // 500 L/day high

    // weighted sum
    const transportWeight = 0.45;
    const electricityWeight = 0.25;
    const laptopWeight = 0.1;
    const waterWeight = 0.2;

    const impact = normDistance * transportWeight + normAC * electricityWeight + normLaptop * laptopWeight + normWater * waterWeight;
    // clamp and return
    return Math.max(0, Math.min(1, impact));
  } catch (err) {
    console.error('Error computing impact', err);
    return 0.5;
  }
}

function readCarbonInput() {
  try {
    const stored = localStorage.getItem('eco_carbon_input');
    return stored ? JSON.parse(stored) : {};
  } catch (err) {
    console.error('Error reading carbon input', err);
    return {};
  }
}

function renderDashboardSummary() {
  const summary = ui.habitSummary;
  if (!summary) return;
  const data = readCarbonInput();
  const entries = [
    { label: 'Transport mode', value: data.transport_mode || 'Not set' },
    { label: 'Distance per day', value: data.transport_distance ? `${data.transport_distance} km` : 'Not set' },
    { label: 'AC usage', value: data.ac_hours ? `${data.ac_hours} hrs` : 'Not set' },
    { label: 'Laptop use', value: data.laptop_hours ? `${data.laptop_hours} hrs` : 'Not set' },
    { label: 'Diet', value: data.diet_type || 'Not set' },
    { label: 'Water usage', value: data.water_lpd ? `${data.water_lpd} L/day` : 'Not set' },
  ];
  summary.innerHTML = entries.map((item) => {
    return `<div class="glass-card p-4 border border-white/10 bg-white/5"><p class="text-sm text-white/70">${item.label}</p><strong class="block mt-2 text-lg text-white">${item.value}</strong></div>`;
  }).join('');
}

if (ui.habitSummary) {
  renderDashboardSummary();
}

if (slider) {
  slider.addEventListener('input', () => updateProjectionUI(Number(slider.value)));
  // initial sync
  updateProjectionUI(Number(slider.value));
}

if (projectionNext) {
  projectionNext.addEventListener('click', () => {
    if (!slider) return;
    const min = Number(slider.min || 2025);
    const max = Number(slider.max || 2050);
    const step = 5;
    let v = Number(slider.value);
    if (v >= max) {
      // wrap to min
      v = min;
    } else {
      v = Math.min(v + step, max);
    }
    slider.value = v;
    updateProjectionUI(v);
  });
}

// Make projection dots clickable and keyboard-accessible
if (dots && dots.length && slider) {
  const min = Number(slider.min || 2025);
  const max = Number(slider.max || 2050);
  dots.forEach((dot, i) => {
    const activate = () => {
      const ratio = i / Math.max(1, (dots.length - 1));
      // snap to nearest 5-year step
      const rawYear = min + ratio * (max - min);
      const step = 5;
      const year = Math.round(rawYear / step) * step;
      slider.value = Math.min(max, Math.max(min, year));
      updateProjectionUI(Number(slider.value));
      dot.focus();
    };
    dot.addEventListener('click', activate);
    dot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });
}
