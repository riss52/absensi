// Typing effect
var typed = new Typed(".typing", {
  strings: [
    "Mas Haris",
    "Kakak Haris",
    "Kakak Evan",
    "Mas Evan",
    "Kakak Imam",
    "Mas Imam",
  ],
  typeSpeed: 50,
  backSpeed: 20,
  loop: true,
});

// Toggle password
window.tukarSandi = function (id, icon) {
  const input = document.getElementById(id);
  const isPassword = input.type === "password";
  input.type = isPassword ? "text" : "password";
  icon.setAttribute("data-lucide", isPassword ? "eye-off" : "eye");
  lucide.createIcons();
};

// Form login
document.getElementById("form-login").addEventListener("submit", function (e) {
  e.preventDefault();

  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-password").value.trim();

  if (!email || !pass) {
    alert("❌ Semua data harus diisi!");
    return;
  }

  // Ambil users dari LocalStorage
  let users = JSON.parse(localStorage.getItem("users") || "[]");
  const user = users.find(
    (u) => u.identifier.toLowerCase() === email.toLowerCase()
  );

  if (user && user.password === pass) {
    localStorage.setItem("currentUser", email); // set user sekarang
    alert("✅ Login berhasil! Selamat datang, " + user.nama);
    window.location.href = "dashbord.html";
  } else {
    alert("❌ Email atau password salah, atau akun belum terdaftar.");
  }
});
