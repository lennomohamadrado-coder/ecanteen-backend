
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth'); 
const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // Supaya bisa menerima data JSON dari frontend
app.use('/api/auth', authRoutes);

// Koneksi ke MongoDB
// === BAGIAN KONEKSI YANG SUDAH DIPERBAIKI (DEBUG MODE) ===
const dbURI = process.env.MONGO_URI;

console.log("========================================");
console.log("Isi MONGO_URI yang terbaca:", dbURI ? "DITEMUKAN" : "KOSONG (undefined)");
console.log("========================================");

if (!dbURI) {
  console.log("⚠️ Tips: Jika kosong, coba ganti process.env.MONGO_URI di bawah dengan string URL MongoDB Atlas langsung (pakai tanda petik) untuk sementara.");
}

// === HUBUNGKAN LANGSUNG KE MONGODB ATLAS (TANPA .ENV) ===
// Ganti string di bawah dengan Connection String milikmu yang asli dari MongoDB Atlas
const URL_MONGODB_ATL_AS = "mongodb+srv://munjung400_db_user:Lenno_2007@cluster0.mafjncq.mongodb.net/?appName=Cluster0";

mongoose.connect(URL_MONGODB_ATL_AS)
  .then(() => console.log('🟢 Terhubung ke MongoDB Atlas dengan sukses!'))
  .catch(err => {
    console.error('❌ Gagal koneksi database karena:');
    console.error(err.message);
  });
// =======================================================
// =======================================================
// Route Testing
app.get('/', (req, res) => {
  res.send('API E-Canteen Berjalan...');
});

// Jalankan Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Model Pesanan (Pengganti struktur Firestore)
const Order = mongoose.model('Order', new mongoose.Schema({
  customerName: String,  // <-- Tambahkan ini
  customerClass: String, // <-- Tambahkan ini
  items: Array,
  price: Number,
  deliveryMethod: String,
  deliveryAddress: String,
  paymentMethod: String,
  status: { type: String, default: 'Menunggu Konfirmasi' },
  tanggal: { type: Date, default: Date.now }
}));
// API Endpoint untuk menerima checkout dari Frontend
app.post('/api/checkout', async (req, res) => {
  try {
    const newOrder = new Order(req.body);
    await newOrder.save();
    res.status(201).json({ success: true, message: 'Pesanan berhasil disimpan di MongoDB!', orderId: newOrder._id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 1. API untuk mengambil semua pesanan (Untuk Dashboard Penjual)
app.get('/api/orders', async (req, res) => {
  try {
    // Mengambil semua pesanan dan mengurutkannya dari yang paling baru (descending)
    const orders = await Order.find().sort({ tanggal: -1 });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 2. API untuk memperbarui status pesanan (Terima / Selesai / Ditolak)
app.put('/api/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const updatedOrder = await Order.findByIdAndUpdate(id, { status }, { new: true });
    res.status(200).json({ success: true, message: 'Status berhasil diperbarui!', updatedOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// RUTE UNTUK MENGUPDATE STATUS PESANAN (Taruh di server.js atau file routes)
app.put('/api/checkout/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // Menerima status baru dari frontend penjual

    // Cari pesanan berdasarkan ID dan update statusnya
    const updatedOrder = await mongoose.model('Pesanan').findByIdAndUpdate(
      id, 
      { status: status }, 
      { new: true }
    );

    res.json({ success: true, message: "Status pesanan diperbarui!", updatedOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

