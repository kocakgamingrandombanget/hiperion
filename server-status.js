(() => {
  'use strict';
  const panel = document.getElementById('server-activity');
  const stateLabel = document.getElementById('server-state');
  const playersLabel = document.getElementById('player-count');
  const { address, port } = window.SERVER_CONFIG;
  const interval = 60_000;
  let busy = false;
  let lastRequest = 0;

  function render(state, label, players) {
    if (panel.dataset.state === state && playersLabel.textContent === players) return;
    panel.dataset.state = state;
    stateLabel.textContent = label;
    playersLabel.textContent = players;
  }

  async function request(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch(url, { signal: controller.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error('Pemeriksaan gagal');
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function readStatus() {
    const host = String(address ?? '').trim();
    const portText = String(port ?? '').trim() || '19132';
    if (!/^(?:[a-z0-9.-]+|\[?[a-f0-9:]+\]?)$/i.test(host) ||
        !/^\d{1,5}$/.test(portText) || +portText < 1 || +portText > 65535) return { online: null };
    const addressHost = host.includes(':') ? '[' + host.replace(/^\[|\]$/g, '') + ']' : host;
    const target = addressHost + ':' + Number(portText);
    let primaryUnreachable = false;
    try {
      const data = await request('https://www.minecraftpinger.com/api/v1/' + target);
      if (data?.message === 'ok' && data.server?.edition === 'bedrock') {
        return { online: true, players: data.server.players };
      }
      primaryUnreachable = data?.message === 'ok' && data.server === null;
    } catch {
      // The secondary checker can still confirm a reachable server.
    }
    try {
      const data = await request('https://api.mcsrvstat.us/bedrock/3/' + target);
      if (data?.online === true) return data;
      if (primaryUnreachable && data?.online === false) return { online: false };
    } catch {
      // An unavailable status service is inconclusive.
    }
    return { online: null };
  }

  async function refresh() {
    if (document.hidden || busy || Date.now() - lastRequest < interval) return;
    busy = true;
    lastRequest = Date.now();
    try {
      const result = await readStatus();
      if (result.online === true) {
        const count = result.players?.online;
        const max = result.players?.max;
        let players = 'Pemain: —';
        if (Number.isSafeInteger(count) && count >= 0) {
          players = Number.isSafeInteger(max) && max > 0 && max >= count
            ? count + ' / ' + max + ' pemain'
            : count + ' pemain online';
        }
        render('online', 'Server online', players);
      } else if (result.online === false) {
        render('offline', 'Tidak terjangkau', 'Pemain: —');
      } else {
        render('unknown', 'Status belum tersedia', 'Pemain: —');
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
