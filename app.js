/**
 * ============================================================================
 *  PORTFOLIO ORCHESTRATOR — app.js
 * ============================================================================
 */
(() => {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function showToast(message) {
    const container = $("#toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  let soundEnabled = false;
  let audioCtx = null;

  function playTone(freq = 640, dur = 0.045, type = "sine", gainVal = 0.028) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  function hexToRgbTriplet(hex) {
    const h = hex.replace("#", "");
    const num = parseInt(h, 16);
    return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
  }

  let currentThemeId = localStorage.getItem("portfolio_theme") || DATA.themes[0].id;

  function applyTheme(themeId, silent = false) {
    const theme = DATA.themes.find(t => t.id === themeId) || DATA.themes[0];
    currentThemeId = theme.id;
    const root = document.documentElement;
    root.style.setProperty("--accent", theme.primary);
    root.style.setProperty("--accent-rgb", hexToRgbTriplet(theme.primary));
    root.style.setProperty("--accent-2", theme.secondary);
    root.style.setProperty("--accent-2-rgb", hexToRgbTriplet(theme.secondary));
    root.style.setProperty("--accent-glow", theme.glow);
    localStorage.setItem("portfolio_theme", theme.id);

    $$(".swatch").forEach(btn => btn.classList.toggle("active", btn.dataset.themeId === theme.id));
    if (window.NEURAL_BG) window.NEURAL_BG.syncTheme();
    if (!silent) {
      playTone(760, 0.06, "triangle", 0.03);
      showToast(`Accent theme → ${theme.name}`);
    }
  }

  function renderThemeSwatches() {
    const wrap = $("#theme-swatches");
    if (!wrap) return;
    wrap.innerHTML = "";
    DATA.themes.forEach(t => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch";
      btn.dataset.themeId = t.id;
      btn.title = t.name;
      btn.setAttribute("aria-label", `Switch theme to ${t.name}`);
      btn.style.background = `linear-gradient(135deg, ${t.primary}, ${t.secondary})`;
      btn.addEventListener("click", () => applyTheme(t.id));
      wrap.appendChild(btn);
    });
    applyTheme(currentThemeId, true);
  }

  function hydrateProfile() {
    const p = DATA.profile;
    document.title = `${p.name} // B.Tech CSE · Interactive Portfolio`;
    $("#nav-brand-name").textContent = p.handle.toUpperCase();
    $("#nav-availability").textContent = p.availability;
    $("#hero-badge").textContent = p.badge;
    const heroName = $("#hero-name");
    heroName.textContent = p.name;
    heroName.dataset.scramble = p.name;
    $("#hero-accent").textContent = p.headlineAccent;
    $("#hero-bio").textContent = p.bio;
    $("#hero-location").textContent = p.location;
    $("#hero-term-title").textContent = `${p.handle}@portfolio: ~ (zsh)`;
    $("#modal-term-title").textContent = `${p.handle}@portfolio: ~ (fullscreen)`;
    $("#hero-term-prompt").textContent = `${p.handle}:~$`;
    $("#modal-term-prompt").textContent = `${p.handle}:~$`;
    $("#journey-college-line").textContent = `${p.college} · ${p.degree} — evolving from core CS foundations to production-grade systems.`;
    $("#footer-copy").textContent = `© ${new Date().getFullYear()} ${p.name} · Built with zero build tools (HTML / CSS / Canvas2D)`;

    const resumeBtn = $("#resume-link-btn");
    if (resumeBtn) {
      resumeBtn.href = p.resumeUrl || "#contact";
      if (p.resumeUrl && p.resumeUrl.endsWith(".pdf")) {
        resumeBtn.setAttribute("target", "_blank");
        resumeBtn.setAttribute("rel", "noopener");
      } else {
        resumeBtn.addEventListener("click", (e) => {
          e.preventDefault();
          showToast("Tip: drop resume.pdf in portfolio/ & set resumeUrl in data.js");
        });
      }
    }

    const socialList = $("#social-list");
    const entries = [
      { label: "GitHub", url: p.socials.github, meta: "github.com/Daksh-bisht" },
      { label: "Live Site", url: p.socials.website, meta: "daksh-bisht.github.io" },
      { label: "LinkedIn", url: p.socials.linkedin, meta: "Daksh Bisht on LinkedIn" },
      { label: "LeetCode", url: p.socials.leetcode, meta: "DSA & problem solving" },
      { label: "Codeforces", url: p.socials.codeforces, meta: "Competitive programming" },
      { label: "Email", url: `mailto:${p.email}`, meta: p.email }
    ];
    socialList.innerHTML = entries
      .filter(e => e.url)
      .map(e => `
        <a href="${e.url}" class="social-row" ${e.url.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>
          <span>${e.label}</span>
          <span class="s-meta">${e.meta} ↗</span>
        </a>
      `).join("");

    // Inject career goal & hobbies chips neatly into the contact/about panel if available
    const goalBox = $("#career-goal-box");
    if (goalBox && (p.careerGoal || (p.hobbies && p.hobbies.length))) {
      goalBox.innerHTML = `
        ${p.careerGoal ? `<div class="drawer-section-title" style="margin-top:18px;">Career Goal</div><p style="color:var(--text-secondary);font-size:0.86rem;line-height:1.55;">${p.careerGoal}</p>` : ""}
        ${p.hobbies?.length ? `<div class="drawer-section-title" style="margin-top:14px;">Hobbies &amp; Interests</div><div class="project-stack">${p.hobbies.map(h => `<span class="stack-tag">${h}</span>`).join("")}</div>` : ""}
      `;
    }
  }

  function startClock() {
    const el = $("#hero-clock");
    if (!el) return;
    const tick = () => {
      try {
        el.textContent = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        }).format(new Date()) + " IST";
      } catch {
        el.textContent = new Date().toLocaleTimeString();
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  function scrambleText(el, targetText, duration = 750) {
    const chars = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ#$_<>/=";
    const start = performance.now();
    const len = targetText.length;

    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(progress * len);
      let out = "";
      for (let i = 0; i < len; i++) {
        if (targetText[i] === " ") out += " ";
        else if (i < revealed) out += targetText[i];
        else out += chars[Math.floor(Math.random() * chars.length)];
      }
      el.textContent = out;
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = targetText;
    }
    requestAnimationFrame(frame);
  }

  function startRoleRotator() {
    const el = $("#role-rotator");
    const roles = DATA.profile.roles;
    if (!el || !roles.length) return;
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function step() {
      const word = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        el.textContent = word.slice(0, charIdx);
        if (charIdx === word.length) {
          deleting = true;
          return setTimeout(step, 1800);
        }
        return setTimeout(step, 52);
      } else {
        charIdx--;
        el.textContent = word.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          return setTimeout(step, 260);
        }
        return setTimeout(step, 28);
      }
    }
    setTimeout(step, 900);
  }

  function renderStats() {
    const wrap = $("#stats-strip");
    if (!wrap) return;
    wrap.innerHTML = DATA.stats.map((s, i) => `
      <div class="stat-card">
        <div class="stat-num" data-target="${s.value}" data-suffix="${s.suffix}" data-idx="${i}">0${s.suffix}</div>
        <div class="stat-label">${s.label}</div>
        <div class="stat-sub">${s.sub}</div>
      </div>
    `).join("");

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        $$(".stat-num", wrap).forEach(el => {
          const target = Number(el.dataset.target);
          const suffix = el.dataset.suffix || "";
          const start = performance.now();
          const dur = 950;
          function tick(now) {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${Math.round(target * eased)}${suffix}`;
            if (p < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
        obs.disconnect();
      });
    }, { threshold: 0.25 });
    observer.observe(wrap);
  }

  let activeProjFilter = "All";

  function renderProjectFilters() {
    const categories = new Set(["All"]);
    DATA.projects.forEach(p => p.category.forEach(c => categories.add(c)));
    const wrap = $("#project-filters");
    wrap.innerHTML = "";
    categories.forEach(cat => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-filter ${cat === activeProjFilter ? "active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeProjFilter = cat;
        playTone(540, 0.04, "sine", 0.02);
        renderProjectFilters();
        renderProjects();
      });
      wrap.appendChild(btn);
    });
  }

  function renderProjects() {
    const grid = $("#projects-grid");
    const list = DATA.projects.filter(
      p => activeProjFilter === "All" || p.category.includes(activeProjFilter)
    );

    grid.innerHTML = list.map(p => {
      const isPlaceholder = p.status.toLowerCase().includes("replace");
      const badgeCls = isPlaceholder ? "project-badge placeholder" : "project-badge";

      const extraPanel = p.featured ? `
        <div class="featured-metrics-panel">
          ${p.metrics.map(m => `
            <div class="metric-box">
              <div class="mv">${m.v}</div>
              <div class="mk">${m.k}</div>
            </div>
          `).join("")}
          <div class="featured-pipeline-mini">
            ${p.architecture.map(a => `<span>${a.node}</span>`).join("<span>→</span>")}
          </div>
        </div>
      ` : "";

      return `
        <article class="project-card ${p.featured ? "featured" : ""}" data-project-id="${p.id}" tabindex="0" role="button" aria-label="Open case study for ${p.title}">
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="project-top-row">
              <span class="${badgeCls}">${p.badge}</span>
              <span class="project-year">${p.year} · ${p.status}</span>
            </div>
            <div>
              <h3 class="project-title">${p.title}</h3>
              <div class="project-subtitle">${p.subtitle}</div>
            </div>
            <p class="project-summary">${p.summary}</p>
            <div class="project-stack">
              ${p.stack.map(s => `<span class="stack-tag">${s}</span>`).join("")}
            </div>
            <div class="project-footer">
              <span>Inspect Architecture &amp; Case Study</span>
              <span>→</span>
            </div>
          </div>
          ${extraPanel}
        </article>
      `;
    }).join("");

    $$(".project-card", grid).forEach(card => {
      const id = card.dataset.projectId;
      card.addEventListener("click", () => openProjectDrawer(id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProjectDrawer(id);
        }
      });

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        const rx = ((y / rect.height) - 0.5) * -5;
        const ry = ((x / rect.width) - 0.5) * 5;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  function openProjectDrawer(projectId) {
    const p = DATA.projects.find(item => item.id === projectId);
    if (!p) return;
    playTone(620, 0.06, "triangle", 0.03);

    $("#drawer-badge").textContent = `${p.badge} // ${p.year}`;
    $("#drawer-title").textContent = p.title;

    const body = $("#drawer-body");
    body.innerHTML = `
      <div>
        <div class="project-subtitle" style="margin-bottom:8px;">${p.subtitle}</div>
        <p style="color:var(--text-secondary);font-size:0.94rem;">${p.summary}</p>
      </div>

      <div class="featured-metrics-panel" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));">
        ${p.metrics.map(m => `
          <div class="metric-box">
            <div class="mv">${m.v}</div>
            <div class="mk">${m.k}</div>
          </div>
        `).join("")}
      </div>

      <div>
        <div class="drawer-section-title">Problem → Solution</div>
        <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:8px;"><strong style="color:#fff;">Problem:</strong> ${p.problem}</p>
        <p style="color:var(--text-secondary);font-size:0.9rem;"><strong style="color:#fff;">Solution:</strong> ${p.solution}</p>
      </div>

      <div>
        <div class="drawer-section-title">Architecture Pipeline</div>
        <div class="arch-flow">
          ${p.architecture.map(a => `
            <div class="arch-node">
              <strong>${a.node}</strong>
              <span>${a.detail}</span>
            </div>
          `).join("")}
        </div>
      </div>

      <div>
        <div class="drawer-section-title">Engineering Highlights</div>
        <ul class="drawer-highlights">
          ${p.highlights.map(h => `<li>${h}</li>`).join("")}
        </ul>
      </div>

      ${p.codeSnippet ? `
        <div class="code-block-wrap">
          <div class="code-block-head">
            <span>${p.codeSnippet.filename}</span>
            <button type="button" class="terminal-expand-btn" id="drawer-copy-code">Copy</button>
          </div>
          <pre><code>${escapeHtml(p.codeSnippet.code)}</code></pre>
        </div>
      ` : ""}

      <div>
        <div class="drawer-section-title">Jump to Skill Constellation Node</div>
        <div class="inspector-chips">
          ${p.skillIds.map(sid => {
            const s = DATA.skills.find(x => x.id === sid);
            return s ? `<button type="button" class="mini-chip" data-jump-skill="${s.id}">◉ ${s.name}</button>` : "";
          }).join("")}
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;padding-top:6px;">
        ${p.links.github ? `<a href="${p.links.github}" target="_blank" rel="noopener" class="btn btn-primary">View Source ↗</a>` : ""}
        ${p.links.demo ? `<a href="${p.links.demo}" target="_blank" rel="noopener" class="btn btn-ghost">Live Demo ↗</a>` : ""}
      </div>
    `;

    const copyBtn = $("#drawer-copy-code", body);
    if (copyBtn) {
      copyBtn.addEventListener("click", () => copyText(p.codeSnippet.code, "Snippet copied to clipboard"));
    }

    $$("[data-jump-skill]", body).forEach(btn => {
      btn.addEventListener("click", () => {
        closeProjectDrawer();
        jumpToSkill(btn.dataset.jumpSkill);
      });
    });

    $("#drawer-backdrop").classList.add("open");
    $("#case-drawer").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeProjectDrawer() {
    $("#drawer-backdrop").classList.remove("open");
    $("#case-drawer").classList.remove("open");
    document.body.style.overflow = "";
  }

  let constellation = null;
  let skillViewMode = "graph";

  function updateSkillInspector(skillId, connectedIds) {
    const skill = DATA.skills.find(s => s.id === skillId);
    if (!skill) return;
    const cat = DATA.skillCategories.find(c => c.id === skill.category) || { label: skill.category, color: "#00f0ff" };

    $("#insp-name").textContent = skill.name;
    const catEl = $("#insp-cat");
    catEl.textContent = cat.label;
    catEl.style.color = cat.color;
    $("#insp-level-text").textContent = `${skill.level}%`;
    $("#insp-level-bar").style.width = `${skill.level}%`;
    $("#insp-desc").textContent = skill.desc;

    const linksWrap = $("#insp-links");
    linksWrap.innerHTML = connectedIds
      .map(id => DATA.skills.find(s => s.id === id))
      .filter(Boolean)
      .map(s => `<button type="button" class="mini-chip" data-focus-skill="${s.id}">${s.name}</button>`)
      .join("");

    $$("[data-focus-skill]", linksWrap).forEach(btn => {
      btn.addEventListener("click", () => {
        playTone(580, 0.035, "sine", 0.02);
        constellation?.focusNode(btn.dataset.focusSkill);
      });
    });

    const projs = DATA.projects.filter(p => p.skillIds.includes(skillId));
    const projWrap = $("#insp-projects-list");
    if (!projs.length) {
      projWrap.innerHTML = `<span style="font-size:0.78rem;color:var(--text-muted);">Core coursework / foundational mastery.</span>`;
    } else {
      projWrap.innerHTML = projs.map(p => `
        <button type="button" class="inspector-proj-btn" data-open-proj="${p.id}">
          <span>${p.title}</span>
          <span>↗</span>
        </button>
      `).join("");
      $$("[data-open-proj]", projWrap).forEach(btn => {
        btn.addEventListener("click", () => openProjectDrawer(btn.dataset.openProj));
      });
    }
  }

  function renderSkillFilters() {
    const wrap = $("#skill-filters");
    const items = [{ id: "all", label: "All Domains", color: "#ffffff" }, ...DATA.skillCategories];
    wrap.innerHTML = items.map(cat => `
      <button type="button" class="pill-filter ${cat.id === "all" ? "active" : ""}" data-cat="${cat.id}">
        <span class="cat-dot" style="background:${cat.color};box-shadow:0 0 8px ${cat.color}"></span>
        ${cat.label}
      </button>
    `).join("");

    $$(".pill-filter", wrap).forEach(btn => {
      btn.addEventListener("click", () => {
        $$(".pill-filter", wrap).forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.cat;
        playTone(500, 0.04, "sine", 0.02);
        constellation?.setCategory(cat);
        renderSkillsList(cat, $("#skill-search").value);
      });
    });
  }

  function renderSkillsList(category = "all", query = "") {
    const wrap = $("#skills-list-view");
    const q = query.trim().toLowerCase();
    const list = DATA.skills.filter(s => {
      const catOk = category === "all" || s.category === category;
      const qOk = !q || s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });

    wrap.innerHTML = list.map(s => {
      const cat = DATA.skillCategories.find(c => c.id === s.category) || { label: s.category, color: "#00f0ff" };
      return `
        <div class="skill-list-card" data-list-skill="${s.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="color:#fff;font-family:var(--font-display);">${s.name}</strong>
            <span style="font-family:var(--font-mono);font-size:0.74rem;color:${cat.color};">${s.level}%</span>
          </div>
          <div class="proficiency-bar" style="margin-bottom:8px;">
            <div class="proficiency-fill" style="width:${s.level}%;background:${cat.color};"></div>
          </div>
          <div style="font-size:0.82rem;color:var(--text-secondary);">${s.desc}</div>
        </div>
      `;
    }).join("");
  }

  function jumpToSkill(skillId) {
    if (skillViewMode !== "graph") toggleSkillView();
    $("#skills").scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
      constellation?.focusNode(skillId);
      constellation?.canvas.focus?.();
    }, 350);
  }

  function toggleSkillView() {
    const layout = $("#constellation-layout");
    const listView = $("#skills-list-view");
    const btn = $("#graph-view-btn");
    if (skillViewMode === "graph") {
      skillViewMode = "list";
      layout.classList.add("hidden");
      listView.classList.add("active");
      btn.textContent = "Graph View";
    } else {
      skillViewMode = "graph";
      layout.classList.remove("hidden");
      listView.classList.remove("active");
      btn.textContent = "List View";
      setTimeout(() => constellation?.resize(), 50);
    }
  }

  function initSkills() {
    renderSkillFilters();
    renderSkillsList();
    const canvas = $("#skill-graph-canvas");
    if (canvas && window.SkillConstellation) {
      constellation = new window.SkillConstellation(canvas, DATA, {
        onSelectNode: updateSkillInspector,
        onHoverSound: () => playTone(880, 0.025, "sine", 0.012)
      });
    }

    $("#skill-search").addEventListener("input", (e) => {
      const val = e.target.value;
      constellation?.setSearch(val);
      const activeCat = $("#skill-filters .pill-filter.active")?.dataset.cat || "all";
      renderSkillsList(activeCat, val);
    });
    $("#graph-pause-btn").addEventListener("click", (e) => {
      const paused = constellation?.togglePause();
      e.target.textContent = paused ? "Resume" : "Pause";
    });
    $("#graph-reset-btn").addEventListener("click", () => {
      constellation?.resetLayout();
      playTone(460, 0.05, "triangle", 0.025);
    });
    $("#graph-view-btn").addEventListener("click", toggleSkillView);
  }

  function renderJourney() {
    const wrap = $("#journey-timeline");
    wrap.innerHTML = DATA.journey.map(item => `
      <div class="timeline-item ${item.status === "active" ? "active" : ""}">
        <span class="timeline-dot" aria-hidden="true"></span>
        <div class="timeline-phase">${item.phase}</div>
        <h3 class="timeline-title">${item.title}</h3>
        <p class="timeline-detail">${item.detail}</p>
        <div class="project-stack">
          ${item.tags.map(t => `<span class="stack-tag">${t}</span>`).join("")}
        </div>
      </div>
    `).join("");
  }

  let matrixRaf = null;
  function startMatrixRain() {
    const overlay = $("#matrix-overlay");
    const canvas = $("#matrix-canvas");
    const ctx = canvas.getContext("2d");
    overlay.classList.add("active");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const fontSize = 15;
    const cols = Math.floor(canvas.width / fontSize);
    const drops = Array(cols).fill(1);
    const chars = "01アイウエオカキクケコサシスセソタチツテトCSE<>/{}[]";

    function draw() {
      ctx.fillStyle = "rgba(2, 6, 4, 0.08)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#00ff9d";
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(ch, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
      matrixRaf = requestAnimationFrame(draw);
    }
    if (matrixRaf) cancelAnimationFrame(matrixRaf);
    draw();
  }

  function stopMatrixRain() {
    $("#matrix-overlay").classList.remove("active");
    if (matrixRaf) { cancelAnimationFrame(matrixRaf); matrixRaf = null; }
  }

  const termHistory = [];
  let histIndex = -1;
  const knownCommands = [
    "help", "whoami", "projects", "platepulse", "superhead", "superhead-soccer", "skills", "journey",
    "neofetch", "contact", "theme", "pulse", "matrix", "clear", "ls",
    "cat", "date", "resume", "sudo", "echo"
  ];
  const terminals = [];

  function writeLine(outputEl, text, cls = "") {
    const div = document.createElement("div");
    div.className = `term-line ${cls}`;
    div.textContent = text;
    outputEl.appendChild(div);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function writeAll(text, cls = "") { terminals.forEach(t => writeLine(t.output, text, cls)); }

  function writeCommandEcho(cmd) {
    terminals.forEach(t => {
      const div = document.createElement("div");
      div.className = "term-line cmd";
      const prompt = document.createElement("span");
      prompt.className = "term-prompt";
      prompt.textContent = `${DATA.profile.handle}:~$`;
      div.appendChild(prompt);
      div.appendChild(document.createTextNode(cmd));
      t.output.appendChild(div);
      t.output.scrollTop = t.output.scrollHeight;
    });
  }

  function executeCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    termHistory.unshift(trimmed);
    histIndex = -1;
    writeCommandEcho(trimmed);
    playTone(420, 0.03, "square", 0.015);

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const argStr = args.join(" ");

    switch (cmd) {
      case "help":
        writeAll("AVAILABLE COMMANDS:", "accent");
        writeAll("  whoami          → Profile, goal & hobbies");
        writeAll("  projects        → List builds (PlatePulse & SuperHead Soccer)");
        writeAll("  platepulse      → Open flagship PlatePulse case study");
        writeAll("  superhead       → Open SuperHead Soccer case study");
        writeAll("  skills          → Jump to Skill Constellation graph");
        writeAll("  journey         → Show Education & B.Tech timeline");
        writeAll("  neofetch        → System specs & stack summary");
        writeAll("  contact         → Display email & links");
        writeAll("  theme <name>    → cyan | emerald | amber | violet");
        writeAll("  pulse           → Fire synaptic wave on background canvas");
        writeAll("  matrix          → Enter Matrix rain mode");
        writeAll("  ls / cat <id>   → Browse portfolio files");
        writeAll("  clear           → Clear terminal output");
        break;
      case "whoami":
        writeAll(`${DATA.profile.name} — ${DATA.profile.badge}`, "accent");
        writeAll(DATA.profile.bio);
        if (DATA.profile.careerGoal) writeAll(`Goal: ${DATA.profile.careerGoal}`, "muted");
        if (DATA.profile.hobbies?.length) writeAll(`Hobbies: ${DATA.profile.hobbies.join(" · ")}`, "muted");
        writeAll(`Status: ${DATA.profile.availability}`, "success");
        break;
      case "ls":
        writeAll("about.txt   platepulse/   superhead-soccer/   skills.graph   education.log   contact.card", "success");
        break;
      case "cat": {
        const target = (args[0] || "").toLowerCase().replace(/\.[^/.]+$/, "").replace("/", "");
        if (!target) writeAll("usage: cat <platepulse | superhead-soccer | about | contact>", "warn");
        else if (target === "about") executeCommand("whoami");
        else if (target === "contact") executeCommand("contact");
        else {
          const resolvedId = (target === "superhead" || target === "soccer") ? "superhead-soccer" : target;
          const proj = DATA.projects.find(p => p.id === resolvedId);
          if (proj) {
            writeAll(`[${proj.title}] ${proj.subtitle}`, "accent");
            writeAll(proj.summary);
            writeAll(`Stack: ${proj.stack.join(" · ")}`, "success");
            openProjectDrawer(proj.id);
          } else writeAll(`cat: ${argStr}: No such file or project`, "err");
        }
        break;
      }
      case "projects":
        writeAll("FEATURED PROJECTS:", "accent");
        DATA.projects.forEach((p, i) => writeAll(`  [${i + 1}] ${p.title.padEnd(26)} (${p.year}) — ${p.category.join(", ")}`));
        writeAll("Tip: run 'platepulse' or 'superhead' to open its case study drawer.", "muted");
        $("#projects").scrollIntoView({ behavior: "smooth" });
        break;
      case "platepulse":
        writeAll("Opening PlatePulse case-study drawer...", "success");
        writeAll("Zero-dep Python 3.13 + SQLite WAL + AI Matching Agent + Bilingual PWA", "muted");
        openProjectDrawer("platepulse");
        break;
      case "superhead":
      case "superhead-soccer":
      case "soccer":
        writeAll("Opening SuperHead Soccer case-study drawer...", "success");
        writeAll("HTML5 Canvas2D + 15 Superpowers + Predictive AI + Web Audio SFX", "muted");
        openProjectDrawer("superhead-soccer");
        break;
      case "skills":
        writeAll("Navigating to interactive Skill Constellation graph...", "success");
        $("#skills").scrollIntoView({ behavior: "smooth" });
        break;
      case "journey":
        DATA.journey.forEach(j => writeAll(`${j.phase}  →  ${j.title}`, j.status === "active" ? "success" : "accent"));
        $("#journey").scrollIntoView({ behavior: "smooth" });
        break;
      case "neofetch":
        writeAll("   ___  ___", "accent");
        writeAll("  |   \\| _ )   user     : " + DATA.profile.name, "accent");
        writeAll("  | |) | _ \\   degree   : B.Tech CSE (Year 3)", "accent");
        writeAll("  |___/|___/   builds   : PlatePulse · SuperHead Soccer", "success");
        writeAll("               stack    : Py · C · JS · HTML/CSS", "success");
        writeAll("               from     : Mhow, M.P., India", "success");
        break;
      case "contact":
        writeAll(`Email    : ${DATA.profile.email}`, "accent");
        if (DATA.profile.socials.github) writeAll(`GitHub   : ${DATA.profile.socials.github}`);
        if (DATA.profile.socials.website) writeAll(`Site     : ${DATA.profile.socials.website}`);
        if (DATA.profile.socials.linkedin) writeAll(`LinkedIn : ${DATA.profile.socials.linkedin}`);
        $("#contact").scrollIntoView({ behavior: "smooth" });
        break;
      case "resume":
        writeAll("Resume link: " + (DATA.profile.resumeUrl || "#contact"), "accent");
        writeAll("Tip: drop resume.pdf into portfolio/ and update data.js.", "muted");
        break;
      case "theme": {
        const requested = (args[0] || "").toLowerCase();
        const found = DATA.themes.find(t => t.id === requested);
        if (found) {
          applyTheme(found.id);
          writeAll(`Theme switched to ${found.name}.`, "success");
        } else {
          const idx = DATA.themes.findIndex(t => t.id === currentThemeId);
          const next = DATA.themes[(idx + 1) % DATA.themes.length];
          applyTheme(next.id);
          writeAll(`Theme cycled → ${next.name} (options: cyan, emerald, amber, violet)`, "success");
        }
        break;
      }
      case "pulse":
        window.NEURAL_BG?.burst();
        writeAll("Synaptic shockwave dispatched to neural canvas.", "success");
        break;
      case "matrix":
        writeAll("Wake up, Neo...", "success");
        setTimeout(startMatrixRain, 180);
        break;
      case "date": writeAll(new Date().toString(), "muted"); break;
      case "echo": writeAll(argStr); break;
      case "sudo": writeAll("Nice try 😉 — recruiter privileges already granted!", "warn"); break;
      case "clear": terminals.forEach(t => { t.output.innerHTML = ""; }); break;
      default: writeAll(`zsh: command not found: ${cmd} — try 'help'`, "err"); break;
    }
  }

  function initTerminals() {
    const heroOut = $("#hero-term-output");
    const heroIn = $("#hero-term-input");
    const heroForm = $("#hero-term-form");
    const modalOut = $("#modal-term-output");
    const modalIn = $("#modal-term-input");
    const modalForm = $("#modal-term-form");

    terminals.push({ output: heroOut, input: heroIn });
    terminals.push({ output: modalOut, input: modalIn });

    const bootLines = [
      ["[BOOT] Initializing Daksh Bisht portfolio kernel v2.0...", "muted"],
      ["[OK]   Loaded builds: PlatePulse & SuperHead Soccer", "success"],
      ["[OK]   Skill Constellation physics engine online (19 nodes)", "success"],
      ["Type 'help' or click a chip below to explore.", "accent"]
    ];
    bootLines.forEach(([txt, cls], i) => setTimeout(() => writeAll(txt, cls), 120 * i));

    function bindForm(form, input) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = input.value;
        input.value = "";
        executeCommand(val);
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp") {
          e.preventDefault();
          if (histIndex < termHistory.length - 1) { histIndex++; input.value = termHistory[histIndex]; }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (histIndex > 0) { histIndex--; input.value = termHistory[histIndex]; }
          else { histIndex = -1; input.value = ""; }
        } else if (e.key === "Tab") {
          e.preventDefault();
          const prefix = input.value.trim().toLowerCase();
          if (!prefix) return;
          const match = knownCommands.find(c => c.startsWith(prefix));
          if (match) input.value = match;
        }
      });
    }

    bindForm(heroForm, heroIn);
    bindForm(modalForm, modalIn);
    heroOut.addEventListener("click", () => heroIn.focus());
    modalOut.addEventListener("click", () => modalIn.focus());
    $$(".term-chip").forEach(chip => chip.addEventListener("click", () => executeCommand(chip.dataset.cmd)));

    const openModalTerm = () => {
      $("#modal-terminal-backdrop").classList.add("open");
      setTimeout(() => modalIn.focus(), 60);
    };
    const closeModalTerm = () => $("#modal-terminal-backdrop").classList.remove("open");

    $("#expand-term-btn").addEventListener("click", openModalTerm);
    $("#hero-term-btn").addEventListener("click", openModalTerm);
    $("#mobile-open-term").addEventListener("click", (e) => {
      e.preventDefault();
      $("#mobile-menu").classList.remove("open");
      openModalTerm();
    });
    $("#close-modal-term-btn").addEventListener("click", closeModalTerm);
    $("#modal-terminal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "modal-terminal-backdrop") closeModalTerm();
    });

    window.PORTFOLIO_CLI = { openModalTerm, executeCommand };
  }

  function buildPaletteItems() {
    const items = [
      { label: "Go to Top / Hero", cat: "NAV", run: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
      { label: "Jump to Skill Constellation", cat: "NAV", run: () => $("#skills").scrollIntoView({ behavior: "smooth" }) },
      { label: "Jump to Featured Projects", cat: "NAV", run: () => $("#projects").scrollIntoView({ behavior: "smooth" }) },
      { label: "Jump to Academic Journey", cat: "NAV", run: () => $("#journey").scrollIntoView({ behavior: "smooth" }) },
      { label: "Jump to Contact", cat: "NAV", run: () => $("#contact").scrollIntoView({ behavior: "smooth" }) },
      { label: "Open Fullscreen CLI Terminal", cat: "TOOL", run: () => window.PORTFOLIO_CLI?.openModalTerm() },
      { label: "Trigger Matrix Rain Easter Egg", cat: "FX", run: () => startMatrixRain() },
      { label: "Fire Neural Canvas Shockwave", cat: "FX", run: () => window.NEURAL_BG?.burst() },
      { label: "Copy Email Address", cat: "ACTION", run: () => copyText(DATA.profile.email, `Copied: ${DATA.profile.email}`) }
    ];
    DATA.projects.forEach(p => items.push({ label: `Open Project: ${p.title}`, cat: "PROJECT", run: () => openProjectDrawer(p.id) }));
    DATA.themes.forEach(t => items.push({ label: `Theme: ${t.name}`, cat: "THEME", run: () => applyTheme(t.id) }));
    DATA.skills.forEach(s => items.push({ label: `Focus Skill: ${s.name}`, cat: "SKILL", run: () => jumpToSkill(s.id) }));
    return items;
  }

  let paletteIdx = 0;
  let paletteFiltered = [];
  let allPaletteItems = [];

  function renderPaletteList(query = "") {
    const q = query.trim().toLowerCase();
    paletteFiltered = allPaletteItems.filter(it => !q || it.label.toLowerCase().includes(q) || it.cat.toLowerCase().includes(q));
    if (paletteIdx >= paletteFiltered.length) paletteIdx = 0;

    const list = $("#palette-list");
    if (!paletteFiltered.length) {
      list.innerHTML = `<div style="padding:18px;text-align:center;font-family:var(--font-mono);font-size:0.8rem;color:var(--text-muted);">No matching commands.</div>`;
      return;
    }
    list.innerHTML = paletteFiltered.map((it, i) => `
      <div class="palette-item ${i === paletteIdx ? "selected" : ""}" data-pi="${i}">
        <span>${it.label}</span>
        <span class="p-cat">${it.cat}</span>
      </div>
    `).join("");
    $$(".palette-item", list).forEach(el => el.addEventListener("click", () => runPaletteItem(Number(el.dataset.pi))));
  }

  function runPaletteItem(idx) {
    const item = paletteFiltered[idx];
    if (!item) return;
    closePalette();
    playTone(680, 0.05, "triangle", 0.025);
    item.run();
  }

  function openPalette() {
    allPaletteItems = buildPaletteItems();
    paletteIdx = 0;
    const input = $("#palette-input");
    input.value = "";
    renderPaletteList("");
    $("#palette-backdrop").classList.add("open");
    setTimeout(() => input.focus(), 40);
  }
  function closePalette() { $("#palette-backdrop").classList.remove("open"); }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
    } else fallbackCopy(text, successMsg);
  }
  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showToast(successMsg); } catch {}
    ta.remove();
  }
  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function initContact() {
    $("#copy-email-btn").addEventListener("click", () => copyText(DATA.profile.email, `Email copied: ${DATA.profile.email}`));
    const getFormatted = () => {
      const name = $("#c-name").value.trim() || "Someone";
      const email = $("#c-email").value.trim() || "no-reply";
      const msg = $("#c-msg").value.trim() || "(no message)";
      return { name, email, msg, subject: `Portfolio Inquiry from ${name}`, body: `Hi ${DATA.profile.name},\n\n${msg}\n\n— ${name} (${email})` };
    };
    $("#copy-draft-btn").addEventListener("click", () => {
      const d = getFormatted();
      copyText(`To: ${DATA.profile.email}\nSubject: ${d.subject}\n\n${d.body}`, "Formatted draft copied!");
    });
    $("#contact-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const d = getFormatted();
      const status = $("#contact-status");
      status.textContent = "> Preparing encrypted mailto dispatch...";
      playTone(720, 0.06, "triangle", 0.025);
      window.location.href = `mailto:${encodeURIComponent(DATA.profile.email)}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;
      setTimeout(() => { status.textContent = `> Draft handed off to your mail app (${DATA.profile.email}).`; }, 300);
    });
  }

  function initScrollFX() {
    const nav = $("#hud-nav");
    window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 24), { passive: true });

    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add("in-view"); });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(el => revealObs.observe(el));

    const sections = ["skills", "projects", "journey", "contact"].map(id => document.getElementById(id)).filter(Boolean);
    const links = $$("#nav-links a");
    const updateSpy = () => {
      const scrollPos = window.scrollY + 220;
      let activeId = "";
      for (const sec of sections) { if (scrollPos >= sec.offsetTop) activeId = sec.id; }
      links.forEach(a => a.classList.toggle("active", a.dataset.nav === activeId));
    };
    window.addEventListener("scroll", updateSpy, { passive: true });
    updateSpy();
  }

  function initControls() {
    $("#scanline-toggle").addEventListener("click", (e) => {
      const off = document.body.classList.toggle("no-scanlines");
      e.currentTarget.classList.toggle("active", !off);
      showToast(off ? "CRT scanlines disabled" : "CRT scanlines enabled");
    });
    $("#sound-toggle").addEventListener("click", (e) => {
      soundEnabled = !soundEnabled;
      $("#sound-icon-off").style.display = soundEnabled ? "none" : "block";
      $("#sound-icon-on").style.display = soundEnabled ? "block" : "none";
      e.currentTarget.classList.toggle("active", soundEnabled);
      if (soundEnabled) playTone(660, 0.08, "triangle", 0.04);
      showToast(soundEnabled ? "UI synth sound ON" : "UI synth sound OFF");
    });
    $("#open-palette-btn").addEventListener("click", openPalette);
    $("#palette-backdrop").addEventListener("click", (e) => { if (e.target.id === "palette-backdrop") closePalette(); });
    $("#palette-input").addEventListener("input", (e) => { paletteIdx = 0; renderPaletteList(e.target.value); });
    $("#palette-input").addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); paletteIdx = (paletteIdx + 1) % Math.max(1, paletteFiltered.length); renderPaletteList(e.target.value); }
      else if (e.key === "ArrowUp") { e.preventDefault(); paletteIdx = (paletteIdx - 1 + paletteFiltered.length) % Math.max(1, paletteFiltered.length); renderPaletteList(e.target.value); }
      else if (e.key === "Enter") { e.preventDefault(); runPaletteItem(paletteIdx); }
    });
    $("#drawer-close-btn").addEventListener("click", closeProjectDrawer);
    $("#drawer-backdrop").addEventListener("click", closeProjectDrawer);
    $("#matrix-overlay").addEventListener("click", stopMatrixRain);

    const mobileToggle = $("#mobile-toggle");
    const mobileMenu = $("#mobile-menu");
    mobileToggle.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      mobileToggle.setAttribute("aria-expanded", String(open));
    });
    $$("#mobile-menu a").forEach(a => a.addEventListener("click", () => mobileMenu.classList.remove("open")));

    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if ($("#palette-backdrop").classList.contains("open")) closePalette();
        else openPalette();
      } else if (e.key === "Escape") {
        stopMatrixRain();
        closePalette();
        closeProjectDrawer();
        $("#modal-terminal-backdrop").classList.remove("open");
      }
    });
  }

  renderThemeSwatches();
  hydrateProfile();
  startClock();
  scrambleText($("#hero-name"), DATA.profile.name, 850);
  startRoleRotator();
  renderStats();
  renderProjectFilters();
  renderProjects();
  initSkills();
  renderJourney();
  initTerminals();
  initContact();
  initScrollFX();
  initControls();
})();
