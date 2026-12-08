(() => {
  'use strict';
  const panel = document.getElementById('server-activity');
  const stateLabel = document.getElementById('server-state');
  const playersLabel = document.getElementById('player-count');
  const { address, port } = window.SERVER_CONFIG;
  const endpoint = 'https://api.mcstatus.io/v2/status/bedrock/' + encodeURIComponent(address) + ':' + encodeURIComponent(port);
  const interval = 60_000;
  let busy = false;
  let lastRequest = 0;

  function render(state, label, players) {
    if (panel.dataset.state === state && playersLabel.textContent === players) return;
    panel.dataset.state = state;
    stateLabel.textContent = label;
    playersLabel.textContent = players;
  }

  async function refresh() {
    if (document.hidden || busy || Date.now() - lastRequest < interval) return;
    busy = true;
    lastRequest = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
    try {
      const response = await fetch(endpoint, { signal: controller.signal, cache: 'no-store', credentials: 'omit' });
      if (!response.ok) throw new Error('Layanan status tidak tersedia');
      const result = await response.json();
      if (typeof result.online !== 'boolean' ||
          (Number.isFinite(result.expires_at) && Date.now() > result.expires_at + interval)) {
        throw new Error('Data status tidak valid atau kedaluwarsa');
      }
      if (result.online) {
        const count = result.players?.online;
        const max = result.players?.max;
        let players = 'Pemain: —';
        if (Number.isSafeInteger(count) && count >= 0) {
          players = Number.isSafeInteger(max) && max > 0 && max >= count
            ? count + ' / ' + max + ' pemain'
            : count + ' pemain online';
        }
        render('online', 'Server online', players);
      } else {
        render('offline', 'Server offline', 'Pemain: —');
      }
    } catch {
      render('unknown', 'Status belum tersedia', 'Pemain: —');
    } finally {
      clearTimeout(timeout);
      busy = false;
    }
  }

  panel.hidden = false;
  refresh();
  setInterval(refresh, interval);
  document.addEventListener('visibilitychange', refresh);
})();
