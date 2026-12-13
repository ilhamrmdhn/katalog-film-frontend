import { useState } from 'react';
import { LogOut, Plus, Sparkles } from 'lucide-react';
import { validasiInputFilm } from '../utils/filmUtils';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export default function FormTambahFilm({ onTambahFilm }) {
  const [judul, setJudul] = useState('');
  const [sutradara, setSutradara] = useState('');
  const [genre, setGenre] = useState('Action');
  const [tahun, setTahun] = useState(new Date().getFullYear());
  const [rating, setRating] = useState('8.0');
  const [status, setStatus] = useState('Belum Ditonton');
  const [sinopsis, setSinopsis] = useState('');

  const [token, setToken] = useState(
    () => sessionStorage.getItem('filmfolio_token') || '',
  );
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [teksAi, setTeksAi] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiInfo, setAiInfo] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
        throw new Error(msg || 'Gagal masuk.');
      }

      sessionStorage.setItem('filmfolio_token', data.access_token);
      setToken(data.access_token);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Gagal terhubung ke server autentikasi.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('filmfolio_token');
    setToken('');
    setAiError('');
    setAiInfo('');
  };

  const handleBuatDrafAi = async () => {
    setAiError('');
    setAiInfo('');

    if (teksAi.trim().length < 5) {
      setAiError('Masukkan deskripsi film minimal 5 karakter.');
      return;
    }

    setAiLoading(true);
    try {
      const response = await fetch(`${API_BASE}/ai/parse-film`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ teks: teksAi.trim() }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        sessionStorage.removeItem('filmfolio_token');
        setToken('');
        throw new Error(
          'Sesi login berakhir atau tidak valid. Silakan masuk kembali.',
        );
      }

      if (!response.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
        throw new Error(msg || `Gagal memproses draf AI (status ${response.status}).`);
      }

      setJudul(data.judul || '');
      setSutradara(data.sutradara || '');
      setGenre(data.genre || 'Drama');
      setTahun(data.tahun || new Date().getFullYear());
      setRating(String(data.rating ?? '7.5'));
      setStatus(data.status || 'Belum Ditonton');
      setSinopsis(data.sinopsis || '');

      setAiInfo(
        data.fallbackUsed
          ? 'Input tidak memuat data film lengkap sehingga nilai fallback aman diterapkan. Periksa form lalu klik Simpan ke Katalog.'
          : 'Draf berhasil diisi oleh AI. Periksa data di bawah lalu klik Simpan ke Katalog untuk menyimpan.',
      );
    } catch (err) {
      setAiError(err.message || 'Terjadi kesalahan saat menghubungi layanan AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const hasilValidasi = validasiInputFilm({ judul, sutradara, tahun, rating });
    if (!hasilValidasi.valid) {
      alert(hasilValidasi.error);
      return;
    }

    const filmBaru = {
      id: Date.now(),
      judul: judul.trim(),
      sutradara: sutradara.trim(),
      genre,
      tahun: Number(tahun),
      rating: parseFloat(rating),
      status,
      sinopsis: sinopsis.trim() || 'Sinopsis belum ditambahkan.',
    };

    onTambahFilm(filmBaru);

    setJudul('');
    setSutradara('');
    setGenre('Action');
    setTahun(new Date().getFullYear());
    setRating('8.0');
    setStatus('Belum Ditonton');
    setSinopsis('');
    setTeksAi('');
    setAiInfo('');
  };

  return (
    <section className="panel-card form-panel">
      <div className="panel-header">
        <h2 className="panel-title">Tambah Film</h2>
        <p className="panel-desc">Lengkapi formulir untuk menambahkan catatan film baru</p>
      </div>

      <div className="ai-draft-box">
        <div className="ai-draft-header">
          <div>
            <h3 className="ai-draft-title">
              <Sparkles size={15} />
              <span>Asisten Draf AI (Human-in-the-Loop)</span>
            </h3>
            <p className="ai-draft-sub">
              Tulis catatan singkat, AI akan mengisi form di bawah sebagai draf untuk Anda tinjau sebelum disimpan.
            </p>
          </div>
          {token && (
            <button type="button" onClick={handleLogout} className="btn-logout">
              <LogOut size={13} />
              <span>Keluar</span>
            </button>
          )}
        </div>

        {!token ? (
          <form onSubmit={handleLogin} className="ai-login-row">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="btn-ai" disabled={authLoading}>
              {authLoading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
        ) : (
          <div className="ai-input-row">
            <textarea
              rows="2"
              placeholder="Contoh: Baru nonton Dune Part Two karya Denis Villeneuve tahun 2024 genre sci-fi rating 9.0, sudah ditonton"
              value={teksAi}
              onChange={(e) => setTeksAi(e.target.value)}
            />
            <button
              type="button"
              onClick={handleBuatDrafAi}
              className="btn-ai"
              disabled={aiLoading}
            >
              <Sparkles size={15} />
              <span>{aiLoading ? 'Memproses...' : 'Buat Draf AI'}</span>
            </button>
          </div>
        )}

        {authError && <p className="ai-error-msg">{authError}</p>}
        {aiError && <p className="ai-error-msg">{aiError}</p>}
        {aiInfo && <p className="ai-info-msg">{aiInfo}</p>}
      </div>

      <form onSubmit={handleSubmit} className="entry-form">
        <div className="form-grid">
          <div className="field-group">
            <label htmlFor="judul">Judul Film <span className="req">*</span></label>
            <input
              id="judul"
              type="text"
              placeholder="Contoh: Inception"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="sutradara">Sutradara <span className="req">*</span></label>
            <input
              id="sutradara"
              type="text"
              placeholder="Contoh: Christopher Nolan"
              value={sutradara}
              onChange={(e) => setSutradara(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="genre">Genre</label>
            <select
              id="genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
            >
              <option value="Action">Action</option>
              <option value="Drama">Drama</option>
              <option value="Sci-Fi">Sci-Fi</option>
              <option value="Horor">Horor</option>
              <option value="Komedi">Komedi</option>
              <option value="Animasi">Animasi</option>
              <option value="Thriller">Thriller</option>
              <option value="Petualangan">Petualangan</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="tahun">Tahun Rilis</label>
            <input
              id="tahun"
              type="number"
              min="1900"
              max="2099"
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="rating">Rating (1.0 - 10.0)</label>
            <input
              id="rating"
              type="number"
              step="0.1"
              min="1"
              max="10"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="status">Status Tonton</label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Belum Ditonton">Belum Ditonton</option>
              <option value="Sudah Ditonton">Sudah Ditonton</option>
            </select>
          </div>
        </div>

        <div className="field-group full-span">
          <label htmlFor="sinopsis">Sinopsis Singkat</label>
          <textarea
            id="sinopsis"
            rows="2"
            placeholder="Tulis ringkasan singkat alur cerita film..."
            value={sinopsis}
            onChange={(e) => setSinopsis(e.target.value)}
          />
        </div>

        <div className="form-footer">
          <button type="submit" className="btn-primary">
            <Plus size={16} strokeWidth={2.5} />
            <span>Simpan ke Katalog</span>
          </button>
        </div>
      </form>
    </section>
  );
}
