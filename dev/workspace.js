const kit = document.createElement('script');
kit.src = 'https://use.typekit.net/tvl7hkg.js';
kit.onload = () => window.Typekit?.load({ kitId: 'tvl7hkg', async: true });
document.head.appendChild(kit);

// A convenience gate for public links only. Never store private material here.
const form = document.querySelector('form');
const key = document.querySelector('#key');
const error = document.querySelector('#error');
const signOut = document.querySelector('footer button');
const flag = 'gs-workspace-open';

function display(open) {
  form.hidden = open;
  document.querySelector('nav').hidden = signOut.hidden = !open;
  key.value = error.textContent = '';
  (open ? document.querySelector('h1') : key).focus();
}

function switchView(open) {
  try {
    if (open) sessionStorage.setItem(flag, 'yes');
    else sessionStorage.removeItem(flag);
  } catch { /* Allow use with browser storage disabled. */ }
  display(open);
}

window.addEventListener('pageshow', () => {
  let open = false;
  try { open = sessionStorage.getItem(flag) === 'yes'; } catch {}
  display(open);
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (key.value === '1234') return switchView(true);
  error.textContent = '키가 일치하지 않아요. 다시 입력해 주세요.';
  key.focus();
  key.select();
});
key.oninput = () => { error.textContent = ''; };
signOut.onclick = () => switchView(false);
