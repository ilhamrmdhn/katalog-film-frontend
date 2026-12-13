export function hitungRingkasanFilm(daftarFilm) {
  if (!Array.isArray(daftarFilm) || daftarFilm.length === 0) {
    return {
      totalFilm: 0,
      sudahDitonton: 0,
      belumDitonton: 0,
      rataRataRating: '0.0',
    };
  }

  const totalFilm = daftarFilm.length;
  const sudahDitonton = daftarFilm.filter(
    (f) => f && f.status === 'Sudah Ditonton',
  ).length;
  const belumDitonton = totalFilm - sudahDitonton;
  const totalRating = daftarFilm.reduce((acc, curr) => {
    const nilai = Number(curr?.rating);
    return acc + (Number.isNaN(nilai) ? 0 : nilai);
  }, 0);
  const rataRataRating = (totalRating / totalFilm).toFixed(1);

  return {
    totalFilm,
    sudahDitonton,
    belumDitonton,
    rataRataRating,
  };
}

export function validasiInputFilm(data) {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Data film tidak valid.' };
  }

  const judulValid = typeof data.judul === 'string' && data.judul.trim().length > 0;
  const sutradaraValid =
    typeof data.sutradara === 'string' && data.sutradara.trim().length > 0;

  if (!judulValid || !sutradaraValid) {
    return { valid: false, error: 'Judul film dan sutradara wajib diisi!' };
  }

  const tahun = Number(data.tahun);
  if (!Number.isInteger(tahun) || tahun < 1900 || tahun > 2100) {
    return { valid: false, error: 'Tahun rilis harus antara 1900 sampai 2100.' };
  }

  const rating = Number(data.rating);
  if (Number.isNaN(rating) || rating < 1 || rating > 10) {
    return { valid: false, error: 'Rating harus antara 1 sampai 10.' };
  }

  return { valid: true, error: null };
}

export function bersihkanSinopsis(html) {
  if (typeof html !== 'string') {
    return 'Sinopsis tidak tersedia.';
  }

  const bersih = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return bersih || 'Sinopsis tidak tersedia.';
}
