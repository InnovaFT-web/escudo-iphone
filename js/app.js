/* ==========================================================================
   Escudo iPhone — Main Application Controller
   ========================================================================== */

(() => {
  const DATA = window.ESCUDO_DATA;
  const SCANNER = window.ESCUDO_SCANNER;

  const STORAGE_KEY = 'escudo_iphone_pro_v2';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 28; // r=28 => ~175.93

  const defaultProfileState = () => ({
    hardening: {},
    weeklyChecks: {},
    history: [],
    selectedDns: 'quad9'
  });

  let store = loadStore();
  let currentView = 'home';
  let auditFilter = 'all';
  let guidedMode = false;
  let guidedIndex = 0;
  let expandedCards = {};

  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && raw.profiles) return raw;
    } catch (_) {}
    return {
      activeOwner: 'tuyo',
      theme: 'auto',
      profiles: {
        tuyo: defaultProfileState(),
        esposa: defaultProfileState()
      }
    };
  }

  function saveStore() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function activeProfile() {
    if (!store.profiles[store.activeOwner]) {
      store.profiles[store.activeOwner] = defaultProfileState();
    }
    return store.profiles[store.activeOwner];
  }

  /* ---------------- Theme Management ---------------- */
  function applyTheme() {
    const root = document.documentElement;
    let effective = store.theme;
    if (effective === 'auto') {
      effective = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    root.setAttribute('data-theme', effective);
    const label = document.getElementById('themeBtnLabel');
    if (label) {
      label.textContent = effective === 'dark' ? 'Claro' : 'Oscuro';
    }
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme');
    store.theme = cur === 'dark' ? 'light' : 'dark';
    saveStore();
    applyTheme();
  }

  /* ---------------- Toast Feedback ---------------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('appToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 2700);
  }

  /* ---------------- Navigation ---------------- */
  function switchView(viewName) {
    currentView = viewName;
    ['home', 'audit', 'lab', 'sos'].forEach((v) => {
      const sec = document.getElementById(`view-${v}`);
      if (sec) sec.classList.toggle('hidden', v !== viewName);

      document.querySelectorAll(`[data-nav="${v}"]`).forEach((btn) => {
        btn.classList.toggle('active', v === viewName);
        if (btn.classList.contains('btn')) {
          btn.classList.toggle('btn-primary', v === viewName);
        }
      });
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'lab') {
      populateDiagnostics();
    }
  }

  /* ---------------- Owner Profile Switch ---------------- */
  function setOwner(ownerKey) {
    store.activeOwner = ownerKey;
    saveStore();
    renderAll();
    showToast(ownerKey === 'esposa' ? 'Perfil local: iPhone de mi Esposa' : 'Perfil local: Mi iPhone');
  }

  /* ---------------- Score Calculation ---------------- */
  function computeSecurityScore() {
    const prof = activeProfile();
    const hardCount = DATA.hardeningShields.filter((s) => !!prof.hardening[s.id]).length;
    const hardScore = Math.round((hardCount / DATA.hardeningShields.length) * 40);

    const checkVals = DATA.weeklyChecks.map((c) => prof.weeklyChecks[c.id] || '');
    const okCount = checkVals.filter((v) => v === 'ok').length;
    const alertCount = checkVals.filter((v) => v === 'alert').length;

    let weeklyScore = Math.round((okCount / DATA.weeklyChecks.length) * 60);

    // If current checklist hasn't been touched yet this week, factor recent saved audit within last 7 days
    if (okCount === 0 && alertCount === 0 && prof.history.length > 0) {
      const last = prof.history[0];
      const ageDays = (Date.now() - (last.ts || 0)) / (1000 * 60 * 60 * 24);
      if (ageDays <= 7.5 && last.alerts === 0) {
        weeklyScore = Math.round((last.ok / last.total) * 60);
      } else if (ageDays <= 14 && last.alerts === 0) {
        weeklyScore = Math.round((last.ok / last.total) * 35);
      }
    }

    const total = Math.max(0, Math.min(100, hardScore + weeklyScore - alertCount * 18));
    return { total, hardCount, okCount, alertCount };
  }

  /* ---------------- Render Home & Hardening ---------------- */
  function renderHeroAndHome() {
    const prof = activeProfile();
    const { total, hardCount, okCount, alertCount } = computeSecurityScore();

    document.getElementById('ownerBtnTuyo').classList.toggle('active', store.activeOwner === 'tuyo');
    document.getElementById('ownerBtnEsposa').classList.toggle('active', store.activeOwner === 'esposa');

    // Circular SVG ring
    const ring = document.getElementById('scoreRingFill');
    ring.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    const offset = RING_CIRCUMFERENCE - (total / 100) * RING_CIRCUMFERENCE;
    ring.style.strokeDashoffset = `${offset}`;

    if (alertCount > 0) {
      ring.style.stroke = 'var(--danger)';
    } else if (total >= 80) {
      ring.style.stroke = 'var(--safe)';
    } else if (total >= 45) {
      ring.style.stroke = 'var(--brand)';
    } else {
      ring.style.stroke = 'var(--caution)';
    }

    document.getElementById('scoreNumeric').textContent = `${total}/100`;

    let statusText = `Blindaje base: ${hardCount}/6 activos · Auditoría actual: ${okCount}/12`;
    if (alertCount > 0) {
      statusText = `Atención inmediata: ${alertCount} alerta(s) marcada(s) en tu revisión`;
    } else if (prof.history.length > 0) {
      const days = Math.floor((Date.now() - (prof.history[0].ts || Date.now())) / 86400000);
      statusText += days === 0 ? ' · Revisado hoy' : ` · Última hace ${days} día(s)`;
    }
    document.getElementById('scoreCaption').textContent = statusText;

    // Alert Banner if red flags exist
    const alertBanner = document.getElementById('globalAlertBanner');
    alertBanner.classList.toggle('hidden', alertCount === 0);

    // Selected DNS Profile Card
    const dnsKey = prof.selectedDns || 'quad9';
    const dnsObj = DATA.dnsProfiles[dnsKey] || DATA.dnsProfiles.quad9;
    const dnsSelect = document.getElementById('dnsProfileSelect');
    if (dnsSelect && dnsSelect.value !== dnsKey) dnsSelect.value = dnsKey;
    document.getElementById('dnsBadgeText').textContent = dnsObj.badge;
    document.getElementById('dnsSummaryText').textContent = dnsObj.summary;
    const directInstallLink = document.getElementById('directInstallProfileLink');
    directInstallLink.setAttribute('href', dnsObj.file);

    // Hardening Shields List
    const shieldContainer = document.getElementById('hardeningList');
    shieldContainer.innerHTML = DATA.hardeningShields
      .map((item) => {
        const checked = !!prof.hardening[item.id];
        return `
          <div class="shield-item">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:700;font-size:0.93rem;margin-bottom:3px;">${item.title}</div>
              <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--brand);margin-bottom:4px;">${item.route}</div>
              <p style="font-size:0.84rem;color:var(--ink-secondary);margin:0;">${item.desc}</p>
            </div>
            <button
              type="button"
              class="switch-btn"
              role="switch"
              id="switch-${item.id}"
              aria-checked="${checked ? 'true' : 'false'}"
              aria-label="${item.title}"
              data-shield="${item.id}"
            ></button>
          </div>
        `;
      })
      .join('');

    shieldContainer.querySelectorAll('[data-shield]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-shield');
        prof.hardening[id] = !prof.hardening[id];
        saveStore();
        renderHeroAndHome();
      });
    });
  }

  /* ---------------- Render Weekly Audit (12 Controls + Guided Mode) ---------------- */
  function renderWeeklyAudit() {
    const prof = activeProfile();
    const allDone = DATA.weeklyChecks.filter((c) => !!prof.weeklyChecks[c.id]).length;
    const okCount = DATA.weeklyChecks.filter((c) => prof.weeklyChecks[c.id] === 'ok').length;
    const alertCount = DATA.weeklyChecks.filter((c) => prof.weeklyChecks[c.id] === 'alert').length;

    document.getElementById('auditProgressMeta').textContent =
      `${allDone} de ${DATA.weeklyChecks.length} verificados (${okCount} limpios${alertCount ? `, ${alertCount} con alerta` : ''})`;

    document.getElementById('guidedModeBtn').textContent = guidedMode
      ? 'Ver lista completa (12)'
      : 'Modo guiado paso a paso';

    // Update filter chip highlights
    document.querySelectorAll('[data-filter]').forEach((chip) => {
      chip.classList.toggle('active', chip.getAttribute('data-filter') === auditFilter);
    });

    const container = document.getElementById('auditCardsContainer');

    if (guidedMode) {
      const item = DATA.weeklyChecks[guidedIndex] || DATA.weeklyChecks[0];
      const st = prof.weeklyChecks[item.id] || '';
      container.innerHTML = `
        <div class="surface ${st === 'ok' ? 'state-ok' : st === 'alert' ? 'state-alert' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
            <span class="tag ${item.severity === 'crit' ? 'tag-danger' : item.severity === 'high' ? 'tag-caution' : 'tag-brand'}">${item.sevLabel}</span>
            <span style="font-size:0.8rem;font-weight:700;color:var(--ink-muted);">Paso ${guidedIndex + 1} de ${DATA.weeklyChecks.length}</span>
          </div>
          <h3 style="font-size:1.12rem;margin-bottom:8px;">${item.title}</h3>
          <div class="ios-route">
            <span>📍 ${item.route}</span>
          </div>
          <p style="margin-top:8px;">${item.why}</p>
          <div class="redflag-box">
            <div><strong>Señal de peligro:</strong> ${item.redFlag}</div>
            <div style="margin-top:6px;color:var(--ink-secondary);"><strong>Acción si ocurre:</strong> ${item.remediation}</div>
          </div>
          <div class="btn-row" style="margin-top:16px;justify-content:space-between;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn ${st === 'ok' ? 'btn-safe-on' : ''}" data-mark="${item.id}" data-val="ok" data-advance="1">
                ✓ Todo limpio (Siguiente)
              </button>
              <button type="button" class="btn ${st === 'alert' ? 'btn-danger-on' : ''}" data-mark="${item.id}" data-val="alert" data-advance="0">
                ⚠ Detecté algo raro
              </button>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-sm" id="guidedPrevBtn" ${guidedIndex === 0 ? 'disabled' : ''}>← Anterior</button>
              <button type="button" class="btn btn-sm" id="guidedNextBtn" ${guidedIndex === DATA.weeklyChecks.length - 1 ? 'disabled' : ''}>Siguiente →</button>
            </div>
          </div>
        </div>
      `;

      const prevBtn = document.getElementById('guidedPrevBtn');
      const nextBtn = document.getElementById('guidedNextBtn');
      if (prevBtn) prevBtn.onclick = () => { guidedIndex = Math.max(0, guidedIndex - 1); renderWeeklyAudit(); };
      if (nextBtn) nextBtn.onclick = () => { guidedIndex = Math.min(DATA.weeklyChecks.length - 1, guidedIndex + 1); renderWeeklyAudit(); };
    } else {
      const list = DATA.weeklyChecks.filter((item) => {
        const st = prof.weeklyChecks[item.id] || '';
        if (auditFilter === 'crit') return item.severity === 'crit';
        if (auditFilter === 'pending') return !st;
        if (auditFilter === 'alert') return st === 'alert';
        return true;
      });

      if (!list.length) {
        container.innerHTML = `
          <div class="surface" style="text-align:center;padding:28px 18px;">
            <p>No hay controles bajo este filtro en este momento.</p>
          </div>
        `;
      } else {
        container.innerHTML = list
          .map((item) => {
            const st = prof.weeklyChecks[item.id] || '';
            const open = !!expandedCards[item.id] || st === 'alert';
            return `
              <article class="surface ${st === 'ok' ? 'state-ok' : st === 'alert' ? 'state-alert' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
                  <span class="tag ${item.severity === 'crit' ? 'tag-danger' : item.severity === 'high' ? 'tag-caution' : 'tag-brand'}">${item.sevLabel}</span>
                  <span style="font-size:0.75rem;color:var(--ink-muted);font-weight:600;">${item.catLabel}</span>
                </div>
                <h3>${item.title}</h3>
                <div class="ios-route">
                  <span>📍 ${item.route}</span>
                </div>
                <p>${item.why}</p>

                <div style="margin-top:8px;">
                  <button type="button" class="btn btn-sm" style="border:none;padding:4px 0;background:transparent;color:var(--brand);" data-expand="${item.id}">
                    ${open ? '▾ Ocultar indicadores forenses' : '▸ Ver señal de peligro y solución'}
                  </button>
                  ${
                    open
                      ? `<div class="redflag-box">
                          <div><strong>Señal de peligro:</strong> ${item.redFlag}</div>
                          <div style="margin-top:6px;color:var(--ink-secondary);"><strong>Cómo actuar:</strong> ${item.remediation}</div>
                        </div>`
                      : ''
                  }
                </div>

                <div class="btn-row">
                  <button type="button" class="btn ${st === 'ok' ? 'btn-safe-on' : ''}" data-mark="${item.id}" data-val="ok">
                    ✓ Verificado seguro
                  </button>
                  <button type="button" class="btn ${st === 'alert' ? 'btn-danger-on' : ''}" data-mark="${item.id}" data-val="alert">
                    ⚠ Sospechoso
                  </button>
                </div>
              </article>
            `;
          })
          .join('');
      }
    }

    // Bind mark buttons
    container.querySelectorAll('[data-mark]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-mark');
        const val = btn.getAttribute('data-val');
        const advance = btn.getAttribute('data-advance') === '1';

        prof.weeklyChecks[id] = prof.weeklyChecks[id] === val ? '' : val;
        saveStore();

        if (advance && prof.weeklyChecks[id] === 'ok' && guidedIndex < DATA.weeklyChecks.length - 1) {
          guidedIndex += 1;
        }
        renderHeroAndHome();
        renderWeeklyAudit();
      });
    });

    // Bind expand buttons
    container.querySelectorAll('[data-expand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-expand');
        expandedCards[id] = !expandedCards[id];
        renderWeeklyAudit();
      });
    });

    renderAuditHistory();
  }

  function finishWeeklyAudit() {
    const prof = activeProfile();
    const vals = Object.values(prof.weeklyChecks).filter(Boolean);
    if (vals.length === 0) {
      showToast('Verifica al menos un control antes de registrar la semana.');
      return;
    }
    const okCount = vals.filter((v) => v === 'ok').length;
    const alertCount = vals.filter((v) => v === 'alert').length;
    const now = new Date();

    prof.history.unshift({
      ts: Date.now(),
      label: now.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      ok: okCount,
      alerts: alertCount,
      total: DATA.weeklyChecks.length
    });
    prof.history = prof.history.slice(0, 52);
    prof.weeklyChecks = {};
    guidedIndex = 0;
    saveStore();
    renderAll();
    showToast('Revisión semanal guardada en este iPhone.');
  }

  function renderAuditHistory() {
    const prof = activeProfile();
    const box = document.getElementById('auditHistoryBox');
    if (!box) return;
    if (!prof.history.length) {
      box.innerHTML = '<p style="font-size:0.85rem;color:var(--ink-muted);">Aún no hay revisiones cerradas en este perfil.</p>';
      return;
    }
    box.innerHTML = prof.history
      .slice(0, 10)
      .map(
        (h) => `
        <div class="kv-row">
          <span>${h.label}</span>
          <span class="tag ${h.alerts > 0 ? 'tag-danger' : 'tag-safe'}">
            ${h.ok}/${h.total} limpios · ${h.alerts} alertas
          </span>
        </div>
      `
      )
      .join('');
  }

  /* ---------------- Render SOS Emergency Playbooks ---------------- */
  function renderPlaybooks() {
    const box = document.getElementById('playbooksContainer');
    if (!box) return;
    box.innerHTML = DATA.emergencyPlaybooks
      .map(
        (pb) => `
        <article class="surface">
          <span class="tag tag-danger" style="margin-bottom:8px;">${pb.severity}</span>
          <h3>${pb.title}</h3>
          <ol class="scan-list" style="color:var(--ink-primary);margin-top:10px;">
            ${pb.steps.map((s) => `<li style="margin-bottom:8px;">${s}</li>`).join('')}
          </ol>
        </article>
      `
      )
      .join('');
  }

  /* ---------------- DNS Profile XML Builder & Installer ---------------- */
  function generateProfileXML(profileKey) {
    const p = DATA.dnsProfiles[profileKey] || DATA.dnsProfiles.quad9;
    const ipXml = p.ips.map((ip) => `\t\t\t\t\t<string>${ip}</string>`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
\t<key>PayloadContent</key>
\t<array>
\t\t<dict>
\t\t\t<key>DNSSettings</key>
\t\t\t<dict>
\t\t\t\t<key>DNSProtocol</key>
\t\t\t\t<string>HTTPS</string>
\t\t\t\t<key>ServerAddresses</key>
\t\t\t\t<array>
${ipXml}
\t\t\t\t</array>
\t\t\t\t<key>ServerURL</key>
\t\t\t\t<string>${p.dohUrl}</string>
\t\t\t</dict>
\t\t\t<key>PayloadDescription</key>
\t\t\t<string>Activa DNS-over-HTTPS cifrado para bloquear dominios de malware, spyware y phishing en iOS.</string>
\t\t\t<key>PayloadDisplayName</key>
\t\t\t<string>Escudo DNS (${p.name})</string>
\t\t\t<key>PayloadIdentifier</key>
\t\t\t<string>local.familia.seguridad.escudo.${p.id}.dns</string>
\t\t\t<key>PayloadType</key>
\t\t\t<string>com.apple.dnsSettings.managed</string>
\t\t\t<key>PayloadUUID</key>
\t\t\t<string>${p.innerUuid}</string>
\t\t\t<key>PayloadVersion</key>
\t\t\t<integer>1</integer>
\t\t</dict>
\t</array>
\t<key>PayloadDescription</key>
\t<string>${p.summary}</string>
\t<key>PayloadDisplayName</key>
\t<string>Escudo iPhone — ${p.name}</string>
\t<key>PayloadIdentifier</key>
\t<string>local.familia.seguridad.escudo.${p.id}</string>
\t<key>PayloadOrganization</key>
\t<string>Escudo iPhone Familiar</string>
\t<key>PayloadRemovalDisallowed</key>
\t<false/>
\t<key>PayloadType</key>
\t<string>Configuration</string>
\t<key>PayloadUUID</key>
\t<string>${p.outerUuid}</string>
\t<key>PayloadVersion</key>
\t<integer>1</integer>
</dict>
</plist>`;
  }

  function downloadBlob(filename, mime, content) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 500);
  }

  function downloadCustomICS() {
    const day = document.getElementById('icsDaySelect').value || 'SU';
    const rawTime = (document.getElementById('icsTimeInput').value || '10:00').replace(':', '') + '00';
    const appUrl = window.location.origin + window.location.pathname;
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Escudo iPhone//Seguridad Familiar iOS//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:escudo-iphone-weekly-${day}@seguridadfamiliar`,
      'DTSTAMP:20261202T140000Z',
      `DTSTART:20261206T${rawTime}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${day}`,
      'SUMMARY:🛡️ Revisión Semanal Escudo iPhone (5 min)',
      `URL:${appUrl}`,
      `DESCRIPTION:Abre tu app Escudo iPhone (${appUrl}) para completar los 12 controles semanales:\\n1) Perfiles VPN/MDM y Certificados\\n2) Comprobación de seguridad Apple\\n3) Dispositivos en Apple Account y WhatsApp\\n4) Contraseñas filtradas y correo\\n5) Actualizar iOS y apagar/encender el iPhone (purga RAM).`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:PT0M',
      'ACTION:DISPLAY',
      'DESCRIPTION:Hora de tu Revisión Semanal Escudo iPhone 🛡️',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    downloadBlob('Revision-Semanal-Escudo-iPhone.ics', 'text/calendar;charset=utf-8', lines);
    showToast('Calendario descargado. Toca "Añadir" al abrirse.');
  }

  /* ---------------- Share With Wife (Native iOS Share Sheet / WhatsApp) ---------------- */
  async function shareWithSpouse() {
    const url = window.location.origin + window.location.pathname;
    const shareTitle = '🛡️ Escudo iPhone — Protección Familiar';
    const shareText =
      'Amor, abre este enlace en Safari en tu iPhone para activar nuestro Escudo Anti-Malware 24/7 y dejar instalada la app de revisión semanal en tu pantalla de inicio:';

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        return;
      } catch (_) {}
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + url)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  async function shareAuditReport() {
    const { total, okCount, hardCount } = computeSecurityScore();
    const url = window.location.origin + window.location.pathname;
    const msg = `🛡️ Completé mi revisión en Escudo iPhone (${total}/100 pts · ${hardCount}/6 escudos permanentes · ${okCount}/12 controles revisados). Haz la tuya aquí: ${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Reporte Escudo iPhone', text: msg });
        return;
      } catch (_) {}
    }
    await navigator.clipboard.writeText(msg);
    showToast('Reporte copiado para pegar en WhatsApp.');
  }

  /* ---------------- Lab Tools Wiring ---------------- */
  async function handleUrlScan(e) {
    if (e) e.preventDefault();
    const input = document.getElementById('urlScanInput').value;
    const out = document.getElementById('urlScanOutput');
    out.classList.remove('hidden');
    out.innerHTML = '<p style="font-size:0.86rem;">Analizando estructura heurística y consultando DNS de amenazas en vivo...</p>';

    const res = await SCANNER.analyzeSuspiciousInput(input);
    if (!res.ok) {
      out.innerHTML = `<p style="color:var(--danger);font-size:0.86rem;">${res.error}</p>`;
      return;
    }

    out.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="tag ${res.badgeClass}">${res.verdict}</span>
        <span style="font-family:var(--font-mono);font-size:0.78rem;font-weight:700;">Riesgo: ${res.score}/100</span>
      </div>
      <div class="ios-route" style="margin-top:10px;">
        <span>Dominio real: <strong>${escapeHtml(res.regDomain)}</strong> (${escapeHtml(res.host)})</span>
      </div>
      <ul class="scan-list">
        ${res.findings
          .map(
            (f) =>
              `<li style="color:${f.level === 'crit' ? 'var(--danger)' : f.level === 'warn' ? 'var(--caution)' : 'var(--ink-secondary)'};">${escapeHtml(f.text)}</li>`
          )
          .join('')}
      </ul>
      <p style="margin-top:10px;font-size:0.84rem;font-weight:600;color:var(--ink-primary);">${escapeHtml(res.recommendation)}</p>
    `;
  }

  async function handlePasswordCheck(e) {
    if (e) e.preventDefault();
    const pwd = document.getElementById('pwdCheckInput').value;
    const out = document.getElementById('pwdCheckOutput');
    out.classList.remove('hidden');
    out.innerHTML = '<p style="font-size:0.86rem;">Calculando hash SHA-1 local y verificando k-Anonymity (solo 5 caracteres enviados)...</p>';

    const res = await SCANNER.checkPasswordBreach(pwd);
    if (!res.ok) {
      out.innerHTML = `<p style="color:var(--danger);font-size:0.86rem;">${res.error}</p>`;
      return;
    }

    let badge = 'tag-safe';
    let headline = 'No encontrada en filtraciones públicas conocidas';
    let detail = `Prefijo SHA-1 consultado de forma anónima: ${res.prefixSent}*** · Fortaleza matemática: ~${res.entropy} bits.`;

    if (!res.online) {
      badge = 'tag-caution';
      headline = `Evaluación offline: ~${res.entropy} bits de entropía`;
      detail = 'Sin conexión con la base global en este instante, pero la entropía fue calculada localmente.';
    } else if (res.leakCount > 0) {
      badge = 'tag-danger';
      headline = `COMPROMETIDA — Aparece ${res.leakCount.toLocaleString('es-ES')} veces en bases de hackers`;
      detail = 'Nunca uses esta contraseña. Los programas automatizados la prueban en segundos. Genera una nueva abajo.';
    } else if (res.entropy < 52) {
      badge = 'tag-caution';
      headline = 'No filtrada aún, pero es demasiado corta o predecible';
      detail = `Entropía baja (${res.entropy} bits). Se recomienda al menos 65+ bits o usar el generador criptográfico.`;
    }

    out.innerHTML = `
      <span class="tag ${badge}">${headline}</span>
      <p style="margin-top:8px;font-size:0.84rem;">${detail}</p>
    `;
  }

  function handleGeneratePassword(mode) {
    const generated = SCANNER.generateStrongPassword(mode);
    const field = document.getElementById('generatedPwdField');
    field.value = generated;
    navigator.clipboard?.writeText(generated).then(() => {
      showToast('Clave segura generada y copiada al portapapeles.');
    }).catch(() => {
      showToast('Clave segura generada.');
    });
  }

  async function populateDiagnostics() {
    const box = document.getElementById('diagOutput');
    if (!box) return;
    box.innerHTML = '<div class="kv-row"><span>Ejecutando sondas de red y aislamiento...</span><span class="kv-val">...</span></div>';
    const d = await SCANNER.runDeviceDiagnostics();

    const rows = [
      ['Entorno detectado', d.isIOS ? (d.isStandalone ? 'iPhone · Modo App Nativa (PWA)' : 'iPhone · Navegador') : 'Escritorio / Otro dispositivo'],
      ['Motor compatible con Perfiles Apple', d.isSafari || d.isStandalone ? '✓ Safari / WebKit Oficial' : (d.isIOS ? '⚠ Abrir en Safari recomendado' : 'N/A (macOS/PC)')],
      ['Canal Cifrado WebCrypto', d.secureContext ? '✓ Activo (HTTPS estricto)' : '⚠ No seguro'],
      ['Protocolo TLS y Transporte', `${d.tls} · ${d.http}`],
      ['Privacidad SNI / ECH', d.sni],
      ['Protección de IP Local (WebRTC)', d.webrtcStatus]
    ];

    box.innerHTML = rows
      .map(
        ([k, v]) => `
        <div class="kv-row">
          <span>${k}</span>
          <span class="kv-val">${v}</span>
        </div>
      `
      )
      .join('');
  }

  /* ---------------- Contextual Browser Banner ---------------- */
  async function initBrowserBanner() {
    const d = await SCANNER.runDeviceDiagnostics();
    const banner = document.getElementById('browserNoticeBanner');
    if (!banner) return;

    if (d.isIOS && (d.isCriOS || d.isInApp)) {
      banner.classList.remove('hidden');
      banner.classList.add('warn');
      banner.innerHTML = `
        <div style="font-size:0.85rem;">
          <strong>Abre este enlace en Safari:</strong> Estás en un navegador embebido o distinto a Safari. iOS exige Safari para instalar el Escudo DNS (.mobileconfig) y fijar el ícono en tu Pantalla de Inicio.
        </div>
        <button type="button" class="btn btn-sm" id="copyLinkForSafariBtn">Copiar enlace</button>
      `;
      document.getElementById('copyLinkForSafariBtn').onclick = () => {
        navigator.clipboard.writeText(window.location.href);
        showToast('Enlace copiado. Pégalo en Safari.');
      };
    } else if (d.isIOS && !d.isStandalone) {
      banner.classList.remove('hidden');
      banner.innerHTML = `
        <div style="font-size:0.85rem;">
          <strong>Instálala como App en tu iPhone:</strong> Fija Escudo iPhone en tu pantalla de inicio para usarla a pantalla completa incluso en Modo Avión.
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="openInstallGuideBtn">Cómo fijar (2 toques)</button>
      `;
      document.getElementById('openInstallGuideBtn').onclick = () => openModal('pwaModal');
    }
  }

  /* ---------------- Modals ---------------- */
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    if (id === 'xmlModal') {
      const key = activeProfile().selectedDns || 'quad9';
      document.getElementById('xmlCodeBlock').textContent = generateProfileXML(key);
    }
    m.classList.remove('hidden');
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('hidden');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderAll() {
    renderHeroAndHome();
    renderWeeklyAudit();
    renderPlaybooks();
  }

  /* ---------------- Event Listeners & Boot ---------------- */
  function init() {
    applyTheme();
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (store.theme === 'auto') applyTheme();
    });

    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);
    document.getElementById('shareTopBtn').addEventListener('click', shareWithSpouse);
    document.getElementById('shareSpouseCardBtn').addEventListener('click', shareWithSpouse);
    document.getElementById('shareAuditReportBtn').addEventListener('click', shareAuditReport);

    document.getElementById('ownerBtnTuyo').addEventListener('click', () => setOwner('tuyo'));
    document.getElementById('ownerBtnEsposa').addEventListener('click', () => setOwner('esposa'));

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.getAttribute('data-nav')));
    });

    document.getElementById('dnsProfileSelect').addEventListener('change', (e) => {
      activeProfile().selectedDns = e.target.value;
      saveStore();
      renderHeroAndHome();
    });

    document.getElementById('directInstallProfileLink').addEventListener('click', (e) => {
      e.preventDefault();
      const key = activeProfile().selectedDns || 'quad9';
      const p = DATA.dnsProfiles[key] || DATA.dnsProfiles.quad9;
      const xml = generateProfileXML(key);
      downloadBlob(p.filename, 'application/x-apple-aspen-config', xml);
      showToast('Pulsa "Permitir" en Safari y luego ve a Ajustes > Perfil descargado.');
    });

    document.getElementById('inspectXmlBtn').addEventListener('click', () => openModal('xmlModal'));
    document.getElementById('openPwaGuideBtn').addEventListener('click', () => openModal('pwaModal'));
    document.getElementById('downloadIcsBtn').addEventListener('click', downloadCustomICS);

    // Audit controls
    document.getElementById('guidedModeBtn').addEventListener('click', () => {
      guidedMode = !guidedMode;
      guidedIndex = 0;
      renderWeeklyAudit();
    });

    document.getElementById('finishAuditBtn').addEventListener('click', finishWeeklyAudit);
    document.getElementById('resetAuditMarksBtn').addEventListener('click', () => {
      activeProfile().weeklyChecks = {};
      saveStore();
      renderAll();
      showToast('Marcas semanales reiniciadas.');
    });

    document.querySelectorAll('[data-filter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        auditFilter = chip.getAttribute('data-filter');
        guidedMode = false;
        renderWeeklyAudit();
      });
    });

    // Lab forms
    document.getElementById('urlScanForm').addEventListener('submit', handleUrlScan);
    document.getElementById('samplePhishBtn').addEventListener('click', () => {
      document.getElementById('urlScanInput').value =
        'AVISO URGENTE BBVA: Su cuenta ha sido bloqueada temporalmente. Verifique su identidad en http://bbva-seguridad-clientes.top/acceso';
      handleUrlScan();
    });

    document.getElementById('pwdCheckForm').addEventListener('submit', handlePasswordCheck);
    document.getElementById('genApplePwdBtn').addEventListener('click', () => handleGeneratePassword('apple'));
    document.getElementById('genPassphraseBtn').addEventListener('click', () => handleGeneratePassword('passphrase'));
    document.getElementById('refreshDiagBtn').addEventListener('click', populateDiagnostics);

    // Emergency shortcut banner button
    document.getElementById('goToSosBtn').addEventListener('click', () => switchView('sos'));
    document.getElementById('startWeeklyNowBtn').addEventListener('click', () => switchView('audit'));

    // Close modals
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    // Register Offline PWA Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    renderAll();
    initBrowserBanner();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
