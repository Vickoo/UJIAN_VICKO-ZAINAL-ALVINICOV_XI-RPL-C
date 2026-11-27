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
// 5. MEMUAT DATA alat DARI BACKEND
// ==========================================

async function loadalat() {

    const alatList = document.getElementById("alat-list");

    if (!alatList) {
        console.error("Elemen alat-list tidak ditemukan!");
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/alat");

        if (!response.ok) {
            throw new Error("Gagal mengambil data alat");
        }

        const result = await response.json();

        console.log("Data alat:", result);

        alatList.innerHTML = "";

        if (Array.isArray(result) && result.length > 0) {

            result.forEach((alat, index) => {

                const row = document.createElement("tr");
                row.dataset.id = alat.id_alat;
                row.className = "hover:bg-gray-50 transition-colors";

                const values = [
                    index + 1,
                    alat.nama_alat,
                    alat.kondisi,
                    alat.stok,
                    alat.lokasi,
                    alat.nama_kategori,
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
                btnEdit.className = "bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg text-xs mr-2";

                btnEdit.addEventListener("click", () => {
                    editAlat(alat);
                });

                // Tombol Hapus
                const btnDelete = document.createElement("button");

                btnDelete.textContent = "Hapus";
                btnDelete.className = "bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-xs";

                btnDelete.addEventListener("click", () => {
                    deleteAlat(alat.id_alat, row);
                });

                actionCell.appendChild(btnEdit);
                actionCell.appendChild(btnDelete);

                row.appendChild(actionCell);

                alatList.appendChild(row);

            });

        } else {

            alatList.innerHTML = `
                <tr>
                    <td colspan="5" class="py-6 text-center text-gray-500">
                        Belum ada peminjam.
                    </td>
                </tr>
            `;

        }

    } catch (error) {

        console.error("Gagal memuat alat:", error);

        alatList.innerHTML = `
            <tr>
                <td colspan="5" class="py-6 text-center text-red-500">
                    Gagal memuat data peminjam. Periksa koneksi backend.
                </td>
            </tr>
        `;

    }

}

// ==========================================
// EDIT DATA ALAT
// ==========================================

let editingAlatId = null;

function editAlat(alat) {

    editingAlatId = alat.id_alat;

    console.log("Data alat:", alat);
    console.log("ID alat:", editingAlatId);
    
    // Mengisi form dengan data lama
    document.getElementById("namaAlat").value = alat.nama_alat;
    document.getElementById("kondisi").value = alat.kondisi;
    document.getElementById("stok").value = alat.stok;
    document.getElementById("lokasi").value = alat.lokasi;
    document.getElementById("id_kategori").value = alat.id_kategori;

    // Mengubah judul modal
    document.getElementById("judulModal").textContent = "Edit Data Alat";

    // Mengubah teks tombol
    document.getElementById("btnSubmitForm").textContent = "Simpan Perubahan";

    // Membuka modal
    const modal = document.getElementById("modalTambah");

    modal.classList.remove("hidden");
    modal.classList.add("flex");

}

async function deleteAlat(id, row) {

    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus alat ini?"
    );

    if (!konfirmasi) {
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:3000/api/alat/${id}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Gagal menghapus alat");
        }

        // Hapus baris tabel jika berhasil
        row.remove();

        showResponseMessage("Data alat sudah dihapus", true);

    } catch (error) {

        console.error("Gagal menghapus alat:", error);

        showResponseMessage(error.message, false);

    }
}
// ==========================================
// 6. MEMUAT KATEGORI DARI BACKEND
// ==========================================

async function loadkategori() {

    const kategoriSelect = document.getElementById("id_kategori");

    if (!kategoriSelect) {
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/kategori_alat");

        if (!response.ok) {
            throw new Error("Gagal mengambil kategori");
        }

        const result = await response.json();

        kategoriSelect.innerHTML = `
            <option value="">-- Pilih Kategori --</option>
        `;

        result.forEach(kategori => {

            const option = document.createElement("option");

            option.value = kategori.id_kategori;
            option.textContent = kategori.nama_kategori;

            kategoriSelect.appendChild(option);

        });

    } catch (error) {

        console.error("Gagal memuat kategori:", error);

        kategoriSelect.innerHTML = `
            <option value="">Gagal memuat kategori</option>
        `;

    }

}

// ==========================================
// 7. PENGATURAN MODAL
// ==========================================

function setupModal() {

    const modalalat = document.getElementById("modalTambah");

    const btnBukaModal = document.getElementById("btnBukaModal");
    const btnTutupModal = document.getElementById("btnTutupModal");
    const btnBatal = document.getElementById("btnBatal");

    const formTambahalat = document.getElementById("formTambahalat");

    if (!modalalat || !formTambahalat) {
        return;
    }

    function bukaModal() {

        editingAlatId = null;

        formTambahalat.reset();

        document.getElementById("judulModal").textContent = "Tambah Alat Baru";

        document.getElementById("btnSubmitForm").textContent = "Simpan Alat";

        modalalat.classList.remove("hidden");
        modalalat.classList.add("flex");

    }

    function tutupModal() {

        modalalat.classList.add("hidden");
        modalalat.classList.remove("flex");

        formTambahalat.reset();

        editingAlatId = null;

        document.getElementById("judulModal").textContent = "Tambah Alat Baru";

        document.getElementById("btnSubmitForm").textContent = "Simpan Alat";

        document.getElementById("message-area").textContent = "";

    }

    btnBukaModal?.addEventListener("click", bukaModal);
    btnTutupModal?.addEventListener("click", tutupModal);
    btnBatal?.addEventListener("click", tutupModal);

}

// ==========================================
// TAMBAH DAN EDIT DATA ALAT
// ==========================================

function setupalatForm() {

    const formTambahalat = document.getElementById("formTambahalat");

    if (!formTambahalat) {
        return;
    }

    formTambahalat.addEventListener("submit", async function (event) {

        event.preventDefault();

        const messageArea = document.getElementById("message-area");
        const submitButton = document.getElementById("btnSubmitForm");

        const alatData = {
            nama_alat: document.getElementById("namaAlat").value,
            kondisi: document.getElementById("kondisi").value,
            stok: Number(document.getElementById("stok").value),
            lokasi: document.getElementById("lokasi").value,
            id_kategori: Number(document.getElementById("id_kategori").value)
        };

        // Validasi
        if (!alatData.id_kategori) {
            messageArea.textContent = "Silakan pilih kategori terlebih dahulu.";
            messageArea.className = "text-sm text-red-600";
            return;
        }

        // Menentukan tambah atau edit
        const isEdit = editingAlatId !== null;

        const url = isEdit
            ? `http://localhost:3000/api/alat/${editingAlatId}`
            : "http://localhost:3000/api/alat";

        const method = isEdit ? "PUT" : "POST";

        try {

            submitButton.disabled = true;

            submitButton.textContent = "Menyimpan...";

            const response = await fetch(url, {

                method: method,

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(alatData)

            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Gagal menyimpan data alat");
            }

            messageArea.textContent = isEdit
                ? "Data alat berhasil diperbarui!"
                : "Alat berhasil ditambahkan!";

            messageArea.className = "text-sm text-green-600";

            showResponseMessage(result.message || messageArea.textContent);

            // Reset form dan mode edit
            formTambahalat.reset();

            editingAlatId = null;

            // Memperbarui tabel
            await loadalat();

            // Menutup modal
            setTimeout(() => {

                const modal = document.getElementById("modalTambah");

                modal.classList.add("hidden");
                modal.classList.remove("flex");

                document.getElementById("judulModal").textContent = "Tambah Alat Baru";

                submitButton.textContent = "Simpan Alat";

                messageArea.textContent = "";

            }, 1000);

        } catch (error) {

            console.error("Gagal menyimpan alat:", error);

            messageArea.textContent = error.message;

            messageArea.className = "text-sm text-red-600";

        } finally {

            submitButton.disabled = false;

            if (editingAlatId !== null) {
                submitButton.textContent = "Simpan Perubahan";
            } else {
                submitButton.textContent = "Simpan Alat";
            }

        }

    });

}



// ==========================================
// 9. MENJALANKAN SEMUA FUNGSI
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    setupSidebar();

    setupModal();

    setupalatForm();

    loadkategori();

    loadalat();

});

function showResponseMessage(message) {
    const response = document.getElementById("responseMessage");

      if (!response) return;

    response.textContent = message;
    response.className = true
     ? "mb-4 p-3 rounded-lg bg-green-100 text-green-700"
     : "mb-4 p-3 rounded-lg bg-red-100 text-red-700";
}