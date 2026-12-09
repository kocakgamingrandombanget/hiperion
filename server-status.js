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
    const timeout = setTimeout(() => controller.abort(), 25_000);
    try {
      const response = await fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error('Pemeriksaan gagal');
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function readStatus() {
    const host = String(address ?? '').trim();
    const portText = String(port ?? '').trim();
    if (!/^(?:[a-z0-9.-]+|\[?[a-f0-9:]+\]?)$/i.test(host) ||
        !/^\d{1,5}$/.test(portText) || +portText < 1 || +portText > 65535) return { online: null };
    const addressHost = host.includes(':') ? '[' + host.replace(/^\[|\]$/g, '') + ']' : host;
    const target = addressHost + ':' + Number(portText);
    const data = await request('https://www.minecraftpinger.com/api/v1/' + target);
    if (data?.message === 'ok') {
      if (data.server?.edition === 'bedrock') return { online: true, count: data.server.players?.online };
      if (data.server === null) return { online: false };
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
        const players = Number.isSafeInteger(result.count) && result.count >= 0
          ? result.count + ' pemain online'
          : 'Pemain: —';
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
