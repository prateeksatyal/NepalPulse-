/**
 * Client-side navigation guard for protected user and admin pages.
 * Strictly relies on server-side GET /api/auth/me (HTTP-only cookie).
 */
(async function enforcePageAccess() {
  const scriptEl = document.currentScript;
  const requiredRole = scriptEl ? scriptEl.getAttribute('data-role') : 'user';
  const loginUrl = '../auth/login.html';
  const homeUrl = '../home/index.html';

  function redirectOut(isAuthenticated) {
    window.location.replace(isAuthenticated ? homeUrl : loginUrl);
  }

  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (res.ok) {
      const data = await res.json();
      const user = data && data.user;
      if (!user) return redirectOut(false);
      if (requiredRole === 'admin' && user.role !== 'admin') return redirectOut(true);

      const bindLogout = () => {
        document.querySelectorAll('.np-logout-btn').forEach((btn) => {
          if (btn.dataset.logoutBound) return;
          btn.dataset.logoutBound = '1';
          btn.addEventListener('click', async () => {
            localStorage.removeItem('nepalpulse_current_user');
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
            window.location.href = loginUrl;
          });
        });
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindLogout);
      } else {
        bindLogout();
      }
      return;
    }
    if (res.status === 403) {
      return redirectOut(true);
    }
  } catch (_) {}

  localStorage.removeItem('nepalpulse_current_user');
  return redirectOut(false);
})();
