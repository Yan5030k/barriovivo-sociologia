/* ==========================================================================
   BarrioVivo — Interactividad, Mapa Clickeable, Plantillas 1-Clic y 4 Roles
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "barriovivo_state_v2";
  const STEPS = ["Reportado", "Verificado", "En proceso", "Resuelto"];

  let state = loadState();
  let activeCategory = "all";
  let selectedReportId = null;
  let hoveredReportId = null;
  let selectedTemplateId = "tpl-luz";
  let isPickingMapPoint = false;
  let customMapCoords = null;

  /* ------------------------------------------------------------------------
     Estado y utilidades
     ------------------------------------------------------------------------ */

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.reports) && Array.isArray(parsed.jornadas)) {
          return parsed;
        }
      }
    } catch (_) {
      // Continuar con semilla
    }
    const seed = JSON.parse(JSON.stringify(window.BARRIOVIVO_SEED));
    seed.currentRole = "usuario";
    seed.nextCode = 105;
    return seed;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignorar cuota
    }
  }

  function esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function statusPinClass(status) {
    if (status === "Resuelto") return "st-resuelto";
    if (status === "En proceso") return "st-proceso";
    if (status === "Verificado") return "st-verificado";
    return "st-reportado";
  }

  function statusPillClass(status) {
    return "st-pill-" + status.replace(/\s+/g, "-");
  }

  function catIcon(cat) {
    if (cat === "Luminaria") return "💡";
    if (cat === "Calle") return "🚧";
    if (cat === "Limpieza") return "🗑️";
    return "🌳";
  }

  function nowTime() {
    const d = new Date();
    return `Hoy · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function logActivity(text) {
    state.activity.unshift({ time: nowTime(), text });
    if (state.activity.length > 12) state.activity.pop();
  }

  function toast(msg) {
    const stack = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function setPickingMode(enabled) {
    isPickingMapPoint = enabled;
    const canvas = document.getElementById("map-canvas");
    const btn = document.getElementById("btn-pick-on-map");
    const hint = document.getElementById("map-hint-text");
    canvas.classList.toggle("picking-mode", enabled);
    btn.textContent = enabled ? "✕ Cancelar selección" : "📍 Marcar punto";
    hint.textContent = enabled
      ? "Haz clic en cualquier lugar del mapa para ubicar tu nuevo reporte"
      : "Haz clic en un pin para ver el detalle o marca un punto nuevo";
  }

  /* ------------------------------------------------------------------------
     Navegación y Roles
     ------------------------------------------------------------------------ */

  function switchView(viewId) {
    setPickingMode(false);
    document.querySelectorAll(".view").forEach((s) => {
      s.classList.toggle("active", s.id === `view-${viewId}`);
    });
    document.querySelectorAll(".nav-pill").forEach((b) => {
      const current = b.dataset.view === viewId;
      b.classList.toggle("active", current);
      if (current) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setRole(roleId) {
    if (!state.roles[roleId]) return;
    state.currentRole = roleId;
    saveState();
    renderAll();
    const r = state.roles[roleId];
    toast(`Rol activo: ${r.name} (${r.subtitle})`);
  }

  /* ------------------------------------------------------------------------
     Renderizado integral
     ------------------------------------------------------------------------ */

  function renderAll() {
    renderRoleHeader();
    renderHeroMetrics();
    renderMapAndFeed();
    renderJornadas();
    renderNormsAndRoles();
  }

  function renderRoleHeader() {
    const role = state.roles[state.currentRole];
    document.getElementById("role-select").value = state.currentRole;
    document.getElementById("role-indicator").style.background = role.color;

    document.getElementById("role-strip").innerHTML = `
      <span class="role-tag ${esc(role.id)}">${esc(role.name)}</span>
      <strong>${esc(role.person)}</strong> (${esc(role.subtitle)}) — ${esc(role.shortAction)}
    `;
  }

  function renderHeroMetrics() {
    const total = state.reports.length;
    const resolved = state.reports.filter((r) => r.status === "Resuelto").length;
    const active = total - resolved;
    const supports = state.reports.reduce((acc, r) => acc + r.votes, 0);

    document.getElementById("hero-metrics").innerHTML = `
      <div class="metric-pill">
        <strong>${active}</strong>
        <span>Activos en mapa</span>
      </div>
      <div class="metric-pill">
        <strong>${resolved}</strong>
        <span>Resueltos</span>
      </div>
      <div class="metric-pill">
        <strong>${supports}</strong>
        <span>Apoyos vecinales</span>
      </div>
    `;
  }

  function getFilteredReports() {
    const statusFilter = document.getElementById("status-filter").value;
    const q = document.getElementById("search-input").value.trim().toLowerCase();
    return state.reports.filter((r) => {
      const okCat = activeCategory === "all" || r.category === activeCategory;
      const okSt = statusFilter === "all" || r.status === statusFilter;
      const okQ = !q || r.title.toLowerCase().includes(q) || r.sector.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
      return okCat && okSt && okQ;
    });
  }

  function syncPinHighlight() {
    document.querySelectorAll(".map-pin").forEach((pin) => {
      const id = pin.dataset.openDetail;
      pin.classList.toggle("selected", id === selectedReportId || id === hoveredReportId);
    });
  }

  function renderMapAndFeed() {
    const list = getFilteredReports();
    document.getElementById("feed-count-label").textContent = `Reportes (${list.length})`;

    const pinsLayer = document.getElementById("map-pins-layer");
    pinsLayer.innerHTML = list
      .map(
        (r) => `
        <button
          type="button"
          class="map-pin ${statusPinClass(r.status)} ${selectedReportId === r.id || hoveredReportId === r.id ? "selected" : ""}"
          style="left:${r.x}%;top:${r.y}%;"
          data-open-detail="${esc(r.id)}"
          aria-label="${esc(r.title)} — ${esc(r.status)}"
        >
          <span>${esc(r.icon)}</span>
          <span class="pin-tooltip">${esc(r.title)} · ${esc(r.status)}</span>
        </button>
      `
      )
      .join("");

    const listEl = document.getElementById("reports-list");
    const emptyEl = document.getElementById("reports-empty");

    if (!list.length) {
      listEl.innerHTML = "";
      emptyEl.classList.remove("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    listEl.innerHTML = list
      .map(
        (r, idx) => `
        <article
          class="report-card ${selectedReportId === r.id ? "highlighted" : ""}"
          style="animation-delay:${idx * 45}ms"
          data-open-detail="${esc(r.id)}"
          data-hover-report="${esc(r.id)}"
        >
          <div class="report-thumb">
            <img src="${esc(r.photo)}" alt="${esc(r.title)}" loading="lazy" />
          </div>
          <div class="report-card-body">
            <div class="report-top-row">
              <span class="status-pill ${statusPillClass(r.status)}">${esc(r.status)}</span>
              <span class="report-time">${esc(r.time)}</span>
            </div>
            <h3>${esc(r.title)}</h3>
            <p class="report-loc">${esc(r.sector)}</p>
            <div class="report-foot">
              <button
                type="button"
                class="upvote-btn ${r.voted ? "voted" : ""}"
                data-upvote="${esc(r.id)}"
                aria-label="Apoyar reporte ${esc(r.id)}"
              >
                ▲ ${r.votes}
              </button>
              <span class="report-meta-mini">💬 ${r.comments.length} · Ver detalle →</span>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderJornadas() {
    const isAdmin = state.currentRole === "administrador";
    document.getElementById("admin-jornada-cta").innerHTML = isAdmin
      ? `<button type="button" class="btn btn-primary" id="btn-open-jornada">+ Convocar jornada</button>`
      : `<button type="button" class="btn btn-secondary btn-sm" data-quick-role="administrador">Cambiar a Admin para crear jornada</button>`;

    document.getElementById("jornadas-grid").innerHTML = state.jornadas
      .map((j) => {
        const pct = Math.min(100, Math.round((j.volunteers / j.goal) * 100));
        return `
          <article class="jornada-card">
            <div class="jornada-img">
              <img src="${esc(j.photo)}" alt="${esc(j.title)}" loading="lazy" />
            </div>
            <div class="jornada-body">
              <span class="kicker" style="margin-bottom:2px;">${esc(j.date)}</span>
              <h3>${esc(j.title)}</h3>
              <p>${esc(j.desc)}</p>
              <div class="progress-line">
                <div class="progress-line-head">
                  <span>${j.volunteers} vecinos confirmados</span>
                  <span>Meta: ${j.goal}</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${pct}%"></div>
                </div>
              </div>
              <div class="jornada-foot">
                <span>📍 ${esc(j.place)}</span>
                <button type="button" class="btn ${j.joined ? "btn-soft" : "btn-primary"} btn-sm" data-toggle-jornada="${esc(j.id)}">
                  ${j.joined ? "✓ Voy a asistir" : "Me sumo"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderNormsAndRoles() {
    document.getElementById("rules-grid").innerHTML = state.rules
      .map(
        (rule) => `
        <article class="rule-card">
          <span class="rule-icon" aria-hidden="true">${rule.icon}</span>
          <h3>${esc(rule.title)}</h3>
          <p>${esc(rule.desc)}</p>
        </article>
      `
      )
      .join("");

    document.getElementById("roles-cards-grid").innerHTML = Object.values(state.roles)
      .map((role) => {
        const isCurrent = role.id === state.currentRole;
        return `
          <button type="button" class="role-card ${isCurrent ? "active" : ""}" data-quick-role="${esc(role.id)}">
            <span class="role-tag ${esc(role.id)}">${esc(role.name)}</span>
            <h4>${esc(role.subtitle)}</h4>
            <p>${esc(role.desc)}</p>
            <span class="role-card-foot">${isCurrent ? "● Rol activo ahora" : "Probar este rol →"}</span>
          </button>
        `;
      })
      .join("");

    document.getElementById("activity-feed").innerHTML = state.activity
      .map(
        (a) => `
        <li>
          <span>${esc(a.text)}</span>
          <span class="activity-time">${esc(a.time)}</span>
        </li>
      `
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     Modal: Plantillas rápidas (1 clic) + preview de foto + coordenadas mapa
     ------------------------------------------------------------------------ */

  function openNewReportModal(pickedCoords) {
    customMapCoords = pickedCoords || null;
    renderTemplates();
    applyTemplate(selectedTemplateId);
    document.getElementById("rep-norms").checked = false;
    document.getElementById("rep-error").textContent = "";
    document.getElementById("tpl-preview-coords").textContent = customMapCoords
      ? `Punto marcado manualmente en el mapa (${customMapCoords.x}%, ${customMapCoords.y}%)`
      : "Se ubicará automáticamente en el sector elegido";
    document.getElementById("report-modal").showModal();
  }

  function renderTemplates() {
    document.getElementById("template-grid").innerHTML = state.templates
      .map(
        (t) => `
        <button type="button" class="tpl-card ${selectedTemplateId === t.id ? "active" : ""}" data-select-tpl="${esc(t.id)}">
          <span class="tpl-emoji" aria-hidden="true">${t.emoji}</span>
          <span>
            <strong>${esc(t.label)}</strong>
            <small>${esc(t.sub)}</small>
          </span>
        </button>
      `
      )
      .join("");
  }

  function applyTemplate(tplId) {
    const tpl = state.templates.find((t) => t.id === tplId) || state.templates[0];
    selectedTemplateId = tpl.id;
    document.getElementById("rep-title").value = tpl.title;
    document.getElementById("rep-category").value = tpl.category;
    document.getElementById("rep-desc").value = tpl.desc;
    document.getElementById("tpl-preview-img").src = tpl.photo;
    document.getElementById("tpl-preview-label").textContent = `Plantilla activa: ${tpl.emoji} ${tpl.label}`;
    renderTemplates();
  }

  /* ------------------------------------------------------------------------
     Modal: Detalle de reporte
     ------------------------------------------------------------------------ */

  function openDetailModal(reportId) {
    const r = state.reports.find((item) => item.id === reportId);
    if (!r) return;
    selectedReportId = r.id;
    renderMapAndFeed();

    document.getElementById("detail-code").textContent = `#${r.id} · ${r.sector}`;
    document.getElementById("detail-modal-title").textContent = r.title;

    const currentStepIdx = STEPS.indexOf(r.status);
    const stepperHtml = STEPS.map((step, i) => {
      const cls = i < currentStepIdx ? "done" : i === currentStepIdx ? "current" : "";
      return `<div class="step-item ${cls}">${i < currentStepIdx ? "✓ " : ""}${step}</div>`;
    }).join("");

    let roleBoxHtml = "";
    if (state.currentRole === "moderador" && r.status === "Reportado") {
      roleBoxHtml = `
        <div class="role-action-box">
          <p><strong>Acción de Moderador:</strong> Confirma que el problema es real para habilitar su atención.</p>
          <button type="button" class="btn btn-primary btn-sm" data-advance-status="${esc(r.id)}" data-next="Verificado">✓ Verificar reporte</button>
        </div>
      `;
    } else if (state.currentRole === "administrador" && (r.status === "Verificado" || r.status === "Reportado")) {
      roleBoxHtml = `
        <div class="role-action-box">
          <p><strong>Acción de Administrador:</strong> Asigna cuadrilla o jornada y actualiza el estado operativo.</p>
          <button type="button" class="btn btn-accent btn-sm" data-advance-status="${esc(r.id)}" data-next="En proceso">Pasar a «En proceso»</button>
        </div>
      `;
    } else if (state.currentRole === "supervisor" && r.status !== "Resuelto") {
      roleBoxHtml = `
        <div class="role-action-box">
          <p><strong>Acción de Supervisor:</strong> Aprueba la evidencia final y cierra el reporte como solucionado.</p>
          <button type="button" class="btn btn-primary btn-sm" data-advance-status="${esc(r.id)}" data-next="Resuelto">✓ Aprobar y cerrar (Resuelto)</button>
        </div>
      `;
    } else if (r.status !== "Resuelto") {
      roleBoxHtml = `
        <div class="role-action-box">
          <p>Cambia el selector superior a <strong>Moderador</strong>, <strong>Admin</strong> o <strong>Supervisor</strong> para gestionar el avance de este caso.</p>
        </div>
      `;
    }

    const canModComments = state.currentRole === "moderador" || state.currentRole === "supervisor";

    document.getElementById("detail-modal-body").innerHTML = `
      <div class="detail-photo">
        <img src="${esc(r.photo)}" alt="${esc(r.title)}" />
      </div>

      <div class="stepper" aria-label="Progreso de solución">${stepperHtml}</div>

      <p style="margin:0 0 12px;font-size:0.9rem;color:#4e535b;">${esc(r.desc)}</p>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
        <span style="font-size:0.8rem;color:#767b82;">Reportado por <strong>${esc(r.author)}</strong> · ${esc(r.time)}</span>
        <button type="button" class="upvote-btn ${r.voted ? "voted" : ""}" data-upvote="${esc(r.id)}">
          ▲ ${r.votes} vecinos apoyan
        </button>
      </div>

      ${roleBoxHtml}

      <h4 style="margin:0 0 8px;font-size:0.88rem;">Seguimiento y comentarios (${r.comments.length})</h4>
      <div class="comments-list">
        ${r.comments
          .map(
            (c) => `
          <div class="comment-item">
            <div class="comment-item-head">
              <strong>${esc(c.author)}</strong>
              <div>
                <span>${esc(c.time)}</span>
                ${
                  canModComments && !c.moderated
                    ? `<button type="button" class="btn-link-subtle" style="font-size:0.72rem;" data-mod-comment="${esc(r.id)}|${esc(c.id)}">Moderar</button>`
                    : ""
                }
              </div>
            </div>
            <div>${esc(c.text)}</div>
          </div>
        `
          )
          .join("")}
      </div>

      <form id="detail-comment-form" class="comment-form">
        <input type="text" id="detail-comment-input" placeholder="Aporta una actualización o mensaje respetuoso..." required />
        <button type="submit" class="btn btn-primary btn-sm">Enviar</button>
      </form>
    `;

    document.getElementById("detail-comment-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("detail-comment-input");
      const text = input.value.trim();
      if (!text) return;
      const role = state.roles[state.currentRole];
      r.comments.push({
        id: "c-" + Date.now(),
        author: `${role.person} (${role.name})`,
        time: nowTime(),
        text,
        moderated: false
      });
      saveState();
      renderAll();
      openDetailModal(r.id);
      toast("Comentario publicado.");
    });

    const dialog = document.getElementById("detail-modal");
    if (!dialog.open) dialog.showModal();
  }

  /* ------------------------------------------------------------------------
     Eventos globales
     ------------------------------------------------------------------------ */

  function bindEvents() {
    document.getElementById("role-select").addEventListener("change", (e) => setRole(e.target.value));
    document.getElementById("status-filter").addEventListener("change", renderMapAndFeed);
    document.getElementById("search-input").addEventListener("input", renderMapAndFeed);

    document.getElementById("category-chips").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-cat]");
      if (!chip) return;
      activeCategory = chip.dataset.cat;
      document.querySelectorAll(".filter-chip").forEach((c) => c.classList.toggle("active", c === chip));
      renderMapAndFeed();
    });

    document.getElementById("btn-new-report").addEventListener("click", () => openNewReportModal(null));
    document.getElementById("btn-inline-report").addEventListener("click", () => openNewReportModal(null));

    // Marcar punto directo sobre el mapa
    document.getElementById("btn-pick-on-map").addEventListener("click", () => {
      setPickingMode(!isPickingMapPoint);
    });

    document.getElementById("map-canvas").addEventListener("click", (e) => {
      if (!isPickingMapPoint) return;
      if (e.target.closest(".map-pin")) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.max(8, Math.min(92, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
      const y = Math.max(10, Math.min(90, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
      setPickingMode(false);
      openNewReportModal({ x, y });
    });

    // Hover sincronizado tarjeta <-> pin del mapa
    document.getElementById("reports-list").addEventListener("mouseover", (e) => {
      const card = e.target.closest("[data-hover-report]");
      if (card && hoveredReportId !== card.dataset.hoverReport) {
        hoveredReportId = card.dataset.hoverReport;
        syncPinHighlight();
      }
    });
    document.getElementById("reports-list").addEventListener("mouseleave", () => {
      hoveredReportId = null;
      syncPinHighlight();
    });

    document.getElementById("btn-reset-demo").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = loadState();
      selectedReportId = null;
      saveState();
      renderAll();
      toast("Datos demo restaurados.");
    });

    // Crear nuevo reporte
    document.getElementById("new-report-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const err = document.getElementById("rep-error");
      const title = document.getElementById("rep-title").value.trim();
      const category = document.getElementById("rep-category").value;
      const author = document.getElementById("rep-author").value.trim();
      const desc = document.getElementById("rep-desc").value.trim();
      const [sector, xStr, yStr] = document.getElementById("rep-sector").value.split("|");
      const accepted = document.getElementById("rep-norms").checked;

      if (!title || !author || !desc) {
        err.textContent = "Completa los campos obligatorios.";
        return;
      }
      if (!accepted) {
        err.textContent = "Confirma las normas de respeto antes de publicar.";
        return;
      }

      const tpl = state.templates.find((t) => t.id === selectedTemplateId) || state.templates[0];
      const finalX = customMapCoords ? customMapCoords.x : Math.max(12, Math.min(88, Number(xStr) + Math.round((Math.random() - 0.5) * 8)));
      const finalY = customMapCoords ? customMapCoords.y : Math.max(14, Math.min(86, Number(yStr) + Math.round((Math.random() - 0.5) * 8)));
      const newId = "BV-" + state.nextCode++;

      const report = {
        id: newId,
        title,
        category,
        icon: catIcon(category),
        sector,
        x: finalX,
        y: finalY,
        status: "Reportado",
        votes: 1,
        voted: true,
        author,
        time: "Justo ahora",
        photo: tpl.photo,
        desc,
        comments: [
          {
            id: "c-" + Date.now(),
            author: `${author} (Vecino)`,
            time: nowTime(),
            text: "Reporte publicado mediante plantilla rápida. Agradecemos apoyo de los vecinos del sector.",
            moderated: false
          }
        ]
      };

      state.reports.unshift(report);
      selectedReportId = newId;
      customMapCoords = null;
      logActivity(`${author} publicó reporte ${newId}: «${title}» en ${sector}.`);
      saveState();
      document.getElementById("report-modal").close();
      switchView("mapa");
      toast(`Reporte #${newId} publicado en el mapa.`);
    });

    // Crear jornada (Administrador)
    document.getElementById("jornada-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("jor-title").value.trim();
      const date = document.getElementById("jor-date").value.trim();
      const goal = Math.max(4, Number(document.getElementById("jor-goal").value) || 15);
      const place = document.getElementById("jor-place").value.trim();
      const desc = document.getElementById("jor-desc").value.trim();
      if (!title || !date || !place || !desc) return;

      state.jornadas.unshift({
        id: "jor-" + Date.now(),
        title,
        date,
        place,
        volunteers: 1,
        goal,
        joined: true,
        photo: "assets/reporte-parque.jpg",
        desc
      });
      logActivity(`Administrador convocó nueva jornada: «${title}» (${date}).`);
      saveState();
      document.getElementById("jornada-modal").close();
      e.target.reset();
      renderAll();
      toast("Jornada comunitaria publicada.");
    });

    // Delegación global de clics
    document.addEventListener("click", (e) => {
      const viewBtn = e.target.closest("[data-view]");
      if (viewBtn) {
        switchView(viewBtn.dataset.view);
        return;
      }

      const upvoteBtn = e.target.closest("[data-upvote]");
      if (upvoteBtn) {
        e.stopPropagation();
        const r = state.reports.find((x) => x.id === upvoteBtn.dataset.upvote);
        if (r) {
          r.voted = !r.voted;
          r.votes += r.voted ? 1 : -1;
          saveState();
          renderAll();
          if (document.getElementById("detail-modal").open && selectedReportId === r.id) {
            openDetailModal(r.id);
          }
          toast(r.voted ? `Apoyaste el reporte #${r.id}` : `Retiraste tu apoyo de #${r.id}`);
        }
        return;
      }

      const openDetail = e.target.closest("[data-open-detail]");
      if (openDetail) {
        openDetailModal(openDetail.dataset.openDetail);
        return;
      }

      const tplBtn = e.target.closest("[data-select-tpl]");
      if (tplBtn) {
        applyTemplate(tplBtn.dataset.selectTpl);
        return;
      }

      const advanceBtn = e.target.closest("[data-advance-status]");
      if (advanceBtn) {
        const r = state.reports.find((x) => x.id === advanceBtn.dataset.advanceStatus);
        const nextStatus = advanceBtn.dataset.next;
        if (r && nextStatus) {
          const role = state.roles[state.currentRole];
          r.status = nextStatus;
          r.comments.push({
            id: "c-" + Date.now(),
            author: `${role.person} (${role.name})`,
            time: nowTime(),
            text: `Estado actualizado a «${nextStatus}» conforme al protocolo de convivencia.`,
            moderated: false
          });
          logActivity(`${role.name} actualizó ${r.id} a estado «${nextStatus}».`);
          saveState();
          renderAll();
          openDetailModal(r.id);
          toast(`Reporte #${r.id} ahora está «${nextStatus}».`);
        }
        return;
      }

      const modComment = e.target.closest("[data-mod-comment]");
      if (modComment) {
        const [rid, cid] = modComment.dataset.modComment.split("|");
        const r = state.reports.find((x) => x.id === rid);
        const c = r?.comments.find((x) => x.id === cid);
        if (c) {
          c.moderated = true;
          c.text = "[Comentario editado por Moderación para mantener el trato vecinal respetuoso.]";
          logActivity(`Moderación intervino un comentario en ${rid}.`);
          saveState();
          renderAll();
          openDetailModal(rid);
          toast("Comentario moderado.");
        }
        return;
      }

      const jorToggle = e.target.closest("[data-toggle-jornada]");
      if (jorToggle) {
        const j = state.jornadas.find((x) => x.id === jorToggle.dataset.toggleJornada);
        if (j) {
          j.joined = !j.joined;
          j.volunteers += j.joined ? 1 : -1;
          saveState();
          renderAll();
          toast(j.joined ? `¡Te sumaste a «${j.title}»!` : `Saliste de «${j.title}».`);
        }
        return;
      }

      if (e.target.id === "btn-open-jornada") {
        document.getElementById("jornada-modal").showModal();
        return;
      }

      const quickRole = e.target.closest("[data-quick-role]");
      if (quickRole) {
        setRole(quickRole.dataset.quickRole);
        return;
      }

      const closeBtn = e.target.closest("[data-close]");
      if (closeBtn) {
        const dlg = document.getElementById(closeBtn.dataset.close);
        if (dlg && dlg.open) dlg.close();
      }
    });

    document.querySelectorAll("dialog.modal").forEach((d) => {
      d.addEventListener("click", (e) => {
        if (e.target === d) d.close();
      });
    });
  }

  bindEvents();
  renderAll();
})();
