const cors = require('cors');
const express = require("express");
const pool = require("./db");
const app = express();
app.use(cors());
app.use(express.json());
const PORT = 3000;

//1.Mengambil seluruh alat
app.get("/api/alat", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM alat  p
      JOIN kategori_alat a ON p.id_kategori = a.id_kategori
      ORDER BY id_alat`,
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil seluruh alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data alat",
    });
  }
});

//2.Mengambil satu alat berdasarkan ID
app.get("/api/alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "ID alat harus berupa bilangan bulat positif",
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM alat WHERE id_alat = $1",
      [id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Alat tidak ditemukan",
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil alat:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data alat",
    });
  }
});

//3.DELETE ALAT
app.delete("/api/alat/:id", async (req, res) => {
    const id = req.params.id;

    try {

        // Mengecek apakah alat masih dipinjam
        const cekPeminjaman = await pool.query(
            `SELECT id_peminjaman
             FROM peminjaman
             WHERE id_alat = $1
             AND status = 'Dipinjam'
             LIMIT 1`,
            [id]
        );

        // Jika masih dipinjam, batalkan penghapusan
        if (cekPeminjaman.rowCount > 0) {
            return res.status(409).json({
                message: "Alat masih dipinjam dan tidak dapat dihapus!"
            });
        }

        // Menghapus alat jika tidak sedang dipinjam
        const result = await pool.query(
            `DELETE FROM alat
             WHERE id_alat = $1
             RETURNING *`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Data alat tidak ditemukan"
            });
        }

        res.json({
            message: "Data alat sudah dihapus"
        });

    } catch (error) {

        console.error("Gagal menghapus alat:", error);

        res.status(500).json({
            message: "Terjadi kesalahan saat menghapus alat"
        });

    }
});

//4.CREATE ALAT
app.post("/api/alat", async (req, res) => {
  const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;
  if (!nama_alat || !stok < 0) {
    return res.status(400).json({ message: "Data alat tidak valid" });
  }
  try {
    const result = await pool.query(
      `INSERT INTO alat         ( id_kategori, nama_alat, kondisi, stok, lokasi )        
      VALUES ($1, $2, $3, $4, $5)        RETURNING *`,
      [id_kategori, nama_alat.trim(), kondisi.trim(), stok, lokasi],
    );
    res
      .status(201)
      .json({ message: "Alat berhasil ditambahkan", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal menambahkan alat:", error.message);
    res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menambahkan alat" });
  }
});

//5.UPDATE ALAT
app.put("/api/alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID alat tidak valid" });
  }
  try {
    const result = await pool.query(
      `UPDATE alat SET nama_alat = $1, kondisi = $2, stok = $3, lokasi = $4 WHERE id_alat = $5 RETURNING *`,
      [nama_alat.trim(), kondisi.trim(), stok, lokasi, id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Alat tidak ditemukan" });
    }
    res
      .status(200)
      .json({ message: "Alat berhasil diperbarui", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal memperbarui alat:", error.message);
    res
      .status(500)
      .json({ message: "Terjadi kesalahan saat memperbarui alat" });
  }
});

//6.Mengambil seluruh kategori
app.get("/api/kategori_alat", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM kategori_alat ORDER BY id_kategori",
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil seluruh kategori:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data kategori",
    });
  }
});

//7.Mengambil satu kategori berdasarkan ID
app.get("/api/kategori_alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "ID kategori harus berupa bilangan bulat positif",
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM kategori_alat WHERE id_kategori = $1",
      [id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan",
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil kategori:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data kategori",
    });
  }
});

  //8.DELETE KATEGORI
app.delete("/api/kategori_alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID Kategori tidak valid" });
  }
  // const id = parseInt(req.params.id)
  pool.query(`delete from kategori_alat WHERE id_kategori = ${id}`, (err, result) => {
    if (!err) {
      res.send("Berhasil hapus data kategori");
    } else {
      res.send(err.message);
    }
  });
});

//9.CREATE KATEGORI
app.post("/api/kategori_alat", async (req, res) => {
  const { nama_kategori, deskripsi } = req.body;
  if (!nama_kategori) {
    return res.status(400).json({ message: "Data kategori tidak valid" });
  }
  try {
    const result = await pool.query(
      `INSERT INTO kategori_alat         ( nama_kategori, deskripsi )        
      VALUES ($1, $2)        RETURNING *`,
      [nama_kategori.trim(), deskripsi.trim()],
    );
    res
      .status(201)
      .json({ message: "Kategori berhasil ditambahkan", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal menambahkan kategori:", error.message);
    res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menambahkan kategori" });
  }
});

//10.UPDATE KATEGORI
app.put("/api/kategori_alat/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { nama_kategori, deskripsi } = req.body;
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID Kategori tidak valid" });
  }
  try {
    const result = await pool.query(
      `UPDATE kategori_alat SET nama_kategori = $1 WHERE deskripsi = $2 RETURNING *`,
       [nama_kategori, deskripsi, id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Kategori tidak ditemukan" });
    }
    res
      .status(200)
      .json({ message: "Kategori berhasil diperbarui", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal memperbarui kategori:", error.message);
    res
      .status(500)
      .json({ message: "Terjadi kesalahan saat memperbarui kategori" });
  }
});

//11.Mengambil seluruh peminjaman
app.get("/api/peminjaman", async (req, res) => {
    try {
    const result = await pool.query(
      `SELECT * FROM peminjaman  p
      JOIN alat a ON p.id_alat = a.id_alat
      ORDER BY id_peminjaman`,
    );
        res.json(result.rows);

    } catch (error) {
        console.error("Gagal mengambil data peminjaman:", error.message);

        res.status(500).json({
            message: "Gagal memuat data peminjaman"
        });
    }
});

//12.Mengambil satu peminjamn berdasarkan ID
app.get("/api/peminjaman/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "ID peminjaman harus berupa bilangan bulat positif",
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM peminjaman WHERE id_peminjaman = $1",
      [id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Peminjaman tidak ditemukan",
      });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengambil peminjaman:", error.message);
    res.status(500).json({
      message: "Terjadi kesalahan saat mengambil data peminjaman",
    });
  }
});

//13.DELETE PEMINJAMAN
app.delete("/api/peminjaman/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID Peminjaman tidak valid" });
  }
  // const id = parseInt(req.params.id)
  pool.query(`delete from peminjaman WHERE id_peminjaman = ${id}`, (err, result) => {
    if (!err) {
      res.send("Berhasil hapus data peminjaman");
    } else {
      res.send(err.message);
    }
  });
});

//14.CREATE PEMINJAMAN
app.post("/api/peminjaman", async (req, res) => {
  const { id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah } = req.body;
  if (!nama_peminjam || tanggal_pinjam === Date || tanggal_kembali === Date || !jumlah > 0 ) {
    return res.status(400).json({ message: "Data peminjaman tidak valid" });
  }
  try {

    // Validasi jumlah peminjaman
if (!Number.isInteger(Number(jumlah)) || Number(jumlah) <= 0) {
    return res.status(400).json({
        message: "Jumlah peminjaman harus lebih dari 0."
    });
}

// Mengecek stok alat yang tersedia
const cekStok = await pool.query(
    `SELECT 
        a.stok - COALESCE(
            SUM(
                CASE 
                    WHEN p.status = 'Dipinjam' THEN p.jumlah
                    ELSE 0
                END
            ), 0
        ) AS stok_tersedia
     FROM alat a
     LEFT JOIN peminjaman p ON a.id_alat = p.id_alat
     WHERE a.id_alat = $1
     GROUP BY a.id_alat, a.stok`,
    [id_alat]
);

if (cekStok.rowCount === 0) {
    return res.status(404).json({
        message: "Alat tidak ditemukan."
    });
}

const stokTersedia = Number(cekStok.rows[0].stok_tersedia);

// Menolak jika jumlah melebihi stok
if (Number(jumlah) > stokTersedia) {
    return res.status(400).json({
        message: `Jumlah alat melebihi stok yang tersedia. Stok tersedia: ${stokTersedia}.`
    });
}

    const result = await pool.query(  
      `INSERT INTO peminjaman         ( id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah )        
      VALUES ($1, $2, $3, $4, $5, $6)        RETURNING *`,
      [id_alat, nama_peminjam.trim(), kelas.trim(), tanggal_pinjam, tanggal_kembali, jumlah],
    );
    res
      .status(201)
      .json({ message: "Peminjaman berhasil ditambahkan", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal menambahkan peminjaman:", error.message);
    res
      .status(500)
      .json({ message: "Terjadi kesalahan saat menambahkan peminjaman" });
  }
});

//15.UPDATE PEMINJAMAN
app.put("/api/peminjaman/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { id_alat, nama_peminjam, kelas, tanggal_pinjam, tanggal_kembali, jumlah, status } = req.body;
  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({ message: "ID Kategori tidak valid" });
  }
  try {
   const result = await pool.query(
    `UPDATE peminjaman
     SET nama_peminjam = $1,
         kelas = $2,
         id_alat = $3,
         tanggal_pinjam = $4,
         tanggal_kembali = $5,
         jumlah = $6,
         status = $7
     WHERE id_peminjaman = $8
     RETURNING *`,
    [
        nama_peminjam.trim(),
        kelas.trim(),
        id_alat,
        tanggal_pinjam,
        tanggal_kembali,
        jumlah,
        status,
        id
    ]
);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Peminjam tidak ditemukan" });
    }
    res
      .status(200)
      .json({ message: "Peminjam berhasil diperbarui", data: result.rows[0] });
  } catch (error) {
    console.error("Gagal memperbarui peminjaman:", error.message);
    res
      .status(500)
      .json({ message: "Terjadi kesalahan saat memperbarui peminjaman" });
  }
});

// Menandai barang sudah dikembalikan
app.put("/api/peminjaman/:id/kembalikan", async (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "ID peminjaman tidak valid"
        });
    }

    try {

        const result = await pool.query(
            `UPDATE peminjaman
             SET tanggal_kembali = CURRENT_DATE,
                 status = 'Dikembalikan'
             WHERE id_peminjaman = $1
             AND status <> 'Dikembalikan'
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Peminjaman tidak ditemukan atau sudah dikembalikan"
            });
        }

        res.status(200).json({
            message: "Barang berhasil dikembalikan",
            data: result.rows[0]
        });

    } catch (error) {

        console.error("Gagal mengembalikan barang:", error.message);

        res.status(500).json({
            message: "Terjadi kesalahan saat mengembalikan barang"
        });

    }

});


app.listen(PORT, () => {            
  console.log(`Server berjalan di port ${PORT}`);
});