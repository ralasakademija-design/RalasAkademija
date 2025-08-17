// RALAS interactions + auth
const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID'; // <- zameni svojim ID-jem
document.getElementById('year') && (document.getElementById('year').textContent = new Date().getFullYear());

// Mobile nav
const nav = document.querySelector('.nav');
const toggle = document.getElementById('navToggle');
if (toggle) toggle.addEventListener('click', () => nav.classList.toggle('open'));

// Smooth scroll (home)
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if(el){
      e.preventDefault();
      window.scrollTo({ top: el.offsetTop - 60, behavior: 'smooth' });
      nav && nav.classList.remove('open');
    }
  });
});

// ----- Auth state (localStorage) -----
const auth = {
  isLoggedIn(){ return !!localStorage.getItem('ralas_user') },
  login(user){ localStorage.setItem('ralas_user', JSON.stringify(user)) },
  logout(){ localStorage.removeItem('ralas_user'); location.reload() },
  getUser(){ try { return JSON.parse(localStorage.getItem('ralas_user') || '{}') } catch(e){ return {} } }
};

// Expose logout on window for optional use
window.ralasLogout = auth.logout;

// Google callback
window.onGoogleSignIn = (response) => {
  // NOTE: For production verify the ID token on server.
  // Here we only store a placeholder user for demo purposes.
  auth.login({ provider:'google', token: response.credential, email: 'google-user@example.com' });
  alert('Uspešno prijavljeni!');
  // redirect to lessons if we're on home
  if (location.pathname.endsWith('index.html') || location.pathname.endsWith('/')) {
    location.href = 'casovi.html';
  } else {
    location.reload();
  }
};

// Mock login (demo)
const mockBtn = document.getElementById('mockLogin');
if (mockBtn) mockBtn.addEventListener('click', () => {
  auth.login({ provider:'demo', email:'demo@ralas.local' });
  alert('Demo prijava aktivirana.');
  location.href = 'casovi.html';
});

const mockBtn2 = document.getElementById('mockLogin2');
if (mockBtn2) mockBtn2.addEventListener('click', () => {
  auth.login({ provider:'demo', email:'demo@ralas.local' });
  alert('Demo prijava aktivirana.');
  location.reload();
});

// Header "Prijava" button behavior
const loginBtn = document.getElementById('loginBtn');
if (loginBtn){
  const updateLoginUI = () => {
    if (auth.isLoggedIn()){
      const user = auth.getUser();
      loginBtn.textContent = 'Odjava';
      loginBtn.onclick = (e) => { e.preventDefault(); auth.logout(); };
    } else {
      loginBtn.textContent = 'Prijava';
      loginBtn.onclick = (e) => {
        e.preventDefault();
        // If Google script is present, try showing One Tap prompt
        if (window.google && window.google.accounts && window.google.accounts.id && GOOGLE_CLIENT_ID !== 'YOUR_GOOGLE_CLIENT_ID'){
          window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onGoogleSignIn });
          window.google.accounts.id.prompt();
        } else {
          alert('Klikni Google dugme na stranici ili koristi demo prijavu.');
        }
      };
    }
  };
  updateLoginUI();
}

// Lessons page gating
(function gateLessons(){
  const locked = document.getElementById('locked');
  const unlocked = document.getElementById('unlocked');
  if (!locked || !unlocked) return;
  if (auth.isLoggedIn()){
    locked.style.display = 'none';
    unlocked.style.display = 'block';
  } else {
    locked.style.display = 'block';
    unlocked.style.display = 'none';
  }
})();
