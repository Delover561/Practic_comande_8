let equipmentMap = new Map();
let recipientsMap = new Map();

async function loadLoansPage() {
  try {
    const [equipmentList, recipientsList, activeLoans] = await Promise.all([
      apiRequest("/equipment"),
      apiRequest("/recipients"),
      apiRequest("/loans/active"),
    ]);

    equipmentMap = new Map(equipmentList.map((e) => [e.id, e]));
    recipientsMap = new Map(recipientsList.map((r) => [r.id, r]));

    const eqSelect = document.getElementById("loan-equipment");
    const params = new URLSearchParams(window.location.search);
    const preselectedEqId = Number(params.get("equipment_id") || 0);

    const availableEq = equipmentList.filter((e) => !e.is_issued);
    eqSelect.innerHTML =
      `<option value="">Выберите оборудование...</option>` +
      availableEq
        .map(
          (e) =>
            `<option value="${e.id}" ${e.id === preselectedEqId ? "selected" : ""}>${escapeHtml(
              e.name
            )} (${escapeHtml(e.inventory_number)})</option>`
        )
        .join("");

    const recSelect = document.getElementById("loan-recipient");
    recSelect.innerHTML =
      `<option value="">Выберите получателя...</option>` +
      recipientsList
        .map(
          (r) =>
            `<option value="${r.id}">${escapeHtml(r.full_name)}${
              r.group_name ? ` (${escapeHtml(r.group_name)})` : ""
            }</option>`
        )
        .join("");

    const tbody = document.getElementById("active-loans-tbody");
    if (activeLoans.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-muted">Активных выдач нет</td></tr>`;
    } else {
      tbody.innerHTML = activeLoans
        .map((loan) => {
          const eq = equipmentMap.get(loan.equipment_id);
          const rec = recipientsMap.get(loan.recipient_id);
          const eqLabel = eq ? `${escapeHtml(eq.name)} (${escapeHtml(eq.inventory_number)})` : `#${loan.equipment_id}`;
          const recLabel = rec ? escapeHtml(rec.full_name) : `#${loan.recipient_id}`;

          return `
            <tr data-loan-id="${loan.id}">
              <td>${eqLabel}</td>
              <td>${recLabel}</td>
              <td>${formatDate(loan.issued_at)}</td>
              <td>${escapeHtml(loan.comment || "—")}</td>
              <td class="text-end">
                <button class="btn btn-sm btn-success btn-return-loan" data-loan-id="${loan.id}" type="button">Вернуть</button>
              </td>
            </tr>
          `;
        })
        .join("");
    }

    hideAlert("loan-alert");
  } catch (error) {
    document.getElementById("active-loans-tbody").innerHTML =
      `<tr><td colspan="5" class="text-muted">Данные не загружены</td></tr>`;
    showAlert("loan-alert", error.message, "danger");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadLoansPage();

  document.getElementById("loan-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      equipment_id: Number(document.getElementById("loan-equipment").value),
      recipient_id: Number(document.getElementById("loan-recipient").value),
      comment: document.getElementById("loan-comment").value.trim() || null,
    };

    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      document.getElementById("loan-form").reset();
      showAlert("loan-alert", "Оборудование выдано", "success");
      await loadLoansPage();
    } catch (error) {
      showAlert("loan-alert", error.message, "danger");
    }
  });

  document.getElementById("active-loans-tbody").addEventListener("click", async (e) => {
    const btn = e.target.closest(".btn-return-loan");
    if (!btn) return;
    const loanId = Number(btn.dataset.loanId);

    try {
      await apiRequest(`/loans/${loanId}/return`, {
        method: "PATCH",
        body: JSON.stringify({ comment: null }),
      });
      showAlert("loan-alert", "Возврат оформлен", "success");
      await loadLoansPage();
    } catch (error) {
      showAlert("loan-alert", error.message, "danger");
    }
  });
});
