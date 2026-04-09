(function () {
  "use strict";

  // Constants
  const USERS_KEY = "users";
  const CURRENT_KEY = "currentUser";
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

  // DOM Elements
  const elements = {
    avatar: document.getElementById("avatar"),
    nameText: document.getElementById("nameText"),
    classText: document.getElementById("classText"),
    idText: document.getElementById("idText"),
    tglLahirText: document.getElementById("tglLahirText"),
    kelasText: document.getElementById("kelasText"),
    jenisKelaminText: document.getElementById("jenisKelaminText"),
    umurText: document.getElementById("umurText"),
    editBtn: document.getElementById("editBtn"),
    logoutBtn: document.getElementById("logoutBtn"),
    editForm: document.getElementById("editForm"),
    fNama: document.getElementById("fNama"),
    fFoto: document.getElementById("fFoto"),
    fTglLahir: document.getElementById("fTglLahir"),
    fKelas: document.getElementById("fKelas"),
    fJurusan: document.getElementById("fJurusan"),
    saveBtn: document.getElementById("saveBtn"),
    cancelBtn: document.getElementById("cancelBtn"),
  };

  // Helper Functions
  function readUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    } catch (e) {
      console.error("Error reading users:", e);
      return [];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      return true;
    } catch (e) {
      console.error("Error saving users:", e);
      alert("Gagal menyimpan data. Storage mungkin penuh.");
      return false;
    }
  }

  function findUser(identifier) {
    return readUsers().find(
      (u) =>
        u.identifier && u.identifier.toLowerCase() === identifier.toLowerCase()
    );
  }

  function updateUser(updated) {
    const users = readUsers();
    const idx = users.findIndex(
      (u) =>
        u.identifier &&
        u.identifier.toLowerCase() === updated.identifier.toLowerCase()
    );
    if (idx !== -1) {
      users[idx] = updated;
      return saveUsers(users);
    }
    return false;
  }

  function calculateAge(birthDate) {
    if (!birthDate) return "-";
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age + " tahun";
  }

  function formatDate(dateString) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    const options = { year: "numeric", month: "long", day: "numeric" };
    return date.toLocaleDateString("id-ID", options);
  }

  function getFullKelas(kelas, jurusan) {
    if (!kelas) return "-";
    if (jurusan) return kelas + " " + jurusan;
    return kelas;
  }

  function render(user) {
    elements.avatar.src = user.fotoBase64 || elements.avatar.src;
    elements.nameText.textContent = user.nama || "(Belum diisi)";
    elements.idText.textContent = user.identifier || "-";
    elements.tglLahirText.textContent = formatDate(user.tglLahir);
    elements.kelasText.textContent = getFullKelas(user.kelas, user.jurusan);
    elements.jenisKelaminText.textContent = user.jenisKelamin || "-";
    elements.umurText.textContent = calculateAge(user.tglLahir);

    // Update display di header
    elements.classText.textContent =
      "Kelas: " + getFullKelas(user.kelas, user.jurusan);
  }

  function showEditForm() {
    elements.fNama.value = currentUser.nama || "";
    elements.fFoto.value = "";
    elements.fTglLahir.value = currentUser.tglLahir || "";
    elements.fKelas.value = currentUser.kelas || "";
    elements.fJurusan.value = currentUser.jurusan || "";

    // Set radio button
    const radioButtons = document.getElementsByName("jenisKelamin");
    radioButtons.forEach((radio) => {
      radio.checked = radio.value === currentUser.jenisKelamin;
    });

    uploadedBase64 = null;
    elements.editForm.style.display = "block";
    elements.editBtn.style.display = "none";
    elements.editForm.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  function hideEditForm() {
    elements.editForm.style.display = "none";
    elements.editBtn.style.display = "inline-block";
  }

  // Initialize
  const currentIdentifier = localStorage.getItem(CURRENT_KEY);
  if (!currentIdentifier) {
    alert("Belum login! Silakan login terlebih dahulu.");
    window.location.href = "login.html";
    return;
  }

  let currentUser = findUser(currentIdentifier);
  if (!currentUser) {
    alert("User tidak ditemukan. Silakan login ulang.");
    localStorage.removeItem(CURRENT_KEY);
    window.location.href = "login.html";
    return;
  }

  render(currentUser);

  // Set max date for birth date (today)
  const today = new Date().toISOString().split("T")[0];
  elements.fTglLahir.max = today;

  // Event Handlers
  let uploadedBase64 = null;

  elements.editBtn.addEventListener("click", showEditForm);
  elements.cancelBtn.addEventListener("click", hideEditForm);

  elements.fFoto.addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar (JPG, PNG, GIF).");
      elements.fFoto.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      alert("Ukuran file maksimal 5MB.");
      elements.fFoto.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = function (evt) {
      uploadedBase64 = evt.target.result;
      elements.avatar.src = uploadedBase64;
    };
    reader.onerror = function () {
      alert("Gagal membaca file. Coba lagi.");
    };
    reader.readAsDataURL(file);
  });

  elements.saveBtn.addEventListener("click", function () {
    const newName = elements.fNama.value.trim();

    if (!newName) {
      alert("Nama wajib diisi.");
      elements.fNama.focus();
      return;
    }

    // Get selected gender
    const selectedGender = document.querySelector(
      'input[name="jenisKelamin"]:checked'
    );

    // Update user data
    currentUser.nama = newName;
    currentUser.tglLahir = elements.fTglLahir.value;
    currentUser.kelas = elements.fKelas.value;
    currentUser.jurusan = elements.fJurusan.value.trim();
    currentUser.jenisKelamin = selectedGender ? selectedGender.value : "";

    if (uploadedBase64) {
      currentUser.fotoBase64 = uploadedBase64;
    }

    if (updateUser(currentUser)) {
      alert("Perubahan berhasil disimpan! ✅");
      render(currentUser);
      hideEditForm();
    } else {
      alert("Gagal menyimpan perubahan. Coba lagi.");
    }
  });

  elements.logoutBtn.addEventListener("click", function () {
    if (confirm("Yakin ingin logout?")) {
      localStorage.removeItem(CURRENT_KEY);
      window.location.href = "login.html";
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && elements.editForm.style.display === "block") {
      hideEditForm();
    }
  });
})();
