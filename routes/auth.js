const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User'); // Mengambil schema User yang kita rancang kemarin

// ==========================================
// 1. JALUR REGISTER (DAFTAR AKUN)
// ==========================================
router.post('/register', async (req, res) => {
  try {
    const { username, password, namaLengkap, kelas } = req.body;

    // Cek apakah username sudah pernah dipakai orang lain
    const userExist = await User.findOne({ username });
    if (userExist) {
      return res.status(400).json({ success: false, message: "Username sudah terdaftar!" });
    }

    // Prosedur Keamanan: Acak password asli siswa menggunakan bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Buat objek user baru dengan password yang sudah diacak
    const userBaru = new User({
      username,
      password: hashedPassword, // Simpan versi acaknya
      namaLengkap,
      kelas
    });

    // Simpan permanen ke MongoDB Atlas
    await userBaru.save();
    res.status(201).json({ success: true, message: "Akun berhasil dibuat! Silakan login." });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// 2. JALUR LOGIN (MASUK AKUN)
// ==========================================
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Cari siswa berdasarkan username-nya
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ success: false, message: "Username tidak ditemukan!" });
    }

    // Bandingkan password yang diketik dengan password terenkripsi di database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Password salah!" });
    }

    // Jika sukses cocok, kirim data diri siswa kembali ke frontend
    res.status(200).json({
      success: true,
      message: "Login berhasil!",
      user: {
        namaLengkap: user.namaLengkap,
        kelas: user.kelas
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;