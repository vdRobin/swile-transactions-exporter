// Paste into the console (F12) on team.swile.co, logged into your account.
// Everything stays in your browser: nothing is sent elsewhere.
(() => {
  const ops = new Map();
  const bruts = [];

  // Identify operation lists in JSON responses
  const explorer = (n) => {
    if (Array.isArray(n)) return n.forEach(explorer);
    if (!n || typeof n !== 'object') return;
    const montant = n.amount ?? n.transactions?.[0]?.amount;
    const date = n.date ?? n.executed_at ?? n.created_at;
    if (montant !== undefined && date) {
      ops.set(n.id ?? JSON.stringify(n), n);
      return;
    }
    Object.values(n).forEach(explorer);
  };

  const traiter = (url, texte) => {
    if (!/swile/i.test(url) || !/operation|transaction|history|feed/i.test(url)) return;
    try {
      const json = JSON.parse(texte);
      bruts.push(json);
      explorer(json);
      console.log(`📥 ${ops.size} transactions capturées`);
    } catch {}
  };

  // Listen to fetch
  const fetchOrig = window.fetch;
  window.fetch = async (...args) => {
    const res = await fetchOrig(...args);
    res.clone().text().then((t) => traiter(res.url, t)).catch(() => {});
    return res;
  };

  // Listen to XMLHttpRequest
  const openOrig = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (...args) {
    this.addEventListener('load', () => {
      if (this.responseType === '' || this.responseType === 'text') traiter(this.responseURL, this.responseText);
      else if (this.responseType === 'json') traiter(this.responseURL, JSON.stringify(this.response));
    });
    return openOrig.apply(this, args);
  };

  const telecharger = (nom, contenu, type) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([contenu], { type }));
    a.download = nom;
    a.click();
  };

  // Auto-scroll, stopping after 8 stable iterations (no new transactions found)
  window.swileScroll = async () => {
    let stable = 0, avant = -1;
    while (stable < 8) {
      window.scrollTo(0, document.body.scrollHeight);
      document.querySelectorAll('*').forEach((el) => {
        if (el.scrollHeight > el.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(el).overflowY))
          el.scrollTop = el.scrollHeight;
      });
      await new Promise((r) => setTimeout(r, 1500));
      stable = ops.size === avant ? stable + 1 : 0;
      avant = ops.size;
    }
    console.log(`✅ Terminé : ${ops.size} transactions. Tape swileExport()`);
  };

  window.swileExport = () => {
    const cellule = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lignes = [...ops.values()].map((o) => {
      const m = o.amount ?? o.transactions?.[0]?.amount;
      const brut = typeof m === 'object' ? m?.value : m;
      const euros = typeof brut === 'number' ? (brut / 100).toFixed(2).replace('.', ',') : '';
      return [o.date ?? o.executed_at ?? o.created_at, o.name ?? o.label ?? o.title, euros,
        o.type, o.transactions?.[0]?.status ?? o.status].map(cellule).join(';');
    });
    telecharger('swile.csv', '\ufeffdate;libellé;montant;type;statut\n' + lignes.join('\n'), 'text/csv');
    telecharger('swile_brut.json', JSON.stringify(bruts, null, 2), 'application/json');
  };

  console.log('Prêt. Change de page puis reviens sur l’historique, et tape swileScroll()');
})();