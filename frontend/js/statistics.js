// Базовый адрес API (при необходимости замените порт/хост под сервер Саши)
const API_BASE_URL = "http://127.0.0.1:8000";

async function loadStatistics() {
  const totalEl = document.getElementById("stat-total-equipment");
  const availableEl = document.getElementById("stat-available-equipment");
  const issuedEl = document.getElementById("stat-issued-equipment");
  const recipientsEl = document.getElementById("stat-total-recipients");
  const alertEl = document.getElementById("stats-alert");

  try {
    const response = await fetch(`${API_BASE_URL}/statistics`);
    if (!response.ok) {
      throw new Error(`Ошибка сервера: ${response.status}`);
    }

    const data = await response.json();

    totalEl.textContent = data.total_equipment ?? 0;
    availableEl.textContent = data.available_equipment ?? 0;
    issuedEl.textContent = data.issued_equipment ?? 0;
    recipientsEl.textContent = data.total_recipients ?? 0;

    alertEl.classList.add("d-none");
  } catch (error) {
    console.warn("Backend недоступен, отображаются тестовые данные:", error);

    totalEl.textContent = "12";
    availableEl.textContent = "8";
    issuedEl.textContent = "4";
    recipientsEl.textContent = "6";

    alertEl.textContent =
      "Сервер ещё не запущен (GET /statistics). Сейчас отображаются тестовые данные.";
    alertEl.classList.remove("d-none");
  }
}

document.addEventListener("DOMContentLoaded", loadStatistics);
