/* NOTICE · js/tailwind.config.js
   Warna Tailwind dipetakan ke variabel CSS di css/warna.css,
   sehingga mode terang/gelap otomatis berlaku di semua kelas (bg-card, text-ink, dst). */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        card: 'var(--card)',
        ink: 'var(--ink)',
        mute: 'var(--mute)',
        line: 'var(--line)',
        brand: 'var(--brand)',
        btn: 'var(--btn)',
        hdr: 'var(--hdr)',
        okb: 'var(--okb)',
        brandbg: 'var(--brandbg)',
        ok: 'var(--ok)',
        okbg: 'var(--okbg)',
        warn: 'var(--warn)',
        warnbg: 'var(--warnbg)',
        bad: 'var(--bad)',
        badbg: 'var(--badbg)',
        soft: 'var(--soft)',
        onb: 'var(--onb)',
      },
    },
  },
};
