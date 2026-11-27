// ==========================================
// 4. SIDEBAR RESPONSIVE
// ==========================================

function setupSidebar() {

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (!menuToggle || !sidebar || !sidebarOverlay) {
        return;
    }

    function toggleSidebar() {

        sidebar.classList.toggle("-translate-x-full");
        sidebarOverlay.classList.toggle("hidden");

    }

    menuToggle.addEventListener("click", toggleSidebar);
    sidebarOverlay.addEventListener("click", toggleSidebar);

}


// ==========================================
// 5. MEMUAT DATA PEMINJAMAN DARI BACKEND
// ==========================================

async function loadpeminjaman() {

    const peminjamanList = document.getElementById("peminjaman-list");

    if (!peminjamanList) {
        console.error("Elemen peminjaman-list tidak ditemukan!");
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/peminjaman");

        if (!response.ok) {
            throw new Error("Gagal mengambil data peminjaman");
        }

        const result = await response.json();

        console.log("Data peminjaman:", result);

        peminjamanList.innerHTML = "";

        if (Array.isArray(result) && result.length > 0) {

            result.forEach((peminjaman, index) => {

                const row = document.createElement("tr");

                row.className = "hover:bg-gray-50 transition-colors";

                const values = [
                    index + 1,
                    peminjaman.nama_peminjam,
                    peminjaman.kelas,
                    formatTanggal(peminjaman.tanggal_pinjam),
                    peminjaman.status === "Dipinjam"
                        ? "-"
                        : formatTanggal(peminjaman.tanggal_kembali),
                    peminjaman.jumlah,
                    peminjaman.status,
                    peminjaman.nama_alat,
                ];

                values.forEach((value, cellIndex) => {

                    const cell = document.createElement("td");

                    cell.className = "py-4 px-4";

                    if (cellIndex === 0 || cellIndex === 2 || cellIndex === 4) {
                        cell.classList.add("text-center");
                    }

                    if (cellIndex === 3) {
                        cell.classList.add("text-right");
                    }

                    cell.textContent = value ?? "-";

                    row.appendChild(cell);

                });

                // Membuat kolom aksi
                const actionCell = document.createElement("td");

                actionCell.className = "py-4 px-4 text-center";

                // Tombol Edit
                const btnEdit = document.createElement("button");

                btnEdit.textContent = "Edit";
                btnEdit.className = "bg-yellow-500 hover:bg-yellow-600   text-white px-3 py-1 rounded-lg text-xs mr-2";

                btnEdit.addEventListener("click", () => {
                    editPeminjaman(peminjaman);
                });

                const btnKembali = document.createElement("button");

                btnKembali.textContent = "Kembalikan";
                btnKembali.className =
                    "bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-xs";

                // Atur tampilan tombol berdasarkan status
                if (peminjaman.status === "Dikembalikan") {

                    btnKembali.disabled = true;
                    btnKembali.textContent = "Sudah Kembali";
                    btnKembali.className =
                        "bg-gray-400 text-white px-3 py-1 rounded-lg text-xs cursor-not-allowed";

                } else if (peminjaman.status === "Terlambat") {

                    btnKembali.textContent = "Kembalikan";
                    btnKembali.className =
                        "bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-xs";

                }

                // Event tombol pengembalian
                btnKembali.addEventListener("click", () => {
                    kembalikanPeminjaman(peminjaman.id_peminjaman);
                });

                actionCell.appendChild(btnEdit);
                actionCell.appendChild(btnKembali);

                row.appendChild(actionCell);
                peminjamanList.appendChild(row);

            });

        } else {

            peminjamanList.innerHTML = `
                <tr>
                    <td colspan="5" class="py-6 text-center text-gray-500">
                        Belum ada peminjam.
                    </td>
                </tr>
            `;

        }

    } catch (error) {

        console.error("Gagal memuat produk:", error);

        peminjamanList.innerHTML = `
            <tr>
                <td colspan="5" class="py-6 text-center text-red-500">
                    Gagal memuat data peminjam. Periksa koneksi backend.
                </td>
            </tr>
        `;

    }

}

// ==========================================
// EDIT DATA PEMINJAMAN
// ==========================================


let editingPeminjamanId = null;

async function editPeminjaman(peminjaman) {

    editingPeminjamanId = peminjaman.id_peminjaman;

    await loadalat();

    document.getElementById("namaPeminjam").value = peminjaman.nama_peminjam;
    document.getElementById("kelas").value = peminjaman.kelas;
    document.getElementById("pinjam").value = formatTanggal(peminjaman.tanggal_pinjam);

    document.getElementById("kembali").value =
        peminjaman.tanggal_kembali
            ? formatTanggal(peminjaman.tanggal_kembali)
            : "";

    document.getElementById("jumlah").value = peminjaman.jumlah;
    document.getElementById("id_alat").value = peminjaman.id_alat;

    // Tampilkan pilihan status saat edit
    document.getElementById("statusContainer").classList.remove("hidden");

    // Isi status sesuai data database
    document.getElementById("editStatus").value = peminjaman.status;

    document.getElementById("judulModalP").textContent = "Edit Data Peminjaman";
    document.getElementById("btnSubmitForm").textContent = "Simpan Perubahan";

    const modal = document.getElementById("modalPeminjaman");

    modal.classList.remove("hidden");
    modal.classList.add("flex");
}



// ==========================================
// 6. MEMUAT KATEGORI DARI BACKEND
// ==========================================

async function loadalat() {

    const alatSelect = document.getElementById("id_alat");

    if (!alatSelect) {
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/alat");

        if (!response.ok) {
            throw new Error("Gagal mengambil data alat");
        }

        const result = await response.json();

        alatSelect.innerHTML = `
            <option value="">-- Pilih alat --</option>
        `;

        result.forEach(alat => {

            const option = document.createElement("option");

            option.value = alat.id_alat;
            option.textContent = alat.nama_alat;

            alatSelect.appendChild(option);

        });

    } catch (error) {

        console.error("Gagal memuat alat:", error);

        alatSelect.innerHTML = `
            <option value="">Gagal memuat alat</option>
        `;

    }

}

function setupModalP() {

    const modalPeminjaman = document.getElementById("modalPeminjaman");

    const btnBukaModalP = document.getElementById("btnBukaModalP");
    const btnTutupModalP = document.getElementById("btnTutupModalP");
    const btnBatalP = document.getElementById("btnBatalP");

    const formTambahPeminjaman = document.getElementById("formTambahPeminjaman");

    if (!modalPeminjaman || !formTambahPeminjaman) {
        return;
    }

    function bukaModalP() {

        editingPeminjamanId = null;

        formTambahPeminjaman.reset();

        document.getElementById("statusContainer").classList.add("hidden");

        document.getElementById("judulModalP").textContent = "Tambah Peminjaman Baru";

        document.getElementById("btnSubmitForm").textContent = "Simpan Peminjaman";

        modalPeminjaman.classList.remove("hidden");
        modalPeminjaman.classList.add("flex");

    }

    function tutupModalP() {

        modalPeminjaman.classList.add("hidden");
        modalPeminjaman.classList.remove("flex");

        formTambahPeminjaman.reset();

        editingPeminjamanId = null;

        document.getElementById("statusContainer").classList.add("hidden");

        document.getElementById("judulModalP").textContent = "Tambah Peminjaman Baru";

        document.getElementById("btnSubmitForm").textContent = "Simpan Peminjaman";

        document.getElementById("message-area").textContent = "";

    }

    btnBukaModalP?.addEventListener("click", bukaModalP);
    btnTutupModalP?.addEventListener("click", tutupModalP);
    btnBatalP?.addEventListener("click", tutupModalP);

}


// ==========================================
// 8. MENAMBAHKAN PEMINJAMAN KE DATABASE
// ==========================================


function setuppeminjamanForm() {

    const formTambahPeminjaman = document.getElementById("formTambahPeminjaman");

    if (!formTambahPeminjaman) {
        return;
    }

    formTambahPeminjaman.addEventListener("submit", async function (event) {

        event.preventDefault();

        const messageArea = document.getElementById("message-area");
        const submitButton = document.getElementById("btnSubmitForm");

        // Tentukan apakah sedang tambah atau edit
        const isEdit = editingPeminjamanId !== null;

        const peminjamanData = {
            nama_peminjam: document.getElementById("namaPeminjam").value.trim(),
            kelas: document.getElementById("kelas").value.trim(),
            id_alat: Number(document.getElementById("id_alat").value),
            tanggal_pinjam: document.getElementById("pinjam").value,
            tanggal_kembali: document.getElementById("kembali").value || null,
            jumlah: Number(document.getElementById("jumlah").value),

            status: isEdit
                ? document.getElementById("editStatus").value
                : "Dipinjam"
        };

        // VALIDASI ALAT
        if (!peminjamanData.id_alat) {
            messageArea.textContent = "Silakan pilih alat terlebih dahulu.";
            messageArea.className = "text-sm text-red-600";
            return;
        }

        const url = isEdit
            ? `http://localhost:3000/api/peminjaman/${editingPeminjamanId}`
            : "http://localhost:3000/api/peminjaman";

        const method = isEdit ? "PUT" : "POST";

        try {

            submitButton.disabled = true;
            submitButton.textContent = "Menyimpan...";

            const response = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(peminjamanData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Gagal menyimpan data peminjaman");
            }

            messageArea.textContent = isEdit
                ? "Data peminjaman berhasil diperbarui!"
                : "Peminjaman berhasil ditambahkan!";

            messageArea.className = "text-sm text-green-600";

            showResponseMessage(result.message || messageArea.textContent);

            formTambahPeminjaman.reset();

            editingPeminjamanId = null;

            await loadpeminjaman();

            setTimeout(() => {

                const modal = document.getElementById("modalPeminjaman");

                modal.classList.add("hidden");
                modal.classList.remove("flex");

                document.getElementById("statusContainer").classList.add("hidden");

                document.getElementById("judulModalP").textContent = "Tambah Peminjaman Baru";

                submitButton.textContent = "Simpan Peminjaman";

                messageArea.textContent = "";

            }, 1000);

        } catch (error) {

            console.error("Gagal menyimpan peminjaman:", error);

            messageArea.textContent = error.message;
            messageArea.className = "text-sm text-red-600";

        } finally {

            submitButton.disabled = false;

            submitButton.textContent = editingPeminjamanId !== null
                ? "Simpan Perubahan"
                : "Simpan Peminjaman";

        }

    });

}


function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    return String(tanggal).slice(0, 10);
}

async function kembalikanPeminjaman(id) {

    const konfirmasi = confirm(
        "Apakah barang ini benar-benar sudah dikembalikan?"
    );

    if (!konfirmasi) {
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:3000/api/peminjaman/${id}/kembalikan`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Gagal memperbarui peminjaman");
        }

        showResponseMessage("Barang berhasil dikembalikan!");

        // Memuat ulang tabel tanpa refresh halaman
        await loadpeminjaman();

    } catch (error) {

        console.error("Gagal mengembalikan barang:", error);

        alert(error.message);

    }
}

// ==========================================
// 9. MENJALANKAN SEMUA FUNGSI
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    setupSidebar();

    setupModalP();

    setuppeminjamanForm();

    loadpeminjaman();

    loadalat();

});

function showResponseMessage(message) {

    const response = document.getElementById("responseMessage");

    if (!response) return;

    response.textContent = message;

    response.className = "mb-4 p-3 rounded-lg bg-green-100 text-green-700";
}