/* ============================================================
   NOTICE · js/klien-api.js
   Klien HTTP untuk API PHP (api/data.php, warga.php, operator.php, usulan.php, voting.php).
   Dipakai hanya saat Mode demo mati. Server memakai cookie sesi (HttpOnly)
   dan token CSRF yang dikirim lewat header X-CSRF-Token.
   ============================================================ */

// menghubungkan browser ke file PHP di folder api/
const API = {
  csrf: '',
  /**
   * call('data')                      -> GET  api/data.php
   * call('warga', 'login', {..})      -> POST api/warga.php?aksi=login   (badan JSON)
   * Melempar Error berpesan bahasa Indonesia.
   */
  async call(berkas, aksi, body) {
    const opt = { method: aksi === undefined ? 'GET' : 'POST', credentials: 'same-origin' };
    opt.headers = { Accept: 'application/json' };
    if (aksi !== undefined) {
      opt.headers['Content-Type'] = 'application/json';
      opt.headers['X-CSRF-Token'] = API.csrf;
      opt.body = JSON.stringify(body);
    }
    let res;
    try {
      res = await fetch('api/' + berkas + '.php' + (aksi ? '?aksi=' + aksi : ''), opt);
    } catch (e) {
      throw Object.assign(new Error('Server tidak terhubung.'), { status: 0 });
    }
    let j = null;
    try {
      j = await res.json();
    } catch (e) {
      /* bukan JSON: server PHP tidak aktif */
    }
    if (!j) throw Object.assign(new Error('Server tidak terhubung.'), { status: res.status });
    if (!res.ok || j.ok === false)
      throw Object.assign(new Error(j.error || 'Terjadi kesalahan (' + res.status + ').'), {
        status: res.status,
      });
    return j;
  },
};
