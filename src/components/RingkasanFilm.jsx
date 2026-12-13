import { memo, useMemo } from 'react';
import { hitungRingkasanFilm } from '../utils/filmUtils';

function RingkasanFilm({ daftarFilm }) {
  const { totalFilm, sudahDitonton, belumDitonton, rataRataRating } = useMemo(
    () => hitungRingkasanFilm(daftarFilm),
    [daftarFilm],
  );

  return (
    <section className="stats-grid">
      <div className="stat-card">
        <span className="stat-label">Total Koleksi</span>
        <span className="stat-number">{totalFilm}</span>
      </div>

      <div className="stat-card">
        <span className="stat-label">Sudah Ditonton</span>
        <span className="stat-number">{sudahDitonton}</span>
      </div>

      <div className="stat-card">
        <span className="stat-label">Watchlist</span>
        <span className="stat-number">{belumDitonton}</span>
      </div>

      <div className="stat-card">
        <span className="stat-label">Rata-rata Rating</span>
        <span className="stat-number">{rataRataRating} <small>/10</small></span>
      </div>
    </section>
  );
}

export default memo(RingkasanFilm);
