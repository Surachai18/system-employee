document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (username === "admin" && password === "1231234") {
        // จำสถานะล็อกอินไว้
        localStorage.setItem("isLoggedIn", "true");
        window.location.href = "index.html";
    } else {
        document.getElementById('error-message').textContent = "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
    }
});

document.getElementById('forgot-link').addEventListener('click', function(e) {
    e.preventDefault();
    alert("กรุณาติดต่อผู้ดูแลระบบเพื่อขอรหัสผ่านใหม่");
});