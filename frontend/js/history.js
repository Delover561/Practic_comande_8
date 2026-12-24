async function loadHistory() {
  try {
    const [equipmentList, recipientsList, loans] = await Promise.all([
      apiRequest("/equipment"),
      apiRequest("/recipients"),
      apiRequest("/loans"),
    ]);

    const equipmentMap = new Map(equipmentList.map((e) => [e.id, e]));
    const recipientsMap = new Map(recipientsList.map((r) => [r.id, r]));

    const tbody = document.getElementById("history-tbody");
    if (loans.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-muted">История операций пуста</td></tr>`;
    } else {
      tbody.innerHTML = loans
        .map((loan) => {
          const eq = equipmentMap.get(loan.equipment_id);
          const rec = recipientsMap.get(loan.recipient_id);
          const isReturned = Boolean(loan.returned_at);
          const statusBadge = isReturned
            ? `<span class="badge badge-returned">Возвращено</span>`
            : `<span class="badge badge-issued">Выдано</span>`;

          return `
            <tr>
              <td>${eq ? escapeHtml(eq.name) : `#${loan.equipment_id}`}</td>
              <td>${rec ? escapeHtml(rec.full_name) : `#${loan.recipient_id}`}</td>
              <td>${formatDate(loan.issued_at)}</td>
              <td>${formatDate(loan.returned_at)}</td>
              <td>${statusBadge}</td>
            </tr>
          `;
        })
        .join("");
    }

    hideAlert("history-alert");
  } catch (error) {
    document.getElementById("history-tbody").innerHTML =
      `<tr><td colspan="5" class="text-muted">Данные не загружены</td></tr>`;
    showAlert("history-alert", error.message, "danger");
  }
}

document.addEventListener("DOMContentLoaded", loadHistory);
