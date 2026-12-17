/*
 * Red Mesh Card: the AiMesh network of an ASUS router, from the AsusRouter integration.
 * https://github.com/DIAZGZA/HA-Red-Mesh
 */
const VERSION = "0.1.0";

const TEXT = {
  es: {
    title: "Red mesh",
    nodes: (on, all) => `${on} de ${all} nodos en línea`,
    devices: (n) => `${n} aparato${n === 1 ? "" : "s"}`,
    router: "Router principal",
    node: "Nodo",
    offline: "Sin conexión",
    since: "desde",
    wired: "Cable",
    wireless: "Wifi",
    unknown: "Sin datos",
    dwb: "Wifi dedicado",
    tips: "Consejos",
    allGood: "Todo en orden: todos los nodos responden y se unen bien.",
    noData: "No encuentro nodos AiMesh. Instala la integración AsusRouter y comprueba que el router está en modo router.",
    noRssi: "Para ver la señal de cada aparato, activa su rastreador en la integración AsusRouter.",
    noClients: "Ningún aparato conectado a este nodo.",
    guest: "invitados",
    today: "Hoy",
    roaming: "Nodos por los que ha pasado hoy",
    loading: "Cargando…",
    noRoaming: "Hoy no ha cambiado de nodo.",
    close: "Cerrar",
    tipNever: (n) => `Home Assistant nunca ha visto conectado <b>${n}</b>. Mira si aparece en AiMesh, en la web del router.`,
    tipOffline: (n, t) => `<b>${n}</b> no responde${t ? ` desde las ${t}` : ""}. Comprueba que está enchufado.`,
    tipWeak: (n, r, p) => `<b>${n}</b> se une con señal débil (${r} dBm). Acércalo${p ? ` a <b>${p}</b>` : ""} o únelo por cable.`,
    tip24: (n) => `<b>${n}</b> se une por 2,4 GHz, la banda más lenta. Acércalo a otro nodo o únelo por cable.`,
    tipHops: (n, p) => `<b>${n}</b> llega a Internet a través de <b>${p}</b>. Cada salto por wifi reduce la velocidad: si puedes, únelo por cable.`,
    tipClient: (c, n, r) => `<b>${c}</b> tiene señal débil en <b>${n}</b> (${r} dBm).`,
    weak: "débil",
    fair: "regular",
    good: "buena",
    signal: "Señal",
    band: "Banda",
    speed: "Velocidad",
  },
  en: {
    title: "Mesh network",
    nodes: (on, all) => `${on} of ${all} nodes online`,
    devices: (n) => `${n} device${n === 1 ? "" : "s"}`,
    router: "Main router",
    node: "Node",
    offline: "Offline",
    since: "since",
    wired: "Cable",
    wireless: "Wi-Fi",
    unknown: "No data",
    dwb: "Dedicated Wi-Fi",
    tips: "Tips",
    allGood: "All good: every node answers and has a good link.",
    noData: "No AiMesh nodes found. Install the AsusRouter integration and check that the router is in router mode.",
    noRssi: "To see the signal of each device, enable its tracker in the AsusRouter integration.",
    noClients: "No devices on this node.",
    guest: "guest",
    today: "Today",
    roaming: "Nodes it has used today",
    loading: "Loading…",
    noRoaming: "It has not changed node today.",
    close: "Close",
    tipNever: (n) => `Home Assistant has never seen <b>${n}</b> online. Check whether it appears in AiMesh, on the router web page.`,
    tipOffline: (n, t) => `<b>${n}</b> is not answering${t ? ` since ${t}` : ""}. Check that it is plugged in.`,
    tipWeak: (n, r, p) => `<b>${n}</b> has a weak link (${r} dBm). Move it closer${p ? ` to <b>${p}</b>` : ""} or use a cable.`,
    tip24: (n) => `<b>${n}</b> links over 2.4 GHz, the slowest band. Move it closer to another node or use a cable.`,
    tipHops: (n, p) => `<b>${n}</b> reaches the Internet through <b>${p}</b>. Each Wi-Fi hop lowers the speed: use a cable if you can.`,
    tipClient: (c, n, r) => `<b>${c}</b> has a weak signal on <b>${n}</b> (${r} dBm).`,
    weak: "weak",
    fair: "fair",
    good: "good",
    signal: "Signal",
    band: "Band",
    speed: "Speed",
  },
};

// The integration may give "2ghz" or "ConnectionType.WLAN_2G".
const LINKS = { WIRED: "wired", WLAN_2G: "2ghz", WLAN_5G: "5ghz", WLAN_5G2: "5ghz2", WLAN_6G: "6ghz", DISCONNECTED: "" };
const link = (v) => {
  const s = String(v ?? "");
  const m = s.match(/^ConnectionType\.(\w+)$/);
  return m ? LINKS[m[1]] ?? m[1].toLowerCase() : s.toLowerCase();
};

const BANDS = { "2ghz": "2,4 GHz", "5ghz": "5 GHz", "5ghz2": "5 GHz-2", "6ghz": "6 GHz" };

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const mac = (v) => {
  const hex = String(v || "").toLowerCase().replace(/[^0-9a-f]/g, "");
  return hex.length === 12 ? hex.match(/../g).join(":") : "";
};
// Without the first byte: the Wi-Fi radios of a node often change it (02:1a:… → 1a:1a:…).
const macNumber = (m) => (m ? parseInt(m.replace(/:/g, "").slice(2), 16) : NaN);

// The integration gives a parent by the MAC of its Wi-Fi radio, which is
// near the MAC of the node itself. A client may also be given by a radio MAC.
const nearest = (target, nodes, limit = 16) => {
  const n = macNumber(target);
  let best = null;
  let gap = Infinity;
  for (const node of nodes) {
    if (node.mac === target) return node;
    const d = Math.abs(macNumber(node.mac) - n);
    if (d < gap) [best, gap] = [node, d];
  }
  return gap <= limit ? best : null;
};

const quality = (rssi, weak = -70) => (rssi == null ? "unknown" : rssi >= weak + 5 ? "good" : rssi >= weak ? "fair" : "weak");
const clientQuality = (rssi, weak = -75) => (rssi == null ? "unknown" : rssi >= weak + 8 ? "good" : rssi >= weak ? "fair" : "weak");

const DEFAULTS = {
  show_guests: true,
  show_tips: true,
  show_ip: true,
  show_clients: true,
  sort_clients: "signal",
  weak_signal: -75,
  weak_link: -70,
  hide_never_seen: false,
  max_tips: 6,
};

class RedMeshCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("red-mesh-card-editor");
  }

  static getStubConfig() {
    return {};
  }

  setConfig(config) {
    this._config = { ...DEFAULTS, ...(config || {}) };
    this._key = null;
    if (this._hass) this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() {
    return 6;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  get _t() {
    const lang = (this._hass?.locale?.language || this._hass?.language || "es").slice(0, 2);
    return TEXT[lang] || TEXT.es;
  }

  _time(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    const lang = this._hass?.locale?.language || "es";
    const today = new Date().toDateString() === d.toDateString();
    return d.toLocaleString(lang, today ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  // ── data ──
  _read() {
    const states = this._hass.states;
    const names = Object.fromEntries(Object.entries(this._config.names || {}).map(([k, v]) => [mac(k), v]));
    const nodes = [];
    for (const [id, st] of Object.entries(states)) {
      const a = st.attributes;
      if (!id.startsWith("binary_sensor.")) continue;
      // Each node is a connectivity sensor named "AiMesh <model> (<MAC>)".
      const named = (a.friendly_name || "").match(/AiMesh\s+(\S+)\s+\(((?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2})\)/i);
      if (!a.product_id && !named) continue;
      const m = mac(a.mac || named?.[2]);
      if (!m) continue;
      const parent = a.parent || {};
      nodes.push({
        id,
        mac: m,
        name: names[m] || a.alias || a.model || named?.[1] || m,
        model: a.model || named?.[1] || "",
        ip: a.ip || "",
        online: st.state === "on",
        changed: st.last_changed,
        seen: !!a.product_id,
        router: a.type === "router" || a.level === 0,
        level: Number(a.level) || 0,
        connection: link(parent.connection) || (a.type === "router" ? "wired" : ""),
        parentMac: mac(parent.mac),
        rssi: parent.rssi == null || parent.rssi === "" ? null : Number(parent.rssi),
        clients: [],
        children: [],
      });
    }
    if (this._config.hide_never_seen) nodes.splice(0, nodes.length, ...nodes.filter((n) => n.seen || n.online));
    if (!nodes.length) return { nodes, clients: [] };

    let source = this._config.devices_entity && states[this._config.devices_entity];
    if (!source) {
      source = Object.values(states).find((s) => s.entity_id.startsWith("sensor.") && Array.isArray(s.attributes.devices));
    }
    this._source = source?.entity_id;

    // Signal and speed come only from the trackers that are enabled.
    const trackers = {};
    for (const [id, st] of Object.entries(states)) {
      if (!id.startsWith("device_tracker.") || !st.attributes.mac) continue;
      trackers[mac(st.attributes.mac)] = st.attributes;
    }

    const clients = [];
    for (const c of source?.attributes.devices || []) {
      if (c.guest && !this._config.show_guests) continue;
      const m = mac(c.mac);
      const t = trackers[m] || {};
      const client = {
        mac: m,
        name: c.name || t.friendly_name || m,
        ip: c.ip || "",
        connection: link(c.connection_type),
        guest: !!c.guest,
        node: mac(c.node),
        rssi: t.rssi == null ? null : Number(t.rssi),
        rx: t.rx_speed,
        tx: t.tx_speed,
      };
      clients.push(client);
    }

    // Two nodes of the same model and without a name: tell them apart by the end of the MAC.
    for (const n of nodes) {
      if (nodes.filter((o) => o.name === n.name).length > 1 && !names[n.mac]) n.label = `${n.name} ·${n.mac.slice(-5)}`;
    }
    for (const n of nodes) n.name = n.label || n.name;

    const router = nodes.find((n) => n.router) || nodes.reduce((a, b) => (a.level <= b.level ? a : b));
    for (const n of nodes) {
      if (n === router) continue;
      const above = nodes.filter((o) => o !== n && o.level === n.level - 1);
      n.parent = (n.parentMac && nearest(n.parentMac, nodes.filter((o) => o !== n))) || (above.length === 1 ? above[0] : null) || router;
      n.parent.children.push(n);
    }
    for (const c of clients) {
      const n = (c.node && nearest(c.node, nodes)) || router;
      n.clients.push(c);
    }
    const order = (a, b) => a.name.localeCompare(b.name);
    for (const n of nodes) {
      n.children.sort(order);
      n.clients.sort(this._config.sort_clients === "name" ? order : (a, b) => (b.rssi ?? -999) - (a.rssi ?? -999) || order(a, b));
    }
    return { nodes, router, clients };
  }

  _tips(nodes) {
    const t = this._t;
    const tips = [];
    for (const n of nodes) {
      if (n.router) continue;
      if (!n.online && !n.seen) tips.push(["error", t.tipNever(esc(n.name))]);
      else if (!n.online) tips.push(["error", t.tipOffline(esc(n.name), this._time(n.changed))]);
      else if (n.connection === "2ghz") tips.push(["warning", t.tip24(esc(n.name))]);
      else if (n.rssi != null && n.rssi < Number(this._config.weak_link)) tips.push(["warning", t.tipWeak(esc(n.name), n.rssi, n.parent && esc(n.parent.name))]);
      else if (n.connection !== "wired" && n.parent && !n.parent.router && n.parent.connection !== "wired")
        tips.push(["info", t.tipHops(esc(n.name), esc(n.parent.name))]);
    }
    for (const n of nodes)
      for (const c of n.clients)
        if (c.rssi != null && c.rssi < Number(this._config.weak_signal)) tips.push(["info", t.tipClient(esc(c.name), esc(n.name), c.rssi)]);
    const rank = { error: 0, warning: 1, info: 2 };
    return tips.sort((a, b) => rank[a[0]] - rank[b[0]]).slice(0, Math.max(0, Number(this._config.max_tips) || 0));
  }

  _link(n) {
    const t = this._t;
    if (n.router) return { label: t.router, cls: "good" };
    if (!n.online) return { label: t.offline, cls: "error" };
    if (n.connection === "wired") return { label: t.wired, cls: "good" };
    if (!n.connection) return { label: t.unknown, cls: "unknown" };
    const band = n.connection === "dwb" ? t.dwb : BANDS[n.connection] || n.connection;
    const cls = n.connection === "2ghz" ? "fair" : quality(n.rssi, Number(this._config.weak_link));
    const q = n.rssi == null ? "" : ` · ${n.rssi} dBm`;
    return { label: `${band}${q}`, cls: cls === "unknown" ? "good" : cls };
  }

  // ── view ──
  _render() {
    if (!this._config || !this._hass) return;
    const data = this._read();
    const key = JSON.stringify([data.nodes.map((n) => [n.mac, n.name, n.online, n.connection, n.rssi, n.parent?.mac, n.clients]), this._open, this._client, this._roam, this._t.title]);
    if (key === this._key) return;
    this._key = key;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (e) => this._click(e));
    }
    const t = this._t;
    const title = this._config.title ?? t.title;
    let body;
    if (!data.nodes.length) {
      body = `<div class="empty">${t.noData}</div>`;
    } else {
      const online = data.nodes.filter((n) => n.online).length;
      const tips = this._config.show_tips ? this._tips(data.nodes) : null;
      const anyRssi = data.clients.some((c) => c.rssi != null);
      body = `
        <div class="summary">
          <span class="chip ${online === data.nodes.length ? "good" : "error"}">${t.nodes(online, data.nodes.length)}</span>
          <span class="chip">${t.devices(data.clients.length)}</span>
        </div>
        <ul class="tree">${this._branch(data.router, true)}</ul>
        ${this._clientDialog(data)}
        ${tips ? `<div class="tips">
          <div class="label">${t.tips}</div>
          ${(tips.length ? tips : [["good", t.allGood]]).map(([cls, txt]) => `<div class="tip ${cls}"><ha-icon icon="${{ error: "mdi:alert-circle", warning: "mdi:alert", info: "mdi:information", good: "mdi:check-circle" }[cls]}"></ha-icon><span>${txt}</span></div>`).join("")}
          ${anyRssi || !this._config.show_clients ? "" : `<div class="note">${t.noRssi}</div>`}
        </div>` : ""}`;
    }
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card>${title ? `<h1 class="card-header">${esc(title)}</h1>` : ""}<div class="content">${body}</div></ha-card>`;
  }

  _branch(n, root = false) {
    const t = this._t;
    const link = this._link(n);
    const open = this._open === n.mac;
    const icon = n.router ? "mdi:router-wireless" : n.model.startsWith("RP-") ? "mdi:access-point" : "mdi:router-network";
    const clients = open
      ? `<ul class="clients">${n.clients.length ? n.clients.map((c) => this._clientRow(c)).join("") : `<li class="none">${t.noClients}</li>`}</ul>`
      : "";
    const kids = n.children.length ? `<ul>${n.children.map((c) => this._branch(c)).join("")}</ul>` : "";
    return `<li class="${root ? "root" : ""}">
      <button class="node ${n.online ? "" : "off"} ${open ? "open" : ""}" data-node="${n.mac}" aria-expanded="${open}">
        <span class="icon ${link.cls}"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="who"><b>${esc(n.name)}</b><small>${esc(n.model)}${n.ip && this._config.show_ip ? ` · ${esc(n.ip)}` : ""}</small></span>
        <span class="link ${link.cls}">${esc(link.label)}</span>
        ${this._config.show_clients ? "" : "<!--"}<span class="count" title="${esc(t.devices(n.clients.length))}"><ha-icon icon="mdi:devices"></ha-icon>${n.clients.length}</span>${this._config.show_clients ? "" : "-->"}
      </button>${clients}${kids}</li>`;
  }

  _clientRow(c) {
    const t = this._t;
    const band = c.connection === "wired" ? t.wired : BANDS[c.connection] || "";
    const q = clientQuality(c.rssi, Number(this._config.weak_signal));
    const bars = c.connection === "wired" ? "mdi:ethernet" : { good: "mdi:wifi-strength-4", fair: "mdi:wifi-strength-2", weak: "mdi:wifi-strength-1", unknown: "mdi:wifi" }[q];
    return `<li><button class="client" data-client="${c.mac}">
      <ha-icon class="${c.connection === "wired" ? "good" : q}" icon="${bars}"></ha-icon>
      <span class="who">${esc(c.name)}${c.guest ? ` <em>${t.guest}</em>` : ""}</span>
      <span class="meta">${esc(band)}${c.rssi != null ? ` · ${c.rssi} dBm` : ""}</span></button></li>`;
  }

  _clientDialog(data) {
    if (!this._client) return "";
    const t = this._t;
    const c = data.clients.find((x) => x.mac === this._client);
    if (!c) return "";
    const node = data.nodes.find((n) => n.clients.includes(c));
    const roam = this._roam?.mac === c.mac ? this._roam : null;
    const steps = !roam ? `<p>${t.loading}</p>`
      : roam.steps.length > 1
        ? `<ol class="roam">${roam.steps.map((s) => `<li><span>${this._time(s.at)}</span>${esc(s.name)}</li>`).join("")}</ol>`
        : `<p>${t.noRoaming}</p>`;
    const row = (k, v) => (v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : "");
    return `<div class="panel">
      <div class="panel-head"><b>${esc(c.name)}</b><button class="x" data-close aria-label="${t.close}"><ha-icon icon="mdi:close"></ha-icon></button></div>
      <dl>${row(t.node, node?.name)}${row(t.band, c.connection === "wired" ? t.wired : BANDS[c.connection])}
        ${row(t.signal, c.rssi != null ? `${c.rssi} dBm (${t[clientQuality(c.rssi, Number(this._config.weak_signal))]})` : "")}
        ${row(t.speed, c.rx || c.tx ? `↓ ${c.rx ?? "?"} · ↑ ${c.tx ?? "?"} Mbit/s` : "")}${row("IP", c.ip)}${row("MAC", c.mac)}</dl>
      <div class="label">${t.roaming}</div>${steps}</div>`;
  }

  _click(e) {
    const el = e.target.closest("button");
    if (!el) return;
    if (el.dataset.node) {
      if (!this._config.show_clients) return;
      this._open = this._open === el.dataset.node ? null : el.dataset.node;
      this._client = null;
    } else if (el.dataset.client) {
      this._client = this._client === el.dataset.client ? null : el.dataset.client;
      if (this._client) this._loadRoaming(this._client);
    } else if ("close" in el.dataset) {
      this._client = null;
    }
    this._key = null;
    this._render();
  }

  // Which node the client used today, from the history of the devices sensor.
  async _loadRoaming(clientMac) {
    if (!this._source) return;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    let steps = [];
    try {
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: start.toISOString(),
        entity_ids: [this._source],
        minimal_response: false,
        no_attributes: false,
        significant_changes_only: false,
      });
      const { nodes } = this._read();
      for (const st of res[this._source] || []) {
        const c = (st.a?.devices || []).find((d) => mac(d.mac) === clientMac);
        const n = c && nearest(mac(c.node), nodes);
        const name = n ? n.name : null;
        if (name && steps.at(-1)?.name !== name) steps.push({ at: new Date((st.lu || st.lc) * 1000).toISOString(), name });
      }
    } catch (err) {
      console.warn("red-mesh-card: history", err);
    }
    this._roam = { mac: clientMac, steps };
    this._key = null;
    this._render();
  }
}

const STYLE = `
:host { container-type: inline-size; display: block; --good: var(--success-color, #43a047); --fair: var(--warning-color, #ffa000); --weak: var(--error-color, #db4437); }
.content { padding: 0 16px 16px; }
.card-header { margin: 0; padding: 16px 16px 8px; font-size: 1.25em; font-weight: 500; }
.summary { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.chip { font-size: .85em; padding: 3px 10px; border-radius: 12px; background: var(--secondary-background-color); color: var(--primary-text-color); }
.chip.good { color: var(--good); background: color-mix(in srgb, var(--good) 14%, transparent); }
.chip.error { color: var(--weak); background: color-mix(in srgb, var(--weak) 14%, transparent); }
ul { list-style: none; margin: 0; padding: 0; }
.tree ul { padding-left: 22px; margin-left: 18px; border-left: 2px solid var(--divider-color); }
.tree li { position: relative; }
.tree ul > li::before { content: ""; position: absolute; left: -24px; top: 28px; width: 20px; border-top: 2px solid var(--divider-color); }
button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; text-align: left; }
.node { display: grid; grid-template-columns: 40px 1fr auto auto; align-items: center; gap: 10px; width: 100%; padding: 8px; margin: 4px 0; border-radius: 12px; border: 1px solid var(--divider-color); background: var(--card-background-color); }
.node:hover, .node.open { border-color: var(--primary-color); }
.node.off { opacity: .75; border-style: dashed; }
.icon { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; }
.icon.good { color: var(--good); background: color-mix(in srgb, var(--good) 14%, transparent); }
.icon.fair { color: var(--fair); background: color-mix(in srgb, var(--fair) 16%, transparent); }
.icon.weak, .icon.error { color: var(--weak); background: color-mix(in srgb, var(--weak) 14%, transparent); }
.icon.unknown { color: var(--secondary-text-color); background: var(--secondary-background-color); }
.who { min-width: 0; }
.who b, .who small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.who small, .meta, .note, dt { color: var(--secondary-text-color); font-size: .85em; }
.link { font-size: .8em; font-weight: 500; padding: 3px 8px; border-radius: 10px; white-space: nowrap; }
.link.good { color: var(--good); background: color-mix(in srgb, var(--good) 12%, transparent); }
.link.fair { color: var(--fair); background: color-mix(in srgb, var(--fair) 14%, transparent); }
.link.weak, .link.error { color: var(--weak); background: color-mix(in srgb, var(--weak) 12%, transparent); }
.link.unknown { color: var(--secondary-text-color); background: var(--secondary-background-color); }
.count { display: flex; align-items: center; gap: 2px; color: var(--secondary-text-color); font-size: .9em; }
.count ha-icon { --mdc-icon-size: 18px; }
.clients { margin: 0 0 8px 50px; border-left: 0 !important; padding-left: 0 !important; }
.clients li::before { display: none; }
.client { display: grid; grid-template-columns: 24px 1fr auto; gap: 8px; align-items: center; width: 100%; padding: 6px 8px; border-radius: 8px; }
.client:hover { background: var(--secondary-background-color); }
.client ha-icon { --mdc-icon-size: 20px; }
ha-icon.good { color: var(--good); } ha-icon.fair { color: var(--fair); } ha-icon.weak { color: var(--weak); } ha-icon.unknown { color: var(--secondary-text-color); }
.client .who { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
em { font-style: normal; font-size: .75em; padding: 1px 6px; border-radius: 8px; background: var(--secondary-background-color); color: var(--secondary-text-color); }
.none { padding: 6px 8px; color: var(--secondary-text-color); font-size: .9em; }
.panel { margin: 12px 0; padding: 12px 14px; border-radius: 12px; background: var(--secondary-background-color); }
.panel-head { display: flex; justify-content: space-between; align-items: center; font-size: 1.05em; }
.x { padding: 4px; border-radius: 50%; }
dl { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 6px 16px; margin: 8px 0; }
dd { margin: 0; overflow-wrap: anywhere; }
.roam { margin: 4px 0 0; padding-left: 0; counter-reset: s; }
.roam li { display: flex; gap: 10px; padding: 3px 0; }
.roam li span { color: var(--secondary-text-color); min-width: 48px; font-variant-numeric: tabular-nums; }
.label { font-weight: 500; margin: 16px 0 6px; }
.tip { display: flex; gap: 10px; align-items: flex-start; padding: 8px 10px; border-radius: 10px; margin-bottom: 6px; background: var(--secondary-background-color); line-height: 1.4; }
.tip ha-icon { flex: none; --mdc-icon-size: 20px; }
.tip.error ha-icon { color: var(--weak); } .tip.warning ha-icon { color: var(--fair); } .tip.info ha-icon { color: var(--primary-color); } .tip.good ha-icon { color: var(--good); }
.empty { padding: 16px 0; color: var(--secondary-text-color); }
@container (max-width: 460px) {
  .node { grid-template-columns: 36px 1fr auto; }
  .node .count { grid-column: 3; grid-row: 2; justify-self: end; }
  .node .link { grid-column: 2 / 4; grid-row: 2; justify-self: start; }
  .tree ul { padding-left: 12px; margin-left: 12px; }
  .tree ul > li::before { left: -14px; width: 10px; }
  .clients { margin-left: 8px; }
}`;

class RedMeshCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._draw();
  }

  set hass(hass) {
    this._hass = hass;
    this._draw();
  }

  _draw() {
    if (!this._hass || !this._config) return;
    const es = !String(this._hass.locale?.language || this._hass.language || "es").startsWith("en");
    if (!this._form) {
      const L = es
        ? { title: "Título", devices_entity: "Sensor de aparatos conectados (vacío: se busca solo)", show_tips: "Mostrar consejos", show_ip: "Mostrar la IP de cada nodo",
            show_clients: "Mostrar los aparatos al pulsar un nodo", show_guests: "Incluir la red de invitados", hide_never_seen: "Ocultar los nodos que nunca se han visto conectados",
            sort_clients: "Ordenar los aparatos", weak_signal: "Señal débil de un aparato (dBm)", weak_link: "Señal débil entre nodos (dBm)", max_tips: "Máximo de consejos", more: "Avisos y señal" }
        : { title: "Title", devices_entity: "Connected devices sensor (empty: found automatically)", show_tips: "Show tips", show_ip: "Show the IP of each node",
            show_clients: "Show the devices when a node is tapped", show_guests: "Include the guest network", hide_never_seen: "Hide nodes never seen online",
            sort_clients: "Sort devices", weak_signal: "Weak signal of a device (dBm)", weak_link: "Weak link between nodes (dBm)", max_tips: "Maximum tips", more: "Tips and signal" };
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (f) => L[f.name];
      this._form.schema = [
        { name: "title", selector: { text: {} } },
        { name: "devices_entity", selector: { entity: { domain: "sensor", integration: "asusrouter" } } },
        { type: "grid", name: "", schema: [
          { name: "show_ip", selector: { boolean: {} } },
          { name: "show_clients", selector: { boolean: {} } },
          { name: "show_guests", selector: { boolean: {} } },
          { name: "hide_never_seen", selector: { boolean: {} } },
        ] },
        { name: "sort_clients", selector: { select: { mode: "dropdown", options: es
          ? [{ value: "signal", label: "Por señal" }, { value: "name", label: "Por nombre" }]
          : [{ value: "signal", label: "By signal" }, { value: "name", label: "By name" }] } } },
        { type: "expandable", name: "", title: L.more, schema: [
          { name: "show_tips", selector: { boolean: {} } },
          { name: "max_tips", selector: { number: { min: 1, max: 20, mode: "box" } } },
          { name: "weak_signal", selector: { number: { min: -95, max: -50, step: 1, unit_of_measurement: "dBm" } } },
          { name: "weak_link", selector: { number: { min: -95, max: -50, step: 1, unit_of_measurement: "dBm" } } },
        ] },
      ];
      this._form.addEventListener("value-changed", (e) => {
        // Only what differs from the defaults goes into the YAML.
        const config = { ...e.detail.value };
        for (const [k, v] of Object.entries(DEFAULTS)) if (config[k] === v) delete config[k];
        for (const k of ["title", "devices_entity"]) if (config[k] === "") delete config[k];
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = { ...DEFAULTS, ...this._config };
  }
}

customElements.get("red-mesh-card") || customElements.define("red-mesh-card", RedMeshCard);
customElements.get("red-mesh-card-editor") || customElements.define("red-mesh-card-editor", RedMeshCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "red-mesh-card")) {
  window.customCards.push({
    type: "red-mesh-card",
    name: "Red Mesh",
    description: "Mapa de la red AiMesh de un router ASUS, con sus nodos, aparatos y consejos.",
    preview: true,
    documentationURL: "https://github.com/DIAZGZA/HA-Red-Mesh",
  });
}
console.info(`%c RED-MESH-CARD %c ${VERSION} `, "color:#fff;background:#0b7fdc;font-weight:700", "color:#0b7fdc");
