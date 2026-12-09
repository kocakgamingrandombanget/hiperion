(() => {
  'use strict';
  const panel = document.getElementById('server-activity');
  const stateLabel = document.getElementById('server-state');
  const playersLabel = document.getElementById('player-count');
  const { address, port } = window.SERVER_CONFIG;
  const authority = address + ':' + port;
  const directUrl = 'https://' + authority + '/v1/join';
  const checkerUrl = 'https://mcapi.tr/api/v1/status/' + encodeURIComponent(address) + ':' + port + '?edition=bedrock';
  const interval = 60_000;
  let busy = false;
  let lastRequest = 0;

  function render(state, label, players) {
    if (panel.dataset.state === state && playersLabel.textContent === players) return;
    panel.dataset.state = state;
    stateLabel.textContent = label;
    playersLabel.textContent = players;
  }

  async function request(url, timeoutMs, allow404 = false) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { signal: controller.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok && !(allow404 && response.status === 404)) throw new Error('Pemeriksaan gagal');
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function readStatus() {
    try {
      const info = await request(directUrl, 4500);
      if (Number.isInteger(info.protocol) && info.protocol > 0 && typeof info.version === 'string') {
        return { online: true, players: { online: info.players, max: info.maxPlayers } };
      }
    } catch {
      // A dedicated server may expose NetherNet without permitting browser CORS.
    }
    const result = await request(checkerUrl, 14000, true);
    const expires = Date.parse(result.cache_expires_at);
    if (typeof result.online !== 'boolean' || result.stale || (Number.isFinite(expires) && expires + interval < Date.now())) {
      throw new Error('Hasil tidak tersedia');
    }
    if (!result.online && (result.query?.edition !== 'bedrock' || !result.ip_address ||
        ['UDP_NO_RESPONSE', 'DNS_NO_RECORD', 'LOOKUP_DEADLINE', 'TIMEOUT'].includes(result.reason_code))) {
      throw new Error('Status Bedrock belum terkonfirmasi');
    }
    return result;
  }

  async function refresh() {
    if (document.hidden || busy || Date.now() - lastRequest < interval) return;
    busy = true;
    lastRequest = Date.now();
    try {
      const result = await readStatus();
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
      busy = false;
    }
  }

  panel.hidden = false;
  refresh();
  setInterval(refresh, interval);
  document.addEventListener('visibilitychange', refresh);
})();
