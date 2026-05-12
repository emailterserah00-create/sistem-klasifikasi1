import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

function App() {
  // State untuk form input
  const [nama, setNama] = useState('');
  const [jenisPelanggaran, setJenisPelanggaran] = useState('Tidak Menggunakan Helm');
  const [waktuPengamatan, setWaktuPengamatan] = useState('Siang jam 12.00');
  const [profilPelanggar, setProfilPelanggar] = useState('Remaja');

  // State untuk hasil dan riwayat
  const [hasilPrediksi, setHasilPrediksi] = useState(null);
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Fungsi untuk mengambil data dari Supabase (READ)
  const fetchRiwayat = async () => {
    const { data, error } = await supabase
      .from('riwayat')
      .select('*')
      .order('created_at', { ascending: false }); // Data terbaru di paling atas
    
    if (error) {
      console.error('Error fetching data:', error);
    } else {
      setRiwayat(data);
    }
  };

  // Jalankan fetchRiwayat saat halaman pertama kali dimuat
  useEffect(() => {
    fetchRiwayat();
  }, []);

  // 2. Fungsi Logika Decision Tree & Simpan ke Database (CREATE)
  const handlePrediksi = async (e) => {
    e.preventDefault();

    if (!nama.trim()) {
      alert("Harap masukkan nama penginput!");
      return;
    }

    setLoading(true);
    let prediksi = "";

    // Implementasi Logika Decision Tree (Rule-Based)
    if (jenisPelanggaran !== "Tidak Menggunakan Helm") {
      prediksi = "Pelanggar Pelanggaran Ganda";
    } else {
      if (waktuPengamatan === "Siang jam 12.00") {
        prediksi = profilPelanggar === "Dewasa" 
          ? "Pelanggar Dewasa Siang Hari" 
          : "Pelanggar Remaja Siang Hari";
      } else {
        // Sore jam 17.00
        prediksi = profilPelanggar === "Remaja" 
          ? "Pelanggar Remaja Sore Hari" 
          : "Pelanggar Dewasa Sore Hari";
      }
    }

    // Proses Simpan ke Tabel 'riwayat' di Supabase
    const { error } = await supabase
      .from('riwayat')
      .insert([
        { 
          nama_pengguna: nama, 
          jenis_pelanggaran: jenisPelanggaran, 
          waktu_pengamatan: waktuPengamatan, 
          profil_pelanggar: profilPelanggar, 
          hasil_prediksi: prediksi 
        }
      ]);

    if (error) {
      alert("Gagal menyimpan ke database: " + error.message);
    } else {
      setHasilPrediksi(prediksi);
      fetchRiwayat(); // Refresh tabel riwayat agar data baru muncul
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800">🚦 Sistem Klasifikasi Pelanggar</h1>
          <p className="text-gray-500 mt-1 italic">Data tersimpan secara permanen di Supabase Cloud</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Kolom Kiri: Form Input */}
          <div className="md:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">📝 Form Pengamatan</h2>
            <form onSubmit={handlePrediksi} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Nama Penginput</label>
                <input 
                  type="text" 
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Nama Anda..."
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Jenis Pelanggaran</label>
                <select 
                  value={jenisPelanggaran}
                  onChange={(e) => setJenisPelanggaran(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg bg-white"
                >
                  <option value="Tidak Menggunakan Helm">Tidak Menggunakan Helm</option>
                  <option value="Tidak Pakai Helm + Plat Tidak Ada">Tidak Pakai Helm + Plat Tidak Ada</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Waktu</label>
                <select 
                  value={waktuPengamatan}
                  onChange={(e) => setWaktuPengamatan(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg bg-white"
                >
                  <option value="Siang jam 12.00">Siang jam 12.00</option>
                  <option value="Sore jam 17.00">Sore jam 17.00</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Profil</label>
                <select 
                  value={profilPelanggar}
                  onChange={(e) => setProfilPelanggar(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg bg-white"
                >
                  <option value="Remaja">Remaja</option>
                  <option value="Dewasa">Dewasa</option>
                </select>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition"
              >
                {loading ? "Memproses..." : "🔍 Prediksi & Simpan"}
              </button>
            </form>
          </div>

          {/* Kolom Kanan: Hasil & Riwayat */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Box Hasil Prediksi */}
            {hasilPrediksi && (
              <div className="bg-green-100 border-2 border-green-400 p-6 rounded-xl shadow-md">
                <h3 className="text-xs font-bold text-green-800 uppercase tracking-wider mb-1">Hasil Klasifikasi Terakhir:</h3>
                <p className="text-3xl font-black text-gray-900">{hasilPrediksi}</p>
              </div>
            )}

            {/* Tabel Riwayat */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-lg font-semibold text-gray-700">🗄️ Riwayat Database Cloud</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3">Waktu Input</th>
                      <th className="px-6 py-3">Penginput</th>
                      <th className="px-6 py-3">Hasil Cluster</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riwayat.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="px-6 py-8 text-center text-gray-400 italic">
                          Belum ada riwayat di database.
                        </td>
                      </tr>
                    ) : (
                      riwayat.map((row) => (
                        <tr key={row.id} className="border-b hover:bg-gray-50 transition">
                          <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                            {new Date(row.created_at).toLocaleString('id-ID')}
                          </td>
                          <td className="px-6 py-4 font-bold text-gray-800">{row.nama_pengguna}</td>
                          <td className="px-6 py-4 font-bold text-blue-600">
                            {row.hasil_prediksi}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;