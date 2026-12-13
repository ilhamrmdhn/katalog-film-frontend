import { describe, expect, it } from 'vitest';
import {
  bersihkanSinopsis,
  hitungRingkasanFilm,
  validasiInputFilm,
} from './filmUtils';

describe('hitungRingkasanFilm', () => {
  it('menghitung statistik koleksi dengan benar pada kondisi normal', () => {
    const daftarFilm = [
      { status: 'Sudah Ditonton', rating: 8.9 },
      { status: 'Sudah Ditonton', rating: 8.7 },
      { status: 'Belum Ditonton', rating: 8.0 },
    ];

    const hasil = hitungRingkasanFilm(daftarFilm);

    expect(hasil).toEqual({
      totalFilm: 3,
      sudahDitonton: 2,
      belumDitonton: 1,
      rataRataRating: '8.5',
    });
  });

  it('mengembalikan nilai nol saat array daftarFilm kosong', () => {
    const daftarFilm = [];

    const hasil = hitungRingkasanFilm(daftarFilm);

    expect(hasil).toEqual({
      totalFilm: 0,
      sudahDitonton: 0,
      belumDitonton: 0,
      rataRataRating: '0.0',
    });
  });

  it('mengembalikan nilai default aman saat input bukan array', () => {
    const inputTidakValid = null;

    const hasil = hitungRingkasanFilm(inputTidakValid);

    expect(hasil).toEqual({
      totalFilm: 0,
      sudahDitonton: 0,
      belumDitonton: 0,
      rataRataRating: '0.0',
    });
  });
});

describe('validasiInputFilm', () => {
  it('menerima data film yang lengkap dan sesuai rentang', () => {
    const data = {
      judul: 'Inception',
      sutradara: 'Christopher Nolan',
      tahun: 2010,
      rating: 8.8,
    };

    const hasil = validasiInputFilm(data);

    expect(hasil).toEqual({ valid: true, error: null });
  });

  it('menolak input ketika judul atau sutradara hanya berisi spasi', () => {
    const data = {
      judul: '   ',
      sutradara: 'Christopher Nolan',
      tahun: 2010,
      rating: 8.8,
    };

    const hasil = validasiInputFilm(data);

    expect(hasil).toEqual({
      valid: false,
      error: 'Judul film dan sutradara wajib diisi!',
    });
  });

  it('menolak input dengan tahun atau rating di luar rentang yang diizinkan', () => {
    const dataTahunSalah = {
      judul: 'Inception',
      sutradara: 'Christopher Nolan',
      tahun: 1800,
      rating: 8.8,
    };
    const dataRatingSalah = {
      judul: 'Inception',
      sutradara: 'Christopher Nolan',
      tahun: 2010,
      rating: 11,
    };

    const hasilTahun = validasiInputFilm(dataTahunSalah);
    const hasilRating = validasiInputFilm(dataRatingSalah);

    expect(hasilTahun).toEqual({
      valid: false,
      error: 'Tahun rilis harus antara 1900 sampai 2100.',
    });
    expect(hasilRating).toEqual({
      valid: false,
      error: 'Rating harus antara 1 sampai 10.',
    });
  });
});

describe('bersihkanSinopsis', () => {
  it('menghapus tag HTML dan merapikan spasi pada kondisi normal', () => {
    const html = '<p>Film <b>bagus</b> sekali.</p>';

    const hasil = bersihkanSinopsis(html);

    expect(hasil).toBe('Film bagus sekali.');
  });

  it('mengembalikan teks fallback saat sinopsis null atau string kosong', () => {
    const inputNull = null;
    const inputKosong = '';

    const hasilNull = bersihkanSinopsis(inputNull);
    const hasilKosong = bersihkanSinopsis(inputKosong);

    expect(hasilNull).toBe('Sinopsis tidak tersedia.');
    expect(hasilKosong).toBe('Sinopsis tidak tersedia.');
  });

  it('mengembalikan teks fallback saat HTML hanya berisi tag kosong dan spasi', () => {
    const htmlKosong = '<p>   <br/>  </p>';

    const hasil = bersihkanSinopsis(htmlKosong);

    expect(hasil).toBe('Sinopsis tidak tersedia.');
  });
});
