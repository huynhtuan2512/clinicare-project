function saveLoginData(data) {
  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("user", JSON.stringify(data.user));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem("user") || "null");
}

function getToken() {
  return localStorage.getItem("accessToken");
}

function clearAuth() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
}

function requireLogin() {
  if (!getToken()) {
    window.location.href = "../dangnhap.html";
  }
}

function requireAdmin() {
  const user = getCurrentUser();
  if (!getToken() || !user || user.role !== "admin") {
    alert("Bạn không có quyền truy cập");
    window.location.href = "../dangnhap.html";
  }
}

function requirePatient() {
  const user = getCurrentUser();
  if (!getToken() || !user || user.role !== "patient") {
    alert("Bạn không có quyền truy cập");
    window.location.href = "../dangnhap.html";
  }
}

async function logout() {
  try {
    await apiRequest("/auth/logout", { method: "POST" });
  } catch (e) {
    console.warn(e.message);
  } finally {
    clearAuth();
    window.location.href = "../dangnhap.html";
  }
}