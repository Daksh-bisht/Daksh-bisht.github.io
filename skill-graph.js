/**
 * ============================================================================
 *  INTERACTIVE SKILL CONSTELLATION (FORCE-DIRECTED GRAPH ENGINE)
 *  Physics: Coulomb repulsion + Hooke spring edges + center gravity + inertia
 *  UX: Drag nodes, hover spotlight, search highlight, animated signal packets
 * ============================================================================
 */
class SkillConstellation {
  constructor(canvas, data, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.data = data;
    this.onSelectNode = callbacks.onSelectNode || (() => {});
    this.onHoverSound = callbacks.onHoverSound || (() => {});

    this.catMap = new Map(data.skillCategories.map(c => [c.id, c]));
    this.nodes = [];
    this.nodeMap = new Map();
    this.edges = [];
    this.packets = [];

    this.width = 760;
    this.height = 540;
    this.dpr = 1;
    this.paused = false;
    this.activeCategory = "all";
    this.searchQuery = "";
    this.hoveredId = null;
    this.selectedId = "python";
    this.dragNode = null;
    this.dragMoved = false;
    this.pointer = { x: 0, y: 0 };
    this.rafId = null;
    this.time = 0;

    this._initGraph();
    this._bindEvents();
    this.resize();
    this.onSelectNode(this.selectedId, this._getConnectedIds(this.selectedId));
    this._loop();
  }

  _initGraph() {
    const count = this.data.skills.length;
    this.nodes = this.data.skills.map((skill, idx) => {
      const cat = this.catMap.get(skill.category) || { color: "#00f0ff", label: skill.category };
      const angle = (idx / count) * Math.PI * 2;
      const radiusDist = skill.ring === 0 ? 15 : skill.ring === 1 ? 135 : 225;
      return {
        ...skill,
        color: cat.color,
        catLabel: cat.label,
        x: Math.cos(angle) * radiusDist,
        y: Math.sin(angle) * radiusDist,
        vx: 0,
        vy: 0,
        radius: 11 + ((skill.level - 65) / 35) * 11
      };
    });

    this.nodeMap = new Map(this.nodes.map(n => [n.id, n]));
    this.edges = this.data.skillLinks
      .map(([a, b]) => {
        const na = this.nodeMap.get(a);
        const nb = this.nodeMap.get(b);
        return na && nb ? { a: na, b: nb } : null;
      })
      .filter(Boolean);

    this.packets = this.edges
      .filter((_, i) => i % 2 === 0)
      .map(edge => ({
        edge,
        t: Math.random(),
        speed: 0.0026 + Math.random() * 0.0038,
        dir: Math.random() > 0.5 ? 1 : -1
      }));
  }

  resetLayout() {
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const scale = Math.min(this.width, this.height) / 540;
    const count = this.nodes.length;

    this.nodes.forEach((n, idx) => {
      const angle = (idx / count) * Math.PI * 2;
      const dist = (n.ring === 0 ? 10 : n.ring === 1 ? 128 : 205) * scale;
      n.x = cx + Math.cos(angle) * dist;
      n.y = cy + Math.sin(angle) * dist;
      n.vx = (Math.random() - 0.5) * 1.2;
      n.vy = (Math.random() - 0.5) * 1.2;
    });
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const first = !this._sized;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (first) {
      this._sized = true;
      this.resetLayout();
    } else {
      for (const n of this.nodes) {
        n.x = Math.min(this.width - 42, Math.max(42, n.x));
        n.y = Math.min(this.height - 42, Math.max(42, n.y));
      }
    }
  }

  setCategory(category) {
    this.activeCategory = category;
  }

  setSearch(query) {
    this.searchQuery = query.trim().toLowerCase();
    if (this.searchQuery) {
      const match = this.nodes.find(n => n.name.toLowerCase().includes(this.searchQuery));
      if (match) this.focusNode(match.id);
    }
  }

  togglePause() {
    this.paused = !this.paused;
    return this.paused;
  }

  focusNode(id) {
    const node = this.nodeMap.get(id);
    if (!node) return;
    this.selectedId = id;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    node.vx += (cx - node.x) * 0.035;
    node.vy += (cy - node.y) * 0.035;
    this.onSelectNode(id, this._getConnectedIds(id));
  }

  _getConnectedIds(id) {
    const set = new Set();
    for (const e of this.edges) {
      if (e.a.id === id) set.add(e.b.id);
      if (e.b.id === id) set.add(e.a.id);
    }
    return Array.from(set);
  }

  _isNodeMatching(n) {
    const catOk = this.activeCategory === "all" || n.category === this.activeCategory;
    const qOk = !this.searchQuery ||
      n.name.toLowerCase().includes(this.searchQuery) ||
      n.catLabel.toLowerCase().includes(this.searchQuery);
    return catOk && qOk;
  }

  _hitTest(x, y) {
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const n = this.nodes[i];
      if (Math.hypot(x - n.x, y - n.y) <= n.radius + 9) {
        return n;
      }
    }
    return null;
  }

  _getCanvasPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  _bindEvents() {
    this.canvas.addEventListener("pointerdown", (e) => {
      const pos = this._getCanvasPos(e);
      const hit = this._hitTest(pos.x, pos.y);
      if (hit) {
        this.dragNode = hit;
        this.dragMoved = false;
        this.canvas.setPointerCapture(e.pointerId);
      }
    });

    this.canvas.addEventListener("pointermove", (e) => {
      const pos = this._getCanvasPos(e);
      this.pointer = pos;

      if (this.dragNode) {
        const dx = pos.x - this.dragNode.x;
        const dy = pos.y - this.dragNode.y;
        if (Math.hypot(dx, dy) > 2) this.dragMoved = true;
        this.dragNode.x = Math.min(this.width - 36, Math.max(36, pos.x));
        this.dragNode.y = Math.min(this.height - 36, Math.max(36, pos.y));
        this.dragNode.vx = 0;
        this.dragNode.vy = 0;
        this.canvas.style.cursor = "grabbing";
        return;
      }

      const hit = this._hitTest(pos.x, pos.y);
      const prev = this.hoveredId;
      this.hoveredId = hit ? hit.id : null;
      this.canvas.style.cursor = hit ? "pointer" : "grab";
      if (this.hoveredId && this.hoveredId !== prev) {
        this.onHoverSound();
      }
    });

    const release = () => {
      if (this.dragNode && !this.dragMoved) {
        this.focusNode(this.dragNode.id);
      }
      this.dragNode = null;
      this.canvas.style.cursor = this.hoveredId ? "pointer" : "grab";
    };
    this.canvas.addEventListener("pointerup", release);
    this.canvas.addEventListener("pointercancel", release);
    this.canvas.addEventListener("pointerleave", () => {
      this.hoveredId = null;
    });

    if (typeof ResizeObserver !== "undefined") {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this.canvas.parentElement);
    } else {
      window.addEventListener("resize", () => this.resize());
    }
  }

  _stepPhysics() {
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    const nLen = this.nodes.length;

    for (let i = 0; i < nLen; i++) {
      const a = this.nodes[i];
      for (let j = i + 1; j < nLen; j++) {
        const b = this.nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy) || 0.1;
        const minSpace = a.radius + b.radius + 54;
        if (dist < 240) {
          const force = (minSpace * 34) / (dist * dist + 140);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          a.vx -= fx;
          a.vy -= fy;
          b.vx += fx;
          b.vy += fy;
        }
      }
    }

    const idealLen = Math.min(138, Math.max(92, Math.min(this.width, this.height) * 0.24));
    for (const e of this.edges) {
      const dx = e.b.x - e.a.x;
      const dy = e.b.y - e.a.y;
      const dist = Math.hypot(dx, dy) || 0.1;
      const diff = (dist - idealLen) * 0.0085;
      const fx = (dx / dist) * diff;
      const fy = (dy / dist) * diff;
      e.a.vx += fx;
      e.a.vy += fy;
      e.b.vx -= fx;
      e.b.vy -= fy;
    }

    for (const n of this.nodes) {
      if (n === this.dragNode) continue;
      const gravity = n.ring === 0 ? 0.015 : 0.0062;
      n.vx += (cx - n.x) * gravity;
      n.vy += (cy - n.y) * gravity;

      n.vx += Math.sin(this.time * 0.9 + n.x * 0.02) * 0.012;
      n.vy += Math.cos(this.time * 0.8 + n.y * 0.02) * 0.012;

      n.vx *= 0.86;
      n.vy *= 0.86;

      n.x += n.vx;
      n.y += n.vy;

      const padX = 48;
      const padY = 40;
      if (n.x < padX) { n.x = padX; n.vx *= -0.45; }
      if (n.x > this.width - padX) { n.x = this.width - padX; n.vx *= -0.45; }
      if (n.y < padY) { n.y = padY; n.vx *= -0.45; }
      if (n.y > this.height - padY) { n.y = this.height - padY; n.vy *= -0.45; }
    }

    for (const p of this.packets) {
      p.t += p.speed * p.dir;
      if (p.t > 1) { p.t = 1; p.dir = -1; }
      if (p.t < 0) { p.t = 0; p.dir = 1; }
    }
  }

  _draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 8]);
    [95, 185, 275].forEach(r => {
      if (r < Math.max(this.width, this.height) * 0.52) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    ctx.restore();

    const activeId = this.hoveredId || this.selectedId;
    const neighbors = activeId ? new Set(this._getConnectedIds(activeId)) : new Set();

    for (const e of this.edges) {
      const aMatch = this._isNodeMatching(e.a);
      const bMatch = this._isNodeMatching(e.b);
      const touchesActive = activeId && (e.a.id === activeId || e.b.id === activeId);

      let alpha = 0.16;
      let width = 1;
      let color = "#94a3b8";

      if (touchesActive) {
        alpha = 0.72;
        width = 1.9;
        color = e.a.id === activeId ? e.a.color : e.b.color;
      } else if (!aMatch || !bMatch) {
        alpha = 0.05;
      }

      ctx.beginPath();
      ctx.moveTo(e.a.x, e.a.y);
      ctx.lineTo(e.b.x, e.b.y);
      ctx.strokeStyle = this._hexWithAlpha(color, alpha);
      ctx.lineWidth = width;
      ctx.stroke();
    }

    for (const p of this.packets) {
      const { a, b } = p.edge;
      const touchesActive = activeId && (a.id === activeId || b.id === activeId);
      if (!touchesActive && !(this._isNodeMatching(a) && this._isNodeMatching(b))) continue;
      const px = a.x + (b.x - a.x) * p.t;
      const py = a.y + (b.y - a.y) * p.t;
      ctx.beginPath();
      ctx.arc(px, py, touchesActive ? 2.8 : 1.7, 0, Math.PI * 2);
      ctx.fillStyle = touchesActive ? "#ffffff" : this._hexWithAlpha(a.color, 0.75);
      ctx.fill();
    }

    for (const n of this.nodes) {
      const isSelected = n.id === this.selectedId;
      const isHovered = n.id === this.hoveredId;
      const isNeighbor = neighbors.has(n.id);
      const matchesFilter = this._isNodeMatching(n);
      const highlighted = isSelected || isHovered || isNeighbor;

      const nodeAlpha = matchesFilter
        ? (activeId && !highlighted ? 0.34 : 1)
        : 0.14;

      const r = n.radius + (isHovered ? 4 : isSelected ? 2.5 : 0);

      if (isSelected || isHovered) {
        const pulse = 1 + Math.sin(this.time * 4) * 0.12;
        const grad = ctx.createRadialGradient(n.x, n.y, r * 0.4, n.x, n.y, r * 2.5 * pulse);
        grad.addColorStop(0, this._hexWithAlpha(n.color, 0.42));
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 2.5 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = isSelected || isHovered
        ? this._hexWithAlpha(n.color, 0.28)
        : "rgba(9, 14, 24, 0.9)";
      ctx.globalAlpha = nodeAlpha;
      ctx.fill();

      ctx.lineWidth = isSelected || isHovered ? 2.6 : 1.7;
      ctx.strokeStyle = n.color;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(n.x, n.y, Math.max(3, r * 0.28), 0, Math.PI * 2);
      ctx.fillStyle = isSelected || isHovered ? "#fff" : n.color;
      ctx.fill();

      const fontSize = isSelected || isHovered ? 12.5 : 11;
      ctx.font = `${isSelected || isHovered ? 700 : 500} ${fontSize}px 'JetBrains Mono', Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const labelY = n.y + r + 6;
      const metrics = ctx.measureText(n.name);
      const pw = metrics.width + 10;
      ctx.fillStyle = "rgba(5, 8, 15, 0.78)";
      ctx.fillRect(n.x - pw / 2, labelY - 2, pw, fontSize + 5);

      ctx.fillStyle = isSelected || isHovered ? "#ffffff" : "#d8e6f7";
      ctx.fillText(n.name, n.x, labelY);
      ctx.globalAlpha = 1;
    }
  }

  _hexWithAlpha(hex, alpha) {
    if (!hex.startsWith("#")) return hex;
    const h = hex.replace("#", "");
    const num = parseInt(h, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  _loop() {
    this.time += 0.016;
    if (!this.paused) {
      this._stepPhysics();
    }
    this._draw();
    this.rafId = requestAnimationFrame(() => this._loop());
  }
}

window.SkillConstellation = SkillConstellation;
