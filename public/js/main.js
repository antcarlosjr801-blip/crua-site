// ============================================================
// Comportamento comum a todas as páginas do site
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
  setupNav();
  setupBuyModal();
  if (document.getElementById("catalog-grid")) {
    loadCatalog({ full: true });
  }
  if (document.getElementById("catalog-preview")) {
    loadCatalog({ full: false, limit: 4 });
  }
});

// ---------- Menu mobile ----------
function setupNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

// ---------- Carregar produtos da API ----------
async function loadCatalog({ full, limit }) {
  const targetId = full ? "catalog-grid" : "catalog-preview";
  const el = document.getElementById(targetId);
  if (!el) return;

  el.innerHTML = `<p class="empty">Carregando peças…</p>`;

  try {
    const res = await fetch(`${window.SITE_CONFIG.apiBase}/products`);
    if (!res.ok) throw new Error("Falha ao buscar produtos");
    let products = await res.json();

    if (!full && limit) products = products.slice(0, limit);

    if (!products.length) {
      el.innerHTML = `<p class="empty">Nenhuma peça cadastrada ainda. Volte em breve.</p>`;
      return;
    }

    el.innerHTML = products.map(renderCard).join("");

    const countEl = document.getElementById("catalog-count");
    if (countEl && full) {
      countEl.textContent = `${products.length} peça${products.length !== 1 ? "s" : ""}`;
    }

    el.querySelectorAll("[data-buy]").forEach((btn) => {
      btn.addEventListener("click", () => openBuyModal(btn.dataset));
    });
  } catch (err) {
    el.innerHTML = `<p class="empty">Não foi possível carregar o catálogo agora. Tente recarregar a página.</p>`;
    console.error(err);
  }
}

function renderCard(p) {
  const sizes = (p.sizes || []).join(" · ");
  const img = p.image
    ? `<img src="${p.image}" alt="${escapeHtml(p.name)}">`
    : `<span>foto em breve</span>`;
  return `
    <article class="tag-card">
      <span class="hole" aria-hidden="true"></span>
      <div class="photo">${img}</div>
      <h3>${escapeHtml(p.name)}</h3>
      <p class="desc">${escapeHtml(p.description || "")}</p>
      <div class="meta">
        <span class="price">R$ ${Number(p.price).toFixed(2).replace(".", ",")}</span>
        <span class="sizes">${escapeHtml(sizes)}</span>
      </div>
      <button class="btn accent small" data-buy
        data-name="${escapeHtml(p.name)}"
        data-sizes="${escapeHtml(sizes)}">
        Comprar
      </button>
    </article>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------- Modal de compra (WhatsApp + Instagram) ----------
function setupBuyModal() {
  const backdrop = document.getElementById("buy-modal");
  if (!backdrop) return;

  backdrop.querySelector(".modal-close").addEventListener("click", closeBuyModal);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeBuyModal();
  });

  document.getElementById("buy-form").addEventListener("submit", (e) => {
    e.preventDefault();
  });

  document.getElementById("send-whatsapp").addEventListener("click", () => sendBuy("whatsapp"));
  document.getElementById("send-instagram").addEventListener("click", () => sendBuy("instagram"));
}

let currentBuy = {};

function openBuyModal({ name, sizes }) {
  currentBuy = { name };
  document.getElementById("buy-product-name").textContent = name;

  const sizeSelect = document.getElementById("buy-size");
  sizeSelect.innerHTML = (sizes || "")
    .split(" · ")
    .filter(Boolean)
    .map((s) => `<option value="${s}">${s}</option>`)
    .join("");

  document.getElementById("buy-modal").classList.add("open");
}

function closeBuyModal() {
  document.getElementById("buy-modal").classList.remove("open");
}

function buildMessage() {
  const size = document.getElementById("buy-size").value;
  const note = document.getElementById("buy-note").value.trim();
  let msg = `Olá! Tenho interesse na peça "${currentBuy.name}", tamanho ${size}.`;
  if (note) msg += ` Observação: ${note}.`;
  return msg;
}

function sendBuy(channel) {
  const msg = encodeURIComponent(buildMessage());
  const cfg = window.SITE_CONFIG;
  let url;
  if (channel === "whatsapp") {
    url = `https://wa.me/${cfg.whatsappNumber}?text=${msg}`;
  } else {
    // Instagram Direct não aceita mensagem pré-preenchida via URL pública,
    // então abrimos o perfil e copiamos a mensagem para a área de transferência.
    navigator.clipboard?.writeText(decodeURIComponent(msg)).catch(() => {});
    url = `https://instagram.com/${cfg.instagramUser}`;
  }
  window.open(url, "_blank", "noopener");
}
