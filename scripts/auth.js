const message = document.getElementById("message");

function showMessage(text, isSuccess) {
  message.textContent = text;
  message.className = isSuccess ? "message success" : "message";
}

function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

/* ===== ĐĂNG KÝ ===== */
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  // Bật / tắt con mắt
  const passwordInput = document.getElementById("password");
  const toggleEye = document.getElementById("toggleEye");

  toggleEye.addEventListener("click", function () {
    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      toggleEye.textContent = "🙈";
    } else {
      passwordInput.type = "password";
      toggleEye.textContent = "👁";
    }
  });

  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = passwordInput.value;

    if (username === "" || email === "" || password === "") {
      showMessage("Vui lòng nhập đầy đủ thông tin!", false);
      return;
    }

    if (password.length < 6) {
      showMessage("Mật khẩu phải có ít nhất 6 ký tự!", false);
      return;
    }

    const users = getUsers();

    if (users.some(function (u) { return u.email === email; })) {
      showMessage("Email này đã được đăng ký!", false);
      return;
    }

    users.push({ username: username, email: email, password: password });
    localStorage.setItem("users", JSON.stringify(users));

    showMessage("Đăng ký thành công! Đang chuyển sang đăng nhập...", true);
    setTimeout(function () {
      window.location.href = "login.html";
    }, 1200);
  });
}

/* ===== ĐĂNG NHẬP ===== */
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (email === "" || password === "") {
      showMessage("Vui lòng nhập email và mật khẩu!", false);
      return;
    }

    const user = getUsers().find(function (u) {
      return u.email === email && u.password === password;
    });

    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user));
      showMessage("Đăng nhập thành công! Đang chuyển trang...", true);
      setTimeout(function () {
        window.location.href = "index.html";
      }, 1000);
    } else {
      showMessage("Email hoặc mật khẩu không đúng!", false);
    }
  });
}