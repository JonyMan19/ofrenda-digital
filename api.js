// Comunicación con Supabase usando solo fetch (sin librerías externas = menos cosas que fallen).
(function () {
  const C = window.OFRENDA || {};
  const limpia = (s) => String(s || "").replace(/[\s"'“”]/g, "");
  // tolera errores comunes: espacios, "/" final o "/rest/v1" pegado de más
  const BASE = limpia(C.SUPABASE_URL).replace(/\/rest\/v1.*$/, "").replace(/\/+$/, "");
  C.SUPABASE_KEY = limpia(C.SUPABASE_KEY);
  const BUCKET = "ofrendas";
  const TABLA = "/rest/v1/recuerdos";

  function configurado() {
    return BASE.startsWith("http") && C.SUPABASE_KEY && !C.SUPABASE_KEY.startsWith("PEGA_");
  }
  function hdr(extra, token) {
    const h = Object.assign({ apikey: C.SUPABASE_KEY }, extra || {});
    if (token) h.Authorization = "Bearer " + token;
    return h;
  }
  async function pedir(ruta, opts) {
    if (!configurado()) throw new Error("Falta configurar config.js");
    let r;
    try { r = await fetch(BASE + ruta, opts); }
    catch (e) { const err = new Error("No se pudo conectar a " + BASE + " (¿URL mal escrita o sin internet?)"); err.status = 0; throw err; }
    if (!r.ok) {
      let t = ""; try { t = await r.text(); } catch (e) {}
      const err = new Error("HTTP " + r.status + " " + t.slice(0, 200));
      err.status = r.status;
      throw err;
    }
    return r;
  }
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
        const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); }));

  const urlFoto = (archivo) => `${BASE}/storage/v1/object/public/${BUCKET}/${encodeURIComponent(archivo)}`;

  // ---------- público ----------
  async function enviar(d) {
    const archivo = uuid() + ".jpg";
    await pedir(`/storage/v1/object/${BUCKET}/${archivo}`, {
      method: "POST", headers: hdr({ "Content-Type": "image/jpeg", "x-upsert": "false" }), body: d.foto });
    await pedir(TABLA, {
      method: "POST", headers: hdr({ "Content-Type": "application/json", Prefer: "return=minimal" }),
      body: JSON.stringify({ tipo: d.tipo, nombre: d.nombre, nacimiento: d.nacimiento || "",
        fallecimiento: d.fallecimiento || "", dedicatoria: d.dedicatoria || "", archivo }) });
  }
  async function aprobadas() {
    const r = await pedir(`${TABLA}?select=*&estado=eq.aprobada&order=created_at.asc`, { headers: hdr() });
    return r.json();
  }

  // ---------- administrador ----------
  const LS = "ofrenda_admin";
  const sesion = {
    leer() { try { return JSON.parse(localStorage.getItem(LS)); } catch (e) { return null; } },
    guardar(s) { try { localStorage.setItem(LS, JSON.stringify(s)); } catch (e) {} },
    borrar() { try { localStorage.removeItem(LS); } catch (e) {} },
  };
  async function tokenAuth(grant, cuerpo) {
    const r = await pedir(`/auth/v1/token?grant_type=${grant}`, {
      method: "POST", headers: hdr({ "Content-Type": "application/json" }), body: JSON.stringify(cuerpo) });
    const j = await r.json();
    const s = { access_token: j.access_token, refresh_token: j.refresh_token, email: (j.user && j.user.email) || "" };
    sesion.guardar(s); return s;
  }
  const login = (email, password) => tokenAuth("password", { email, password });
  async function renovar() {
    const s = sesion.leer(); if (!s || !s.refresh_token) throw new Error("sin sesión");
    return tokenAuth("refresh_token", { refresh_token: s.refresh_token });
  }
  // Ejecuta una llamada de admin; si el token venció lo renueva y reintenta una vez.
  async function conAuth(fn) {
    let s = sesion.leer(); if (!s) throw Object.assign(new Error("sin sesión"), { status: 401 });
    try { return await fn(s.access_token); }
    catch (e) {
      if (e.status !== 401) throw e;
      s = await renovar(); return fn(s.access_token);
    }
  }
  const todas = () => conAuth(async (t) => {
    const r = await pedir(`${TABLA}?select=*&order=created_at.desc`, { headers: hdr({}, t) }); return r.json(); });
  const cambiarEstado = (id, estado) => conAuth((t) => pedir(`${TABLA}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH", headers: hdr({ "Content-Type": "application/json", Prefer: "return=minimal" }, t),
    body: JSON.stringify({ estado }) }));
  const borrar = (x) => conAuth(async (t) => {
    await pedir(`${TABLA}?id=eq.${encodeURIComponent(x.id)}`, { method: "DELETE", headers: hdr({}, t) });
    try { await pedir(`/storage/v1/object/${BUCKET}/${encodeURIComponent(x.archivo)}`, { method: "DELETE", headers: hdr({}, t) }); }
    catch (e) { /* si la foto ya no existe, no pasa nada */ }
  });

  window.api = { BASE, KEY: C.SUPABASE_KEY, configurado, enviar, aprobadas, urlFoto, login, sesion, todas, cambiarEstado, borrar };
})();

// Utilidades de presentación (compartidas)
window.util = {
  esc: (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
  anio: (f) => { const m = /^(\d{4})/.exec(f || ""); return m ? m[1] : (f || ""); },
  anios(x) {
    const n = this.anio(x.nacimiento), f = this.anio(x.fallecimiento);
    return n && f ? `${n} – ${f}` : n ? `Nació en ${n}` : f ? `Falleció en ${f}` : "";
  },
  papel(el, n) { for (let i = 0; i < n; i++) el.appendChild(document.createElement("span")); },
};

// QR local (sin internet externo): devuelve un <svg> con el código de la URL del formulario
window.util.qrSvg = function (texto, celda) {
  const q = qrcode(0, "M"); q.addData(texto); q.make();
  return q.createSvgTag({ cellSize: celda || 8, margin: 2, scalable: true });
};
window.util.urlInicio = () => new URL("index.html", location.href).href.replace(/index\.html$/, "");
