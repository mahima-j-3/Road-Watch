const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://acceptable-cooperation-production-988aef96.up.railway.app";

function getToken() {
  return localStorage.getItem("roadwatch_token");
}

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Something went wrong");
  }

  return data;
}

// REGISTER
export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });

  return handleResponse(response);
}

// LOGIN
export async function loginUser(email, password) {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  const response = await fetch(`${API_BASE_URL}/users/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData,
  });

  const data = await handleResponse(response);

  localStorage.setItem("roadwatch_token", data.access_token);

  return data;
}

// CURRENT USER
export async function getCurrentUser() {
  const response = await fetch(`${API_BASE_URL}/users/me`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return handleResponse(response);
}

// SUBMIT POTHOLE REPORT
// Token is optional for public report submission
export async function submitReport(reportData) {
  const formData = new FormData();

  formData.append("description", reportData.description);
  formData.append("latitude", reportData.latitude);
  formData.append("longitude", reportData.longitude);
  formData.append("image", reportData.image);

  const token = getToken();
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/reports/`, {
    method: "POST",
    headers,
    body: formData,
  });

  return handleResponse(response);
}

// GET CITIZEN REPORTS
export async function getMyReports() {
  const response = await fetch(`${API_BASE_URL}/reports/my`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return handleResponse(response);
}

// GET ALL REPORTS (ADMIN)
export async function getAdminReports() {
  const response = await fetch(`${API_BASE_URL}/admin/reports`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  return handleResponse(response);
}

// UPDATE REPORT STATUS (ADMIN)
export async function updateReportStatus(reportId, status) {
  const response = await fetch(
    `${API_BASE_URL}/admin/reports/${reportId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ status }),
    }
  );

  return handleResponse(response);
}

export default API_BASE_URL;
