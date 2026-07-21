const API = window.SITE_CONFIG.apiBase;

document.addEventListener("DOMContentLoaded", async () => {
  const loggedIn = await checkSession();
  if (loggedIn) showPanel();
  else showLogin();

  document.getElementById("login-btn").addEventListener("click", handleLogin);
  document.getElementById("login-password").addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleLogin();
  });
  document.getElementById("logout-btn").addEventListener("click", handleLogout);
  document.getElementById("product-form").addEventListener("submit", handleSubmit);
  document.getElementById("cancel-edit").addEventListener("click", resetForm);
});

async function checkSession() {
  try {
    const res = await fetch(`${API}/session`, { credentials: "include" });
    const data = await res.json();
    return data.isAdmin;
  } catch {
    return false;
  }
}

function showLogin() {
  document.getElementById("login-box").classList.remove("hidden");
  document.getElementById("admin-panel").classList.add("hidden");
}

function showPanel() {
  document.getElementById("login-box").classList.add("hidden");
  document.getElementById("admin-panel").classList.remove("hidden");
  loadProducts();
}

async function handleLogin() {
  const password = document.getElementById("login-password").value;
  const errEl = document.getElementById("login-error");
  errEl.classList.add("hidden");

  try {
    const res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password }),
    });
    if (!res.ok) throw new Error();
    showPanel();
  } catch {
    errEl.classList.remove("hidden");
  }
}

async function handleLogout() {
  await fetch(`${API}/logout`, { method: "POST", credentials: "include" });
  showLogin();
}

async function loadProducts() {
  const list = document.getElementById("admin-list");
  list.innerHTML = `<p class="empty">Carregando…</p>`;
  const res = await fetch(`${API}/products`);
  const products = await res.json();

  if (!products.length) {
    list.innerHTML = `<p class="empty">Nenhum produto cadastrado ainda.</p>`;
    return;
  }

  list.innerHTML = products.map(itemRow).join("");

  list.querySelectorAll("[data-edit]").forEach((btn) =>
    btn.addEventListener("click", () => startEdit(products.find((p) => p.id === btn.dataset.edit)))
  );
  list.querySelectorAll("[data-del]").forEach((btn) =>
    btn.addEventListener("click", () => handleDelete(btn.dataset.del))
  );
}

function itemRow(p) {
  const thumb = p.image ? `<img src="${p.image}" alt="">` : "sem foto";
  return `
    <div class="admin-item">
      <div class="thumb">${thumb}</div>
      <div class="info">
        <strong>${escapeHtml(p.name)}</strong>
        <span>R$ ${Number(p.price).toFixed(2).replace(".", ",")} · ${(p.sizes || []).join(", ")}</span>
      </div>
      <div class="actions">
        <button class="btn outline small" data-edit="${p.id}">Editar</button>
        <button class="btn small" style="background:var(--accent); border-color:var(--accent); color:var(--accent-ink)" data-del="${p.id}">Excluir</button>
      </div>
    </div>`;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function startEdit(product) {
  document.getElementById("form-title").textContent = "Editar produto";
  document.getElementById("product-id").value = product.id;
  document.getElementById("f-name").value = product.name;
  document.getElementById("f-desc").value = product.description || "";
  document.getElementById("f-price").value = product.price;
  document.getElementById("f-sizes").value = (product.sizes || []).join(", ");
  document.getElementById("cancel-edit").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  document.getElementById("product-form").reset();
  document.getElementById("product-id").value = "";
  document.getElementById("form-title").textContent = "Novo produto";
  document.getElementById("cancel-edit").classList.add("hidden");
}

async function handleSubmit(e) {
  e.preventDefault();
  const errEl = document.getElementById("form-error");
  errEl.classList.add("hidden");

  const id = document.getElementById("product-id").value;
  const fd = new FormData();
  fd.append("name", document.getElementById("f-name").value);
  fd.append("description", document.getElementById("f-desc").value);
  fd.append("price", document.getElementById("f-price").value);
  fd.append("sizes", document.getElementById("f-sizes").value);
  const fileInput = document.getElementById("f-image");
  if (fileInput.files[0]) fd.append("image", fileInput.files[0]);

  try {
    const res = await fetch(`${API}/products${id ? "/" + id : ""}`, {
      method: id ? "PUT" : "POST",
      credentials: "include",
      body: fd,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Erro ao salvar produto.");
    }
    resetForm();
    loadProducts();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.remove("hidden");
  }
}

async function handleDelete(id) {
  if (!confirm("Excluir este produto?")) return;
  await fetch(`${API}/products/${id}`, { method: "DELETE", credentials: "include" });
  loadProducts();
}
