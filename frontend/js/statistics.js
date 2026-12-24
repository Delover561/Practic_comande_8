async function loadStatistics() {
  const totalEl = document.getElementById("stat-total-equipment");
  const availableEl = document.getElementById("stat-available-equipment");
  const issuedEl = document.getElementById("stat-issued-equipment");
  const recipientsEl = document.getElementById("stat-total-recipients");
  const totalLoansEl = document.getElementById("stat-total-loans");
  const overdueEl = document.getElementById("stat-overdue-loans");

  try {
    const data = await apiRequest("/statistics");
    totalEl.textContent = data.total_equipment ?? 0;
    availableEl.textContent = data.available_equipment ?? 0;
    issuedEl.textContent = data.issued_equipment ?? 0;
    recipientsEl.textContent = data.total_recipients ?? 0;
    if (totalLoansEl) totalLoansEl.textContent = data.total_loans ?? 0;
    if (overdueEl) overdueEl.textContent = data.overdue_active_loans ?? 0;
    hideAlert("stats-alert");
  } catch (error) {
    totalEl.textContent = "—";
    availableEl.textContent = "—";
    issuedEl.textContent = "—";
    recipientsEl.textContent = "—";
    if (totalLoansEl) totalLoansEl.textContent = "—";
    if (overdueEl) overdueEl.textContent = "—";
    showAlert(
      "stats-alert",
      `Не удалось загрузить статистику с сервера (GET /statistics): ${error.message}`,
      "warning"
    );
  }
}

document.addEventListener("DOMContentLoaded", loadStatistics);
