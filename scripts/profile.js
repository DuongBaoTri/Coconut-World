const DEFAULT_AVATAR = "../assets/logo2.png";

const profileModal = document.getElementById("profile-modal");
const avatarSmall = document.getElementById("avatar");
const avatarBig = document.getElementById("avatar-big");
const usernameDisplay = document.getElementById("username-display");
const profileMessage = document.getElementById("profile-message");

/* ===== DỮ LIỆU ===== */
function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

let currentUser = JSON.parse(localStorage.getItem("currentUser"));

// Chưa đăng nhập thì quay về trang đăng nhập
if (!currentUser) {
    window.location.href = "login.html";
}

function showMessage(text, isOk) {
    profileMessage.textContent = text;
    profileMessage.className = isOk
        ? "profile-message ok"
        : "profile-message error";
}

// Hiển thị ảnh + tên lên giao diện (READ)
function render() {
    if (!currentUser) return;

    const avatar = currentUser.avatar || DEFAULT_AVATAR;

    avatarSmall.src = avatar;
    avatarBig.src = avatar;
    usernameDisplay.textContent = currentUser.username;
}

// Lưu người dùng đã sửa vào Local Storage (UPDATE)
function saveUser(updated) {
    const users = getUsers();
    const index = users.findIndex(function (u) {
        return u.email === currentUser.email;
    });

    if (index !== -1) {
        users[index] = updated;
    }

    try {
        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("currentUser", JSON.stringify(updated));
    } catch (error) {
        showMessage("Không lưu được, bộ nhớ trình duyệt đã đầy!", false);
        return false;
    }

    currentUser = updated;
    render();
    return true;
}

/* ===== MỞ / ĐÓNG CỬA SỔ HỒ SƠ ===== */
document.getElementById("profile-open").addEventListener("click", function () {
    profileMessage.textContent = "";
    document.getElementById("new-username").value = currentUser.username;
    profileModal.style.display = "block";
});

document.getElementById("profile-close").addEventListener("click", function () {
    profileModal.style.display = "none";
});

// Bấm ra ngoài vùng trắng cũng đóng
profileModal.addEventListener("click", function (e) {
    if (e.target === profileModal) {
        profileModal.style.display = "none";
    }
});

/* ===== ĐỔI TÊN ===== */
document.getElementById("save-username").addEventListener("click", function () {
    const newName = document.getElementById("new-username").value.trim();

    if (newName === "") {
        showMessage("Tên người dùng không được để trống!", false);
        return;
    }

    const updated = Object.assign({}, currentUser, { username: newName });

    if (saveUser(updated)) {
        showMessage("Đổi tên thành công!", true);
    }
});

/* ===== ĐỔI MẬT KHẨU ===== */
document.getElementById("save-password").addEventListener("click", function () {
    const oldInput = document.getElementById("old-password");
    const newInput = document.getElementById("new-password");

    if (oldInput.value !== currentUser.password) {
        showMessage("Mật khẩu hiện tại không đúng!", false);
        return;
    }

    if (newInput.value.length < 6) {
        showMessage("Mật khẩu mới phải có ít nhất 6 ký tự!", false);
        return;
    }

    const updated = Object.assign({}, currentUser, { password: newInput.value });

    if (saveUser(updated)) {
        oldInput.value = "";
        newInput.value = "";
        showMessage("Đổi mật khẩu thành công!", true);
    }
});

/* ===== TẢI ẢNH TỪ MÁY LÊN ===== */
// Cắt ảnh vuông + thu nhỏ để không đầy Local Storage
function resizeImage(file, size) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();

        reader.onerror = reject;
        reader.onload = function () {
            const img = new Image();

            img.onerror = reject;
            img.onload = function () {
                const canvas = document.createElement("canvas");
                canvas.width = size;
                canvas.height = size;

                const ctx = canvas.getContext("2d");
                ctx.fillStyle = "#fff";
                ctx.fillRect(0, 0, size, size);

                const side = Math.min(img.width, img.height);
                const sx = (img.width - side) / 2;
                const sy = (img.height - side) / 2;

                ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
                resolve(canvas.toDataURL("image/jpeg", 0.85));
            };

            img.src = reader.result;
        };

        reader.readAsDataURL(file);
    });
}

document.getElementById("avatar-input").addEventListener("change", async function (e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showMessage("Vui lòng chọn file hình ảnh!", false);
        return;
    }

    try {
        const dataUrl = await resizeImage(file, 200);
        const updated = Object.assign({}, currentUser, { avatar: dataUrl });

        if (saveUser(updated)) {
            showMessage("Cập nhật ảnh đại diện thành công!", true);
        }
    } catch (error) {
        showMessage("Không đọc được ảnh này, hãy thử ảnh khác!", false);
        console.error(error);
    }

    // Cho phép chọn lại cùng một file
    e.target.value = "";
});

/* ===== XÓA ẢNH ===== */
document.getElementById("avatar-remove").addEventListener("click", function () {
    const updated = Object.assign({}, currentUser);
    delete updated.avatar;

    if (saveUser(updated)) {
        showMessage("Đã xóa ảnh đại diện!", true);
    }
});

/* ===== ĐĂNG XUẤT ===== */
document.getElementById("logout").addEventListener("click", function () {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
});

/* ===== XÓA TÀI KHOẢN (DELETE) ===== */
document.getElementById("delete-account").addEventListener("click", function () {
    if (!confirm("Bạn chắc chắn muốn xóa tài khoản? Không thể khôi phục!")) {
        return;
    }

    const users = getUsers().filter(function (u) {
        return u.email !== currentUser.email;
    });

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.removeItem("currentUser");
    window.location.href = "register.html";
});

// Hiển thị khi vừa vào trang
render();   