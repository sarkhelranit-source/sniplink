// Pages visitors see when a short link can't redirect straight away.
// Self-contained on purpose: they are served by the redirect Lambda, with no assets.

const page = (title: string, content: string) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>
:root { --ground: #dfe9e3; --ink: #10332a; color-scheme: light dark; }
@media (prefers-color-scheme: dark) { :root { --ground: #0b241d; --ink: #eaf3ee; } }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; min-height: 100svh; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 1.5rem; padding: 1.25rem; background: var(--ground); color: var(--ink); font: 1.0625rem/1.5 system-ui, sans-serif; }
main { width: 100%; max-width: 28rem; padding: 4.25rem 1.75rem 1.75rem; background: #fff; color: #10332a; position: relative; clip-path: polygon(2.5rem 0, calc(100% - 2.5rem) 0, 100% 2.5rem, 100% 100%, 0 100%, 0 2.5rem); }
main::before { content: ""; position: absolute; top: 1.4rem; left: 50%; width: 1.4rem; height: 1.4rem; margin-left: -.7rem; border-radius: 50%; background: var(--ground); }
h1 { font-size: 1.875rem; line-height: 1.1; letter-spacing: -.02em; margin-bottom: .75rem; }
form { margin-top: 1.25rem; padding-top: 1.25rem; border-top: 2px dashed #a9c0b4; }
label { display: block; font-weight: 600; margin-bottom: .35rem; }
input { width: 100%; height: 3rem; padding: 0 .8rem; font: inherit; color: #10332a; background: #fff; border: 1.5px solid #6b877b; border-radius: 3px; }
button { width: 100%; min-height: 3.25rem; margin-top: 1rem; font: inherit; font-weight: 700; color: #10332a; background: #ffd02b; border: 0; border-radius: 3px; cursor: pointer; }
button:hover { background: #efbd0c; }
input:focus-visible, button:focus-visible { outline: 3px solid #0b6b52; outline-offset: 2px; }
.error { color: #b3261e; font-weight: 600; margin-top: .5rem; }
.home { display: inline-flex; align-items: center; gap: .5rem; color: inherit; font-weight: 700; text-decoration: none; }
.home:hover { text-decoration: underline; }
</style>
</head>
<body>
<main>
${content}
</main>
<a class="home" href="/"><svg width="30" height="19" viewBox="0 0 38 24" aria-hidden="true"><path fill="currentColor" d="M0 4h23l-5 13H0z"/><path fill="#ffd02b" stroke="#10332a" d="M26 7h12v13H21z"/></svg>Sniplink</a>
</body>
</html>`;

export const notFoundPage = () => page("Link not found", `<h1>This link doesn’t exist</h1>
<p>It may have been deleted or mistyped. Check the address, or ask the person who shared it for a new one.</p>`);

export const expiredPage = () => page("Link expired", `<h1>This link has expired</h1>
<p>Its owner set an end date, and that date has passed. Ask them for a new link if you still need it.</p>`);

export const passwordPage = (wrongPassword: boolean) => page("Password needed", `<h1>This link needs a password</h1>
<p>Enter the password you were given to continue.</p>
<form id="pwdForm">
<label for="pwd">Password</label>
<input type="password" id="pwd" required autofocus autocomplete="off"${wrongPassword ? ' aria-invalid="true" aria-describedby="pwdError"' : ""}>
${wrongPassword ? '<p class="error" id="pwdError" role="alert">That password is incorrect. Please try again.</p>' : ""}
<button type="submit">Open link</button>
</form>
<script>
document.getElementById('pwdForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var pwd = document.getElementById('pwd').value;
  window.location.href = window.location.pathname + '?pwd=' + encodeURIComponent(pwd);
});
</script>`);
