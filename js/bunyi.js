/* Suara dan alarm. Beduk dan kentungan dibuat langsung oleh peramban, bukan rekaman. */
const Bunyi = (() => {
  let ac,
    induk,
    putar = null,
    berhentiPada = 0,
    diam = null;
  const buka = () => {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (!induk) {
      induk = ac.createDynamicsCompressor();
      induk.threshold.value = -10;
      induk.connect(ac.destination);
    }
    if (ac.state != 'running') ac.resume().catch(() => {});
    return ac;
  };
  const bising = () => {
    const b = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.02));
    return b;
  };
  /** Satu tabuhan: kulit besar bernada rendah yang turun, ditambah hentakan kayunya. */
  const beduk = (t = 0, v = 1) => {
    buka();
    const s = ac.currentTime + t + 0.02;
    for (const [f, a, l] of [
      [62, 1, 1.5],
      [98, 0.42, 0.8],
      [139, 0.24, 0.5],
      [187, 0.14, 0.3],
    ]) {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.frequency.setValueAtTime(f * 1.55, s);
      o.frequency.exponentialRampToValueAtTime(f, s + 0.07);
      o.frequency.linearRampToValueAtTime(f * 0.94, s + l);
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(a * v * 0.9, s + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, s + l);
      o.connect(g).connect(induk);
      o.start(s);
      o.stop(s + l + 0.05);
    }
    const n = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    n.buffer = bising();
    f.type = 'bandpass';
    f.frequency.value = 720;
    f.Q.value = 0.7;
    g.gain.value = 0.5 * v;
    n.connect(f).connect(g).connect(induk);
    n.start(s);
  };
  const kentung = (t = 0, v = 1) => {
    buka();
    const s = ac.currentTime + t + 0.02;
    for (const [f, a, l] of [
      [610, 0.5, 0.16],
      [1240, 0.2, 0.09],
    ]) {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f * 1.06, s);
      o.frequency.exponentialRampToValueAtTime(f, s + 0.03);
      g.gain.setValueAtTime(a * v, s);
      g.gain.exponentialRampToValueAtTime(0.0001, s + l);
      o.connect(g).connect(induk);
      o.start(s);
      o.stop(s + l + 0.02);
    }
  };
  /** Pola tabuhan surau: pelan, makin rapat, lalu ditutup tiga ketukan. */
  const pola = (v = 1) => {
    let t = 0,
      d = 0.85;
    for (let i = 0; i < 17; i++) {
      beduk(t, v * (0.75 + 0.25 * Math.min(1, i / 6)));
      t += d;
      d = Math.max(0.17, d * 0.86);
    }
    t += 0.5;
    for (let i = 0; i < 3; i++) (beduk(t, v), (t += 0.75));
    return t + 1;
  };
  const lonceng = (v = 1) => {
    buka();
    [0, 0.22, 0.44].forEach((t, i) => kentung(t, v * (i == 2 ? 1 : 0.7)));
    return 1.2;
  };
  const klik = () => {
    buka();
    kentung(0, 0.16);
  };

  /* ---------- rekaman azan sendiri, disimpan di perangkat ---------- */
  const gudang = () =>
    new Promise((ya, tidak) => {
      const r = indexedDB.open('beduk', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('suara');
      r.onsuccess = () => ya(r.result);
      r.onerror = () => tidak(r.error);
    });
  const taruh = async (k, v) => {
    const d = await gudang();
    return new Promise((ya, tidak) => {
      const t = d.transaction('suara', 'readwrite');
      v ? t.objectStore('suara').put(v, k) : t.objectStore('suara').delete(k);
      t.oncomplete = ya;
      t.onerror = () => tidak(t.error);
    });
  };
  const ambil = async (k) => {
    try {
      const d = await gudang();
      return await new Promise((ya) => {
        const r = d.transaction('suara').objectStore('suara').get(k);
        r.onsuccess = () => ya(r.result);
        r.onerror = () => ya(null);
      });
    } catch {
      return null;
    }
  };
  const stop = () => {
    if (putar) {
      putar.pause();
      if (putar.src.startsWith('blob:')) URL.revokeObjectURL(putar.src);
      putar = null;
    }
    if (ac && berhentiPada > ac.currentTime) {
      // tabuhan yang sudah dijadwalkan ikut berhenti
      const lama = induk;
      induk = null;
      lama.disconnect();
      berhentiPada = 0;
    }
  };
  /** jenis: azan | beduk | lonceng. Mengembalikan janji yang selesai saat suaranya habis. */
  const bunyikan = async (jenis, { volume = 1, subuh = false, muazin = 'doha', kata = () => {} } = {}) => {
    stop();
    buka();
    if (jenis == 'azan') {
      const milik = await ambil('azan'),
        z = AZAN[subuh ? 'subuh' : muazin] || AZAN.doha;
      const src = milik ? URL.createObjectURL(milik) : z.src;
      if (src) {
        const lama = pola(volume * 0.9);
        berhentiPada = ac.currentTime + lama;
        const a = (putar = new Audio(src));
        a.volume = volume;
        a.preload = 'auto';
        return new Promise((ya) => {
          setTimeout(() => {
            if (putar !== a) return ya();
            // memberi tahu layar kalimat ke berapa yang sedang dikumandangkan
            if (!milik) a.ontimeupdate = () => kata(z.kata.filter((q) => q <= a.currentTime + 0.15).length);
            a.onended = ya;
            a.onerror = ya;
            a.play().catch(ya);
          }, lama * 1000);
        });
      }
      jenis = 'beduk';
    }
    const l = jenis == 'beduk' ? pola(volume) : lonceng(volume);
    berhentiPada = ac.currentTime + l;
    return new Promise((ya) => setTimeout(ya, l * 1000));
  };
  const siap = () => !!ac && ac.state == 'running';
  return { buka, siap, beduk, kentung, klik, bunyikan, stop, taruh, ambil };
})();
const AZAN = {
  subuh: { src: 'audio/subuh.mp3', kata: [0, 9.7, 20.1, 31.9, 45.0, 57.2, 71.5, 79.1, 94.6, 102.2, 118.0, 129.2, 141.5, 151.2] },
  doha: { src: 'audio/doha.mp3', kata: [0, 9.5, 20.3, 31.8, 44.9, 57.2, 71.5, 79.1, 94.7, 102.4, 117.9, 127.7] },
  klcc: { src: 'audio/klcc.mp3', kata: [0.5, 8.1, 24.9, 39.7, 56.6, 70.8, 88.8, 103.8, 122.6, 130.1, 145.0, 157.0] },
};

const Alarm = (() => {
  let dengar = () => {},
    daftar = () => [],
    pernah = new Set(),
    layar = null,
    detak;
  // Pewaktu di Worker tetap berdetak saat tab ada di belakang
  const mulai = (ambilDaftar, saatBunyi, tiapDetik) => {
    daftar = ambilDaftar;
    dengar = saatBunyi;
    const pas = () => Date.now() + (window.GESER || 0);
    let cek = pas();
    const jalan = () => {
      const kini = pas(),
        dari = Math.max(cek, kini - 18e4); // telat karena perangkat tidur: masih dibunyikan kalau di bawah 3 menit
      for (const x of daftar(kini)) if (x.t > dari - 1 && x.t <= kini && !pernah.has(x.id + x.t)) (pernah.add(x.id + x.t), dengar(x));
      cek = kini;
      tiapDetik(kini);
    };
    try {
      detak = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),1000)'], { type: 'text/javascript' })));
      detak.onmessage = jalan;
      detak.onerror = () => setInterval(jalan, 1000);
    } catch {
      setInterval(jalan, 1000);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) jalan();
      if (!document.hidden && layar === 'mau') nyala(true);
    });
    jalan();
  };
  const izin = async () => {
    if (!('Notification' in window)) return 'tidak ada';
    try {
      return Notification.permission == 'default' ? await Notification.requestPermission() : Notification.permission;
    } catch {
      return 'denied';
    }
  };
  const beri = async (judul, isi) => {
    if (!('Notification' in window) || Notification.permission != 'granted') return;
    const o = {
      body: isi,
      icon: 'img/ikon-192.png',
      badge: 'img/lencana.png',
      tag: 'beduk',
      renotify: true,
      requireInteraction: true,
      vibrate: [300, 150, 300, 150, 600],
    };
    try {
      const r = await navigator.serviceWorker?.getRegistration();
      r ? await r.showNotification(judul, o) : new Notification(judul, o);
    } catch {}
  };
  /** Menahan layar supaya tidak mati. */
  const nyala = async (ya) => {
    if (!ya) {
      if (layar && layar.release) layar.release().catch(() => {});
      layar = null;
      return true;
    }
    try {
      layar = await navigator.wakeLock.request('screen');
      layar.addEventListener('release', () => (layar = layar ? 'mau' : null));
      return true;
    } catch {
      return false;
    }
  };
  return { mulai, izin, beri, nyala };
})();
