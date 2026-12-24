let equipmentCache = [];

function getEquipmentModal() {
  return document.getElementById("equipmentModal");
}

function openEquipmentModal(item = null) {
  const modal = getEquipmentModal();
  document.getElementById("equipmentModalLabel").textContent = item
    ? "Редактировать оборудование"
    : "Добавить оборудование";
  document.getElementById("equipment-id").value = item ? item.id : "";
  document.getElementById("equipment-name").value = item ? item.name : "";
  document.getElementById("equipment-inventory-number").value = item ? item.inventory_number : "";
  document.getElementById("equipment-category").value = item ? item.category : "";
  document.getElementById("equipment-description").value = item?.description || "";
  modal.classList.remove("d-none");
}

function closeEquipmentModal() {
  getEquipmentModal().classList.add("d-none");
}

function renderEquipmentTable() {
  const tbody = document.getElementById("equipment-tbody");
  const query = document.getElementById("equipment-search").value.trim().toLowerCase();
  const statusFilter = document.getElementById("equipment-status-filter").value;

  const filtered = equipmentCache.filter((item) => {
    const matchesName = !query || [item.name, item.inventory_number].some(value => String(value ?? "").toLowerCase().includes(query));
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "issued" && item.is_issued) ||
      (statusFilter === "available" && !item.is_issued);
    const category = document.getElementById("equipment-category-filter").value;
    const matchesCategory = category === "all" || item.category === category;
    return matchesName && matchesStatus && matchesCategory;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-muted">Нет записей</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((item) => {
      const badge = item.is_issued
        ? `<span class="badge badge-issued">Выдано</span>`
        : `<span class="badge badge-available">Свободно</span>`;
      const issueBtn = item.is_issued
        ? `<button class="btn btn-sm btn-outline-secondary" disabled>Выдать</button>`
        : `<a class="btn btn-sm btn-outline-success btn-issue-equipment" href="loans.html?equipment_id=${item.id}">Выдать</a>`;

      return `
        <tr data-id="${item.id}">
          <td>${item.id}</td>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.inventory_number)}</td>
          <td>${escapeHtml(item.category)}</td>
          <td>${badge}</td>
          <td class="text-end text-nowrap">
            ${issueBtn}
            <button class="btn btn-sm btn-outline-primary btn-edit-equipment" data-id="${item.id}" type="button">Редактировать</button>
            <button class="btn btn-sm btn-outline-danger btn-delete-equipment" data-id="${item.id}" type="button">Удалить</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

async function loadEquipment() {
  try {
    equipmentCache = await apiRequest("/equipment");
    const select = document.getElementById("equipment-category-filter");
    const previous = select.value;
    const categories = [...new Set(equipmentCache.map(item => item.category).filter(Boolean))].sort();
    select.replaceChildren(new Option("Все категории", "all"));
    categories.forEach(category => select.add(new Option(category, category)));
    select.value = categories.includes(previous) ? previous : "all";
    hideAlert("equipment-alert");
    renderEquipmentTable();
  } catch (error) {
    document.getElementById("equipment-tbody").innerHTML =
      `<tr><td colspan="6" class="text-muted">Данные не загружены</td></tr>`;
    showAlert("equipment-alert", error.message, "danger");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadEquipment();

  document.getElementById("btn-add-equipment").addEventListener("click", () => openEquipmentModal(null));
  document.getElementById("btn-close-equipment-modal").addEventListener("click", closeEquipmentModal);
  document.getElementById("btn-cancel-equipment-modal").addEventListener("click", closeEquipmentModal);
  getEquipmentModal().addEventListener("click", (e) => {
    if (e.target === getEquipmentModal()) closeEquipmentModal();
  });

  document.getElementById("equipment-search").addEventListener("input", renderEquipmentTable);
  document.getElementById("equipment-status-filter").addEventListener("change", renderEquipmentTable);
    document.getElementById("equipment-category-filter").addEventListener("change", renderEquipmentTable);

  document.getElementById("equipment-tbody").addEventListener("click", async (e) => {
    const editBtn = e.target.closest(".btn-edit-equipment");
    if (editBtn) {
      const id = Number(editBtn.dataset.id);
      const item = equipmentCache.find((x) => x.id === id);
      if (item) openEquipmentModal(item);
      return;
    }

    const delBtn = e.target.closest(".btn-delete-equipment");
    if (delBtn) {
      const id = Number(delBtn.dataset.id);
      try {
        await apiRequest(`/equipment/${id}`, { method: "DELETE" });
        showAlert("equipment-alert", "Оборудование удалено", "success");
        await loadEquipment();
      } catch (error) {
        showAlert("equipment-alert", error.message, "danger");
      }
    }
  });

  document.getElementById("equipment-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("equipment-id").value;
    const payload = {
      name: document.getElementById("equipment-name").value.trim(),
      inventory_number: document.getElementById("equipment-inventory-number").value.trim(),
      category: document.getElementById("equipment-category").value.trim(),
      description: document.getElementById("equipment-description").value.trim() || null,
    };

    try {
      if (id) {
        await apiRequest(`/equipment/${id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showAlert("equipment-alert", "Оборудование обновлено", "success");
      } else {
        await apiRequest("/equipment", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showAlert("equipment-alert", "Оборудование добавлено", "success");
      }
      closeEquipmentModal();
      await loadEquipment();
    } catch (error) {
      showAlert("equipment-alert", error.message, "danger");
    }
  });
});
