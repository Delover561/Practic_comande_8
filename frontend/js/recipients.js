let recipientsCache = [];

function resetRecipientForm() {
  document.getElementById("recipient-id").value = "";
  document.getElementById("recipient-form-title").textContent = "Добавить получателя";
  document.getElementById("recipient-form").reset();
  document.getElementById("btn-cancel-recipient").classList.add("d-none");
}

function renderRecipientsTable() {
  const tbody = document.getElementById("recipients-tbody");
  const query = document.getElementById("recipient-search").value.trim().toLowerCase();
    const filtered = recipientsCache.filter(r =>
      [r.full_name, r.group_name, r.phone].some(value =>
        String(value ?? "").toLowerCase().includes(query)
      )
    );
    if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-muted">Нет записей</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (r) => `
      <tr data-id="${r.id}">
        <td>${r.id}</td>
        <td>${escapeHtml(r.full_name)}</td>
        <td>${escapeHtml(r.group_name || "—")}</td>
        <td>${escapeHtml(r.phone || "—")}</td>
        <td class="text-end text-nowrap">
          <button class="btn btn-sm btn-outline-primary btn-edit-recipient" data-id="${r.id}" type="button">Редактировать</button>
          <button class="btn btn-sm btn-outline-danger btn-delete-recipient" data-id="${r.id}" type="button">Удалить</button>
        </td>
      </tr>
    `
    )
    .join("");
}

async function loadRecipients() {
  try {
    recipientsCache = await apiRequest("/recipients");
    hideAlert("recipient-alert");
    renderRecipientsTable();
  } catch (error) {
    document.getElementById("recipients-tbody").innerHTML =
      `<tr><td colspan="5" class="text-muted">Данные не загружены</td></tr>`;
    showAlert("recipient-alert", error.message, "danger");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadRecipients();

  document.getElementById("btn-cancel-recipient").addEventListener("click", resetRecipientForm);
    document.getElementById("recipient-search").addEventListener("input", renderRecipientsTable);

  document.getElementById("recipients-tbody").addEventListener("click", async (e) => {
    const editBtn = e.target.closest(".btn-edit-recipient");
    if (editBtn) {
      const id = Number(editBtn.dataset.id);
      const r = recipientsCache.find((x) => x.id === id);
      if (!r) return;
      document.getElementById("recipient-id").value = r.id;
      document.getElementById("recipient-full-name").value = r.full_name;
      document.getElementById("recipient-group").value = r.group_name || "";
      document.getElementById("recipient-phone").value = r.phone || "";
      document.getElementById("recipient-form-title").textContent = "Редактировать получателя";
      document.getElementById("btn-cancel-recipient").classList.remove("d-none");
      return;
    }

    const delBtn = e.target.closest(".btn-delete-recipient");
    if (delBtn) {
      const id = Number(delBtn.dataset.id);
      try {
        await apiRequest(`/recipients/${id}`, { method: "DELETE" });
        showAlert("recipient-alert", "Получатель удалён", "success");
        await loadRecipients();
      } catch (error) {
        showAlert("recipient-alert", error.message, "danger");
      }
    }
  });

  document.getElementById("recipient-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("recipient-id").value;
    const payload = {
      full_name: document.getElementById("recipient-full-name").value.trim(),
      group_name: document.getElementById("recipient-group").value.trim() || null,
      phone: document.getElementById("recipient-phone").value.trim() || null,
    };

    try {
      if (id) {
        await apiRequest(`/recipients/${id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showAlert("recipient-alert", "Получатель обновлён", "success");
      } else {
        await apiRequest("/recipients", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showAlert("recipient-alert", "Получатель добавлен", "success");
      }
      resetRecipientForm();
      await loadRecipients();
    } catch (error) {
      showAlert("recipient-alert", error.message, "danger");
    }
  });
});
