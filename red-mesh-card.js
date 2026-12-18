/*
 * Red Mesh Card: the AiMesh network of an ASUS router, from the AsusRouter integration.
 * https://github.com/DIAZGZA/HA-Red-Mesh
 */
const VERSION = "0.2.1";

const TEXT = {
  es: {
    title: "Red mesh",
    nodes: (on, all) => `${on} de ${all} nodos en línea`,
    devices: (n) => `${n} aparato${n === 1 ? "" : "s"}`,
    router: "Router principal",
    internet: "Internet",
    noInternet: "Sin Internet",
    tipWan: (t) => `El router no tiene Internet${t ? ` desde las ${t}` : ""}. Revisa la fibra o el módem.`,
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
    clients: "Clientes",
    clientList: "Lista de clientes",
    online: "en línea",
    all: "Toda la lista",
    wiredNet: "Con cable",
    wifiNet: "Inalámbrica",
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
    internet: "Internet",
    noInternet: "No Internet",
    tipWan: (t) => `The router has no Internet${t ? ` since ${t}` : ""}. Check the fibre or the modem.`,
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
    clients: "Clients",
    clientList: "Client list",
    online: "online",
    all: "All",
    wiredNet: "Wired",
    wifiNet: "Wireless",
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

// The logo of the card, drawn here so that it needs no other file.
const LOGO = `<svg class="logo" viewBox="0 0 1400 512" role="img" aria-label="Red Mesh for Home Assistant"><defs>
<linearGradient id="rm-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a4f9c"/><stop offset="1" stop-color="#0b7fdc"/></linearGradient>
<linearGradient id="rm-o" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="460"><stop offset="0" stop-color="#ffa726"/><stop offset="1" stop-color="#ff7a00"/></linearGradient></defs>
<rect width="1400" height="512" rx="104" fill="url(#rm-a)"/><g transform="translate(56 30) scale(.86)">
<g stroke="url(#rm-o)" stroke-width="22" stroke-linecap="round" fill="none"><path d="M256 236L118 372M256 236L394 372M256 236V392M118 372H394"/><path d="M196 112a86 86 0 0 1 120 0M166 78a130 130 0 0 1 180 0"/></g>
<g fill="url(#rm-o)"><circle cx="256" cy="200" r="56"/><circle cx="110" cy="380" r="46"/><circle cx="402" cy="380" r="46"/><circle cx="256" cy="410" r="40"/></g><circle cx="256" cy="200" r="20" fill="#0a5db5"/></g>
<g fill="#fff" font-family="Segoe UI, Roboto, Helvetica, Arial, sans-serif"><text x="560" y="268" font-size="146" font-weight="700">Red Mesh</text>
<text x="562" y="370" font-size="78">for Home Assistant</text><text x="1340" y="478" font-size="34" font-weight="600" text-anchor="end" opacity=".8" letter-spacing="2">DIAZGZA</text></g></svg>`;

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

// Every AiMesh node is a connectivity sensor named "AiMesh <model> (<MAC>)".
// Until the integration sees a node online, that name is all there is.
function findNodes(states) {
  const nodes = [];
  for (const [id, st] of Object.entries(states)) {
    if (!id.startsWith("binary_sensor.")) continue;
    const a = st.attributes;
    const named = (a.friendly_name || "").match(/AiMesh\s+(\S+)\s+\(((?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2})\)/i);
    if (!a.product_id && !named) continue;
    const m = mac(a.mac || named?.[2]);
    if (!m) continue;
    const parent = a.parent || {};
    nodes.push({
      id,
      mac: m,
      alias: a.alias || "",
      name: a.alias || a.model || named?.[1] || m,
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
    });
  }
  return nodes;
}

// Other integrations also have a "devices" list (plans, Wi-Fi analysers…): the one of AsusRouter
// holds objects with the MAC of the device and of the node it is on.
const isRouterList = (list) => Array.isArray(list) && list.length > 0 && list.every((d) => d && typeof d === "object" && "mac" in d && ("node" in d || "connection_type" in d));

// The "Internet" sensor of the router: on when there is Internet, with the WAN address.
function findWan(states, wanted) {
  const st = (wanted && states[wanted]) ||
    Object.entries(states).find(([id, s]) => id.startsWith("binary_sensor.") && "ip_address" in s.attributes && "wan_unit" in s.attributes)?.[1];
  return st ? { id: st.entity_id || wanted, online: st.state === "on", ip: st.attributes.ip_address || "", changed: st.last_changed } : null;
}

function findDevices(states, wanted) {
  return (wanted && states[wanted]) ||
    Object.entries(states)
      .filter(([id, s]) => id.startsWith("sensor.") && isRouterList(s.attributes.devices))
      .sort(([a], [b]) => b.endsWith("_connected_devices") - a.endsWith("_connected_devices"))[0]?.[1];
}

// The icon follows the location given to the node in the router, like the AiMesh page.
const ROOMS = [
  [/salon|sala|living|lounge/, "mdi:sofa"], [/cocina|kitchen/, "mdi:stove"], [/dormitorio|habitacion|cuarto|bedroom|room/, "mdi:bed"],
  [/bano|aseo|bath|toilet/, "mdi:shower"], [/despacho|oficina|estudio|office|study/, "mdi:desk"], [/garaje|garage|parking/, "mdi:garage"],
  [/jardin|garden|patio|huerto/, "mdi:flower"], [/terraza|porche|balcon|terrace|porch/, "mdi:balcony"], [/comedor|dining/, "mdi:silverware-fork-knife"],
  [/entrada|recibidor|inicio|hall|pasillo|home|casa/, "mdi:home-variant"], [/atico|desvan|buhardilla|attic/, "mdi:home-roof"],
  [/sotano|bodega|basement|cellar/, "mdi:stairs-down"], [/infantil|ninos|kids|nursery/, "mdi:teddy-bear"], [/lavadero|laundry/, "mdi:washing-machine"],
  [/gimnasio|gym/, "mdi:dumbbell"], [/piscina|pool/, "mdi:pool"], [/piso|planta|floor|arriba|abajo|upstairs|downstairs/, "mdi:home-floor-1"],
];
const roomIcon = (text) => {
  const t = String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return ROOMS.find(([re]) => re.test(t))?.[1];
};

// What a device is, guessed from its name, for its icon.
const KINDS = [
  [/ipad|tablet|tab[ -]?s\d/, "mdi:tablet"], [/iphone|android|galaxy|pixel|xiaomi|redmi|oneplus|huawei|movil|phone|mobile/, "mdi:cellphone"],
  [/macbook|laptop|portatil|surface|notebook|thinkpad|chromebook/, "mdi:laptop"], [/imac|desktop|ordenador|\bpc\b|workstation/, "mdi:desktop-tower-monitor"],
  [/\btv\b|tele|bravia|chromecast|roku|fire.?tv|shield|apple.?tv|webos|tizen/, "mdi:television"],
  [/camara|camera|foscam|\bcam\b|reolink|hikvision|dahua|tapo|ezviz|ring|blink|eufy|imou/, "mdi:cctv"],
  [/amazon|echo|alexa|google.?home|nest|sonos|homepod|altavoz|speaker/, "mdi:speaker"],
  [/printer|impresora|epson|brother|canon|laserjet|officejet/, "mdi:printer"],
  [/irobot|roomba|roborock|dreame|conga|rockrobo|robot|aspirador/, "mdi:robot-vacuum"],
  [/homeassistant|home.?assistant|raspberry|\bnas\b|synology|qnap|server|servidor|\bsrv|proxmox|unraid/, "mdi:server"],
  [/playstation|\bps[345]\b|xbox|nintendo|consola/, "mdi:gamepad-variant"], [/watch|reloj/, "mdi:watch"],
  [/bulb|bombilla|\blight|lampara|hue/, "mdi:lightbulb"], [/plug|enchufe|socket/, "mdi:power-socket-eu"],
  [/sensor|esp|shelly|tasmota|sonoff|tuya|zigbee|meross|switch|boiler|termostato|thermostat/, "mdi:chip"],
  [/tesla|\bcar\b|coche/, "mdi:car"],
];
const kindIcon = (c) => {
  const t = `${c.name} ${c.vendor || ""}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return KINDS.find(([re]) => re.test(t))?.[1] || (c.connection === "wired" ? "mdi:lan" : "mdi:devices");
};

const quality = (rssi, weak = -70) => (rssi == null ? "unknown" : rssi >= weak + 5 ? "good" : rssi >= weak ? "fair" : "weak");
const clientQuality = (rssi, weak = -75) => (rssi == null ? "unknown" : rssi >= weak + 8 ? "good" : rssi >= weak ? "fair" : "weak");

const DEFAULTS = {
  show_guests: true,
  show_tips: true,
  show_ip: true,
  show_mac: true,
  show_logo: true,
  show_wan: true,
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
    const nodes = findNodes(states).map((n) => ({ ...n, name: names[n.mac] || n.name, clients: [], children: [] }));
    if (this._config.hide_never_seen) nodes.splice(0, nodes.length, ...nodes.filter((n) => n.seen || n.online));
    if (!nodes.length) return { nodes, clients: [] };

    const source = findDevices(states, this._config.devices_entity);
    this._source = source && Object.keys(states).find((id) => states[id] === source);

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
        vendor: t.vendor || "",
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
    const hidden = new Set((this._config.hide || []).map(mac));
    for (const n of nodes.filter((x) => hidden.has(x.mac) && x !== router)) {
      n.parent.children.splice(n.parent.children.indexOf(n), 1, ...n.children);
      for (const k of n.children) k.parent = n.parent;
      nodes.splice(nodes.indexOf(n), 1);
    }
    const order = (a, b) => a.name.localeCompare(b.name);
    for (const n of nodes) {
      n.children.sort(order);
      n.clients.sort(this._config.sort_clients === "name" ? order : (a, b) => (b.rssi ?? -999) - (a.rssi ?? -999) || order(a, b));
    }
    const wan = this._config.show_wan ? findWan(states, this._config.wan_entity) : null;
    return { nodes, router, clients, wan };
  }

  _tips(nodes) {
    const t = this._t;
    const tips = [];
    if (this._wan && !this._wan.online) tips.push(["error", t.tipWan(this._time(this._wan.changed))]);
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
    if (n.router && this._wan) return this._wan.online ? { label: t.internet, cls: "good" } : { label: t.noInternet, cls: "error" };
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
    this._wan = data.wan;
    this._routerMac = data.router?.mac;
    const key = JSON.stringify([data.nodes.map((n) => [n.mac, n.name, n.online, n.connection, n.rssi, n.parent?.mac, n.clients]), data.wan, this._open, this._client, this._roam, this._tab, this._t.title]);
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
        <div class="layout ${this._config.show_clients ? "" : "single"}">
          <div class="map">
            <ul class="tree">${this._branch(data.router, true)}</ul>
            <div class="legend"><span class="wired">${t.wired}</span><span class="wifi">${t.wireless}</span><span class="off">${t.offline}</span></div>
          </div>
          ${this._config.show_clients ? this._panel(data) : ""}
        </div>
        ${tips ? `<div class="tips">
          <div class="label">${t.tips}</div>
          ${(tips.length ? tips : [["good", t.allGood]]).map(([cls, txt]) => `<div class="tip ${cls}"><ha-icon icon="${{ error: "mdi:alert-circle", warning: "mdi:alert", info: "mdi:information", good: "mdi:check-circle" }[cls]}"></ha-icon><span>${txt}</span></div>`).join("")}
          ${anyRssi || !this._config.show_clients ? "" : `<div class="note">${t.noRssi}</div>`}
        </div>` : ""}`;
    }
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card>${title ? `<h1 class="card-header">${esc(title)}</h1>` : ""}<div class="content">${body}</div></ha-card>`;
    requestAnimationFrame(() => this._lines());
    if (!this._resize) {
      this._resize = new ResizeObserver(() => this._lines());
      this._resize.observe(this);
    }
  }

  _branch(n, root = false) {
    const t = this._t;
    const link = this._link(n);
    const open = this._config.show_clients && (this._open || this._routerMac) === n.mac;
    const icon = roomIcon(n.alias || n.name) || (n.router ? "mdi:router-wireless" : n.model.startsWith("RP-") ? "mdi:access-point" : "mdi:router-network");
    const line = n.router ? "" : !n.online ? "off" : n.connection === "wired" ? "wired" : n.connection ? "wifi" : "unknown";
    const where = n.name !== n.model ? n.name : "";
    const ips = [n.ip && this._config.show_ip ? `${n.router && this._wan ? "LAN " : ""}${esc(n.ip)}` : "", n.router && this._wan?.ip ? `WAN ${esc(this._wan.ip)}` : ""].filter(Boolean).join(" · ");
    const kids = n.children.length ? `<ul>${n.children.map((c) => this._branch(c)).join("")}</ul>` : "";
    return `<li class="${root ? "root" : ""}" data-line="${line}">
      <button class="node ${n.online ? "" : "off"} ${open ? "open" : ""}" data-node="${n.mac}" aria-expanded="${open}">
        <span class="orb ${n.online ? "" : "off"}"><ha-icon icon="${icon}"></ha-icon></span>
        <span class="who"><b>${esc(n.model || n.name)}</b>${where ? `<span class="where">${esc(where)}</span>` : ""}
          <span class="line2">${this._config.show_clients ? `<span class="count">${t.clients} <b>${n.clients.length}</b></span>` : ""}<span class="link ${link.cls}">${esc(link.label)}</span></span>
          ${ips ? `<small>${ips}</small>` : ""}</span>
      </button>${kids}</li>`;
  }

  // A line from the icon of each node to the icon of the node it hangs from.
  _lines() {
    const tree = this.shadowRoot?.querySelector(".tree");
    if (!tree) return;
    tree.querySelector("svg.lines")?.remove();
    const box = tree.getBoundingClientRect();
    const paths = [];
    for (const li of tree.querySelectorAll("li[data-line]:not(.root)")) {
      const me = li.querySelector(":scope > .node .orb")?.getBoundingClientRect();
      const up = li.parentElement.closest("li[data-line]")?.querySelector(":scope > .node .orb")?.getBoundingClientRect();
      if (!me || !up) continue;
      const x = up.left + up.width / 2 - box.left, y0 = up.bottom - box.top + 2;
      const y = me.top + me.height / 2 - box.top, x1 = me.left - box.left - 4, r = 10;
      paths.push(`<path class="${li.dataset.line}" d="M${x} ${y0} V${y - r} Q${x} ${y} ${x + r} ${y} H${x1}"/>`);
    }
    tree.insertAdjacentHTML("afterbegin", `<svg class="lines" width="${box.width}" height="${box.height}" aria-hidden="true">${paths.join("")}</svg>`);
  }

  // The panel of the chosen node, like the client list of the AiMesh page.
  _panel(data) {
    const t = this._t;
    const n = data.nodes.find((x) => x.mac === (this._open || this._routerMac)) || data.router;
    const wired = n.clients.filter((c) => c.connection === "wired");
    const wireless = n.clients.filter((c) => c.connection !== "wired");
    const tab = this._tab || "all";
    const list = tab === "wired" ? wired : tab === "wifi" ? wireless : n.clients;
    const icon = roomIcon(n.alias || n.name) || (n.router ? "mdi:router-wireless" : n.model.startsWith("RP-") ? "mdi:access-point" : "mdi:router-network");
    const tabBtn = (k, label, count) => `<button class="tab ${tab === k ? "on" : ""}" data-tab="${k}">${label} <span>${count}</span></button>`;
    return `<section class="panel">
      ${this._config.show_logo ? LOGO : ""}
      <header>
        <span class="orb small ${n.online ? "" : "off"}"><ha-icon icon="${icon}"></ha-icon></span>
        <div><b>${esc(n.model || n.name)}</b>${n.name !== n.model ? `<span class="where">${esc(n.name)}</span>` : ""}
          <small>MAC ${esc(n.mac.toUpperCase())}${n.ip ? ` · ${esc(n.ip)}` : ""}</small></div>
      </header>
      <div class="list-head"><b>${t.clientList}</b><span><b>${n.clients.length}</b> ${t.online}</span></div>
      <div class="tabs">${tabBtn("all", t.all, n.clients.length)}${tabBtn("wired", t.wiredNet, wired.length)}${tabBtn("wifi", t.wifiNet, wireless.length)}</div>
      <ul class="clients">${list.length ? list.map((c) => this._clientRow(c, data)).join("") : `<li class="none">${n.online ? t.noClients : t.offline}</li>`}</ul>
    </section>`;
  }

  _clientRow(c, data) {
    const t = this._t;
    const wired = c.connection === "wired";
    const band = wired ? "" : { "2ghz": "2.4", "5ghz": "5", "5ghz2": "5", "6ghz": "6" }[c.connection] || "";
    const q = clientQuality(c.rssi, Number(this._config.weak_signal));
    const open = this._client === c.mac;
    const parts = [this._config.show_mac ? esc(c.mac.toUpperCase()) : "", esc(c.ip)].filter(Boolean).join(" | ");
    return `<li class="${open ? "open" : ""}"><button class="client" data-client="${c.mac}">
      <span class="kind"><ha-icon icon="${kindIcon(c)}"></ha-icon></span>
      <span class="who"><b>${esc(c.name)}${c.guest ? ` <em>${t.guest}</em>` : ""}</b>
        <span class="meta"><span class="via ${wired ? "good" : q}" title="${wired ? t.wired : BANDS[c.connection] || ""}"><ha-icon icon="${wired ? "mdi:ethernet" : "mdi:wifi"}"></ha-icon>${band ? `<i>${band}</i>` : ""}</span>${parts}</span></span>
      ${c.rssi != null ? `<span class="rssi ${q}">${c.rssi} dBm</span>` : ""}
    </button>${open ? this._clientDetail(c, data) : ""}</li>`;
  }

  _clientDetail(c, data) {
    const t = this._t;
    const roam = this._roam?.mac === c.mac ? this._roam : null;
    const steps = !roam ? `<p>${t.loading}</p>`
      : roam.steps.length > 1
        ? `<ol class="roam">${roam.steps.map((s) => `<li><span>${this._time(s.at)}</span>${esc(s.name)}</li>`).join("")}</ol>`
        : `<p>${t.noRoaming}</p>`;
    const row = (k, v) => (v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : "");
    return `<div class="detail">
      <dl>${row(t.band, c.connection === "wired" ? t.wired : BANDS[c.connection])}
        ${row(t.signal, c.rssi != null ? `${c.rssi} dBm (${t[clientQuality(c.rssi, Number(this._config.weak_signal))]})` : "")}
        ${row(t.speed, c.rx || c.tx ? `↓ ${c.rx ?? "?"} · ↑ ${c.tx ?? "?"} Mbit/s` : "")}${row("IP", c.ip)}${row("MAC", c.mac.toUpperCase())}</dl>
      <div class="label">${t.roaming}</div>${steps}</div>`;
  }

  _click(e) {
    const el = e.target.closest("button");
    if (!el) return;
    if (el.dataset.node) {
      if (!this._config.show_clients) return;
      this._open = el.dataset.node;
      this._client = null;
      this._tab = "all";
    } else if (el.dataset.tab) {
      this._tab = el.dataset.tab;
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
.tree { position: relative; }
.tree ul { padding-left: 58px; }
.tree li { position: relative; }
svg.lines { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
svg.lines path { fill: none; stroke-width: 3; stroke-linecap: round; }
svg.lines .wired { stroke: var(--good); filter: drop-shadow(0 0 3px color-mix(in srgb, var(--good) 70%, transparent)); }
svg.lines .wifi { stroke: var(--fair); filter: drop-shadow(0 0 3px color-mix(in srgb, var(--fair) 70%, transparent)); }
svg.lines .off { stroke: var(--weak); stroke-dasharray: 5 6; opacity: .8; }
svg.lines .unknown { stroke: var(--divider-color); }
button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; text-align: left; }
.node { position: relative; z-index: 1; display: flex; align-items: center; gap: 14px; width: 100%; padding: 8px 8px 8px 0; margin: 2px 0; border-radius: 14px; }
.node:hover, .node.open { background: color-mix(in srgb, var(--primary-color) 8%, transparent); }
.orb { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; color: #fff;
  background: radial-gradient(circle at 35% 30%, #5aa7e6, #1f5f9e 55%, #173d63);
  box-shadow: 0 0 0 3px color-mix(in srgb, #3d9be9 45%, transparent), 0 0 14px 2px color-mix(in srgb, #3d9be9 55%, transparent), inset 0 2px 6px rgba(255, 255, 255, .25); }
.orb ha-icon { --mdc-icon-size: 26px; }
.orb.off { background: radial-gradient(circle at 35% 30%, #9aa3ab, #5c646b 60%, #3e4448); box-shadow: 0 0 0 3px color-mix(in srgb, var(--weak) 55%, transparent); }
.node.off .who { opacity: .75; }
.who { min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.who > b { font-size: 1.08em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.where { color: var(--secondary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.line2 { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin-top: 2px; }
.who small, .meta, .note, dt { color: var(--secondary-text-color); font-size: .85em; }
.legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 6px 0 2px; font-size: .8em; color: var(--secondary-text-color); }
.legend span::before { content: ""; display: inline-block; width: 18px; height: 0; border-top: 3px solid; margin-right: 6px; vertical-align: middle; border-radius: 2px; }
.legend .wired::before { border-color: var(--good); } .legend .wifi::before { border-color: var(--fair); } .legend .off::before { border-color: var(--weak); border-top-style: dashed; }
.link { font-size: .8em; font-weight: 500; padding: 2px 8px; border-radius: 10px; white-space: nowrap; }
.link.good { color: var(--good); background: color-mix(in srgb, var(--good) 12%, transparent); }
.link.fair { color: var(--fair); background: color-mix(in srgb, var(--fair) 14%, transparent); }
.link.weak, .link.error { color: var(--weak); background: color-mix(in srgb, var(--weak) 12%, transparent); }
.link.unknown { color: var(--secondary-text-color); background: var(--secondary-background-color); }
.count { color: var(--secondary-text-color); font-size: .9em; }
.count b { color: var(--primary-color); font-weight: 500; font-size: 1.05em; }
.layout { display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); }
@container (min-width: 700px) { .layout:not(.single) { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); } }
.node.open .orb { box-shadow: 0 0 0 3px var(--primary-color), 0 0 16px 4px color-mix(in srgb, var(--primary-color) 60%, transparent); }
.node.open::before { content: ""; position: absolute; left: -10px; top: 12px; bottom: 12px; width: 3px; border-radius: 2px; background: var(--primary-color); }
.panel { border-radius: 14px; background: var(--secondary-background-color); padding: 12px; align-self: start; min-width: 0; }
.panel .logo { display: block; width: 100%; height: auto; margin-bottom: 12px; border-radius: 10px; }
.panel header { display: flex; gap: 12px; align-items: center; padding-bottom: 10px; border-bottom: 1px solid var(--divider-color); }
.panel header div { display: flex; flex-direction: column; min-width: 0; }
.panel header b { font-size: 1.15em; }
.orb.small { width: 40px; height: 40px; } .orb.small ha-icon { --mdc-icon-size: 20px; }
.list-head { display: flex; justify-content: space-between; align-items: baseline; margin: 12px 2px 8px; }
.list-head span { color: var(--secondary-text-color); } .list-head span b { color: var(--primary-text-color); font-size: 1.1em; }
.tabs { display: flex; gap: 4px; padding: 3px; border-radius: 10px; background: var(--card-background-color); margin-bottom: 8px; }
.tab { flex: 1; text-align: center; padding: 6px 4px; border-radius: 8px; font-size: .85em; color: var(--secondary-text-color); white-space: nowrap; }
.tab span { opacity: .7; } .tab.on { background: var(--primary-color); color: var(--text-primary-color, #fff); }
.clients { display: flex; flex-direction: column; gap: 6px; }
.clients > li { border-radius: 10px; background: var(--card-background-color); }
.client { display: flex; gap: 10px; align-items: center; width: 100%; padding: 8px 10px; border-radius: 10px; }
.client:hover, .clients > li.open .client { background: color-mix(in srgb, var(--primary-color) 8%, transparent); }
.kind { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 9px; border: 1px solid var(--divider-color); color: var(--primary-text-color); }
.kind ha-icon { --mdc-icon-size: 22px; }
.client .who { flex: 1; min-width: 0; }
.client .who b { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; }
.client .meta { display: flex; align-items: center; gap: 6px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.via { display: inline-flex; align-items: center; flex: none; padding: 0 3px; border: 1px solid currentColor; border-radius: 4px; line-height: 1.2; }
.via ha-icon { --mdc-icon-size: 13px; } .via i { font-style: normal; font-size: .75em; font-weight: 600; margin-left: 1px; }
.via.good { color: var(--good); } .via.fair { color: var(--fair); } .via.weak { color: var(--weak); } .via.unknown { color: var(--primary-color); }
.rssi { flex: none; font-size: .8em; font-weight: 500; } .rssi.good { color: var(--good); } .rssi.fair { color: var(--fair); } .rssi.weak { color: var(--weak); }
.detail { padding: 4px 12px 12px 58px; }
dl { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 6px 16px; margin: 6px 0; }
dl div { min-width: 0; } dt { margin: 0; } dd { margin: 0; overflow-wrap: anywhere; }
.roam { margin: 4px 0 0; padding: 0; list-style: none; }
.roam li { display: flex; gap: 10px; padding: 3px 0; }
.roam li span { color: var(--secondary-text-color); min-width: 48px; font-variant-numeric: tabular-nums; }
em { font-style: normal; font-size: .75em; padding: 1px 6px; border-radius: 8px; background: var(--secondary-background-color); color: var(--secondary-text-color); }
.none { padding: 10px; color: var(--secondary-text-color); font-size: .9em; }
.label { font-weight: 500; margin: 16px 0 6px; }
.tip { display: flex; gap: 10px; align-items: flex-start; padding: 8px 10px; border-radius: 10px; margin-bottom: 6px; background: var(--secondary-background-color); line-height: 1.4; }
.tip ha-icon { flex: none; --mdc-icon-size: 20px; }
.tip.error ha-icon { color: var(--weak); } .tip.warning ha-icon { color: var(--fair); } .tip.info ha-icon { color: var(--primary-color); } .tip.good ha-icon { color: var(--good); }
.empty { padding: 16px 0; color: var(--secondary-text-color); }
@container (max-width: 460px) {
  .tree ul { padding-left: 34px; }
  .orb { width: 44px; height: 44px; } .orb ha-icon { --mdc-icon-size: 22px; }
  .clients { margin-left: 20px; }
}`;

class RedMeshCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config || {};
    this._draw();
  }

  set hass(hass) {
    this._hass = hass;
    this._draw();
  }

  get _es() {
    return !String(this._hass?.locale?.language || this._hass?.language || "es").startsWith("en");
  }

  _labels() {
    return this._es
      ? { title: "Título", devices_entity: "Sensor de aparatos conectados (vacío: se busca solo)", wan_entity: "Sensor de Internet (vacío: se busca solo)",
          show_tips: "Mostrar consejos", show_ip: "Mostrar la IP de cada nodo", show_mac: "Mostrar la MAC de cada aparato", show_logo: "Mostrar el logo", show_wan: "Mostrar la IP de Internet (WAN)",
          show_clients: "Mostrar los aparatos al pulsar un nodo", show_guests: "Incluir la red de invitados", hide_never_seen: "Ocultar los nodos que nunca se han visto conectados",
          sort_clients: "Ordenar los aparatos", weak_signal: "Señal débil de un aparato (dBm)", weak_link: "Señal débil entre nodos (dBm)", max_tips: "Máximo de consejos",
          more: "Avisos y señal", nodes: (n) => `Nodos detectados (${n})`, sensors: "Sensores", newName: "Nombre en la tarjeta", hide: "Ocultar",
          online: "en línea", offline: "sin conexión", never: "nunca visto", byName: "Por nombre", bySignal: "Por señal",
          found: (n, d, w) => `Encontrados <b>${n} nodo${n === 1 ? "" : "s"}</b>${d == null ? "" : `, <b>${d} aparato${d === 1 ? "" : "s"}</b>`}${w ? ` e <b>Internet ${w}</b>` : ""}.`,
          none: "No encuentro ningún nodo AiMesh. Instala la integración <b>AsusRouter</b> (HACS) y añade tu router principal." }
      : { title: "Title", devices_entity: "Connected devices sensor (empty: found automatically)", wan_entity: "Internet sensor (empty: found automatically)",
          show_tips: "Show tips", show_ip: "Show the IP of each node", show_mac: "Show the MAC of each device", show_logo: "Show the logo", show_wan: "Show the Internet (WAN) IP",
          show_clients: "Show the devices when a node is tapped", show_guests: "Include the guest network", hide_never_seen: "Hide nodes never seen online",
          sort_clients: "Sort devices", weak_signal: "Weak signal of a device (dBm)", weak_link: "Weak link between nodes (dBm)", max_tips: "Maximum tips",
          more: "Tips and signal", nodes: (n) => `Detected nodes (${n})`, sensors: "Sensors", newName: "Name on the card", hide: "Hide",
          online: "online", offline: "offline", never: "never seen", byName: "By name", bySignal: "By signal",
          found: (n, d, w) => `Found <b>${n} node${n === 1 ? "" : "s"}</b>${d == null ? "" : `, <b>${d} device${d === 1 ? "" : "s"}</b>`}${w ? ` and <b>Internet ${w}</b>` : ""}.`,
          none: "No AiMesh node found. Install the <b>AsusRouter</b> integration (HACS) and add your main router." };
  }

  _draw() {
    if (!this._hass || !this._config) return;
    const L = this._labels();
    const states = this._hass.states;
    const nodes = findNodes(states).sort((a, b) => b.router - a.router || a.level - b.level || a.name.localeCompare(b.name));
    const devices = findDevices(states, this._config.devices_entity);
    const wan = findWan(states, this._config.wan_entity);
    const key = JSON.stringify([nodes.map((n) => [n.mac, n.name, n.online, n.ip]), devices?.state, wan?.online, wan?.ip, this._es]);

    if (!this._form) {
      this._info = document.createElement("div");
      this._info.style.cssText = "padding:12px 14px;margin-bottom:16px;border-radius:12px;background:var(--secondary-background-color);line-height:1.5";
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (f) => L[f.name] || f.label || f.name;
      this._form.addEventListener("value-changed", (e) => this._changed(e.detail.value));
      this.append(this._info, this._form);
    }
    if (key !== this._key) {
      this._key = key;
      const state = (n) => (n.online ? L.online : n.seen ? L.offline : L.never);
      const list = nodes.map((n) => `<li>${n.online ? "🟢" : "🔴"} <b>${esc(n.model)}</b>${n.alias ? ` · ${esc(n.alias)}` : ` ·${n.mac.slice(-5)}`} — ${state(n)}${n.ip ? ` · ${esc(n.ip)}` : ""}</li>`).join("");
      const internet = wan ? (wan.online ? `🟢${wan.ip ? ` ${esc(wan.ip)}` : ""}` : `🔴 ${L.offline}`) : "";
      this._info.innerHTML = nodes.length
        ? `${L.found(nodes.length, devices ? Number(devices.state) || devices.attributes.devices.length : null, internet)}<ul style="margin:6px 0 0;padding-left:4px;list-style:none">${list}</ul>`
        : `⚠️ ${L.none}`;
      // One row for each node found: a name for the card and a switch to hide it.
      this._form.schema = [
        { name: "title", selector: { text: {} } },
        ...(nodes.length ? [{ type: "expandable", name: "", title: L.nodes(nodes.length), expanded: true, schema: nodes.map((n) => ({
          type: "grid", name: "", schema: [
            { name: `name_${n.mac.replace(/:/g, "")}`, label: `${n.model}${n.alias ? ` · ${n.alias}` : ` ·${n.mac.slice(-5)}`} (${state(n)})`, selector: { text: {} } },
            ...(n.router ? [] : [{ name: `hide_${n.mac.replace(/:/g, "")}`, label: L.hide, selector: { boolean: {} } }]),
          ] })) }] : []),
        { type: "grid", name: "", schema: [
          { name: "show_ip", selector: { boolean: {} } },
          { name: "show_wan", selector: { boolean: {} } },
          { name: "show_mac", selector: { boolean: {} } },
          { name: "show_logo", selector: { boolean: {} } },
          { name: "show_clients", selector: { boolean: {} } },
          { name: "show_guests", selector: { boolean: {} } },
          { name: "hide_never_seen", selector: { boolean: {} } },
        ] },
        { name: "sort_clients", selector: { select: { mode: "dropdown", options: [{ value: "signal", label: L.bySignal }, { value: "name", label: L.byName }] } } },
        { type: "expandable", name: "", title: L.more, schema: [
          { name: "show_tips", selector: { boolean: {} } },
          { name: "max_tips", selector: { number: { min: 1, max: 20, mode: "box" } } },
          { name: "weak_signal", selector: { number: { min: -95, max: -50, step: 1, unit_of_measurement: "dBm" } } },
          { name: "weak_link", selector: { number: { min: -95, max: -50, step: 1, unit_of_measurement: "dBm" } } },
        ] },
        { type: "expandable", name: "", title: L.sensors, schema: [
          { name: "devices_entity", selector: { entity: { domain: "sensor", integration: "asusrouter" } } },
          { name: "wan_entity", selector: { entity: { domain: "binary_sensor", integration: "asusrouter" } } },
        ] },
      ];
      this._nodes = nodes;
    }
    this._form.hass = this._hass;
    const data = { ...DEFAULTS, ...this._config };
    const names = Object.fromEntries(Object.entries(this._config.names || {}).map(([k, v]) => [mac(k), v]));
    const hide = new Set((this._config.hide || []).map(mac));
    for (const n of this._nodes) {
      const k = n.mac.replace(/:/g, "");
      data[`name_${k}`] = names[n.mac] || "";
      data[`hide_${k}`] = hide.has(n.mac);
    }
    this._form.data = data;
  }

  _changed(value) {
    const config = { type: this._config.type, ...value };
    const names = {};
    const hide = [];
    // Nodes not found now (unplugged, for instance) keep what they had.
    const keep = new Set(this._nodes.map((n) => n.mac));
    for (const [k, v] of Object.entries(this._config.names || {})) if (!keep.has(mac(k))) names[k] = v;
    for (const m of this._config.hide || []) if (!keep.has(mac(m))) hide.push(m);
    for (const n of this._nodes) {
      const k = n.mac.replace(/:/g, "");
      const nm = String(config[`name_${k}`] || "").trim();
      if (nm) names[n.mac.toUpperCase()] = nm;
      if (config[`hide_${k}`]) hide.push(n.mac.toUpperCase());
      delete config[`name_${k}`];
      delete config[`hide_${k}`];
    }
    if (Object.keys(names).length) config.names = names; else delete config.names;
    if (hide.length) config.hide = hide; else delete config.hide;
    // Only what differs from the defaults goes into the YAML.
    for (const [k, v] of Object.entries(DEFAULTS)) if (config[k] === v) delete config[k];
    for (const k of ["title", "devices_entity", "wan_entity"]) if (config[k] === "" || config[k] == null) delete config[k];
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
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
