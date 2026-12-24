let historyCache = [];
let equipmentMap = new Map();
let recipientsMap = new Map();

function renderHistory() {
  const tbody = document.getElementById("history-tbody");
  const query = document.getElementById("history-search").value.trim().toLowerCase();
  const status = document.getElementById("history-status-filter").value;

  const filtered = historyCache.filter(loan => {
    const eq = equipmentMap.get(loan.equipment_id);
    const rec = recipientsMap.get(loan.recipient_id);
    const returned = Boolean(loan.returned_at);

    const matchesSearch = [
      eq?.name,
      eq?.inventory_number,
      rec?.full_name
    ].some(value =>
      String(value ?? "").toLowerCase().includes(query)
    );

    const matchesStatus =
      status === "all" ||
      (status === "issued" && !returned) ||
      (status === "returned" && returned);

    return matchesSearch && matchesStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-muted">Нет записей</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(loan => {
    const eq = equipmentMap.get(loan.equipment_id);
    const rec = recipientsMap.get(loan.recipient_id);

    const statusBadge = loan.returned_at
      ? `<span class="badge badge-returned">Возвращено</span>`
      : `<span class="badge badge-issued">Выдано</span>`;

    return `
      <tr>
        <td>${escapeHtml(eq?.name ?? `#${loan.equipment_id}`)}</td>
        <td>${escapeHtml(rec?.full_name ?? `#${loan.recipient_id}`)}</td>
        <td>${escapeHtml(formatDate(loan.issued_at))}</td>
        <td>${escapeHtml(formatDate(loan.returned_at))}</td>
        <td>${statusBadge}</td>
      </tr>
    `;
  }).join("");
}

async function loadHistory() {
  try {
    const [equipmentList, recipientsList, loans] = await Promise.all([
      apiRequest("/equipment"),
      apiRequest("/recipients"),
      apiRequest("/loans")
    ]);

    equipmentMap = new Map(equipmentList.map(e => [e.id, e]));
    recipientsMap = new Map(recipientsList.map(r => [r.id, r]));
    historyCache = loans;

    renderHistory();
    hideAlert("history-alert");
  } catch (error) {
    document.getElementById("history-tbody").innerHTML =
      `<tr><td colspan="5" class="text-muted">Данные не загружены</td></tr>`;

    showAlert("history-alert", error.message, "danger");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("history-search").addEventListener("input", renderHistory);
  document.getElementById("history-status-filter").addEventListener("change", renderHistory);
  loadHistory();
});
