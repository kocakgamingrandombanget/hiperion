(() => {
  const url = window.SERVER_CONFIG?.memberPortalUrl;
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url || '')) return;
  document.querySelectorAll('[data-portal]').forEach(link => { link.href = url; });
  const activation = document.getElementById('activation');
  if (activation) {
    activation.textContent = 'Membuka portal… ';
    const link = document.createElement('a');
    link.href = url;
    link.textContent = 'Lanjut ke portal member';
    activation.append(link);
    window.location.replace(url);
  }
})();
