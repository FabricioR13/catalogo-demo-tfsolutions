// ─────────────────────────────────────────────────────────────────────────────
// FIREBASE DE DEMONSTRAÇÃO — TF Solutions
// Imita a parte do Firebase (versão "compat") que o painel usa: Firestore e login.
// Tudo fica só na memória desta aba: qualquer pessoa pode mexer à vontade e,
// ao recarregar a página, os dados voltam ao começo. Nada é enviado para fora.
// Os dados iniciais vêm de dados-demo.js (window.DADOS_DEMO).
// ─────────────────────────────────────────────────────────────────────────────
(function () {
  class Timestamp {
    constructor(ms) { this._ms = ms; this.seconds = Math.floor(ms / 1000); this.nanoseconds = (ms % 1000) * 1e6; }
    toDate() { return new Date(this._ms); }
    toMillis() { return this._ms; }
    valueOf() { return this._ms; }
    static fromDate(d) { return new Timestamp(new Date(d).getTime()); }
    static fromMillis(ms) { return new Timestamp(ms); }
    static now() { return new Timestamp(Date.now()); }
  }
  const SENT = (tipo, valor) => ({ __fv: tipo, valor });
  const FieldValue = {
    serverTimestamp: () => SENT("ts"),
    increment: (n) => SENT("inc", n),
    arrayUnion: (...v) => SENT("union", v),
    arrayRemove: (...v) => SENT("remove", v),
    delete: () => SENT("del"),
  };

  const ms = (v) => v instanceof Timestamp ? v._ms : v instanceof Date ? v.getTime() : (v && typeof v.toDate === "function") ? v.toDate().getTime() : v;
  const clone = (v) => {
    if (v instanceof Timestamp) return v;
    if (v instanceof Date) return Timestamp.fromDate(v);
    if (Array.isArray(v)) return v.map(clone);
    if (v && typeof v === "object") { const o = {}; for (const k in v) o[k] = clone(v[k]); return o; }
    return v;
  };
  const autoId = () => Array.from({ length: 20 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 62)]).join("");

  // aplica um valor (com sentinelas) num objeto, aceitando "a.b.c"
  function aplicarCampo(alvo, caminho, valor) {
    const partes = caminho.split(".");
    let o = alvo;
    for (let i = 0; i < partes.length - 1; i++) { if (!o[partes[i]] || typeof o[partes[i]] !== "object") o[partes[i]] = {}; o = o[partes[i]]; }
    const ult = partes[partes.length - 1];
    if (valor && valor.__fv) {
      if (valor.__fv === "ts") o[ult] = Timestamp.now();
      else if (valor.__fv === "inc") o[ult] = (Number(o[ult]) || 0) + valor.valor;
      else if (valor.__fv === "union") o[ult] = [...new Set([...(Array.isArray(o[ult]) ? o[ult] : []), ...valor.valor])];
      else if (valor.__fv === "remove") o[ult] = (Array.isArray(o[ult]) ? o[ult] : []).filter((x) => !valor.valor.includes(x));
      else if (valor.__fv === "del") delete o[ult];
    } else o[ult] = clone(valor);
  }
  function resolverSentinelas(dados) {
    const out = {};
    for (const k in dados) {
      const v = dados[k];
      if (v && v.__fv) aplicarCampo(out, k, v);
      else if (v && typeof v === "object" && !(v instanceof Timestamp) && !(v instanceof Date) && !Array.isArray(v)) out[k] = resolverSentinelas(v);
      else out[k] = clone(v);
    }
    return out;
  }
  function mesclar(base, novo) {
    for (const k in novo) {
      const v = novo[k];
      if (v && v.__fv) aplicarCampo(base, k, v);
      else if (v && typeof v === "object" && !(v instanceof Timestamp) && !(v instanceof Date) && !Array.isArray(v) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) mesclar(base[k], v);
      else base[k] = clone(v);
    }
    return base;
  }

  // ── banco ──
  const banco = {}; // { colecao: Map(id -> dados) }
  const ouvintes = new Set();
  const col = (nome) => (banco[nome] = banco[nome] || new Map());
  let avisoPendente = false;
  function avisar() {
    if (avisoPendente) return; avisoPendente = true;
    setTimeout(() => { avisoPendente = false; ouvintes.forEach((o) => { try { o(); } catch (e) { console.error(e); } }); }, 0);
  }

  function snapDoc(colecao, id) {
    const dados = col(colecao).get(id);
    return { id, exists: dados !== undefined, ref: docRef(colecao, id), data: () => (dados ? clone(dados) : undefined), get: (c) => dados ? dados[c] : undefined };
  }
  function docRef(colecao, id) {
    id = id === undefined ? autoId() : String(id);
    return {
      id, path: `${colecao}/${id}`, _col: colecao,
      async get() { return snapDoc(colecao, id); },
      async set(dados, opcoes) { escrever("set", colecao, id, dados, opcoes); },
      async update(dados) {
        if (!col(colecao).has(id)) { const e = new Error("Documento não existe"); e.code = "not-found"; throw e; }
        escrever("update", colecao, id, dados);
      },
      async delete() { escrever("delete", colecao, id); },
      onSnapshot(cb, erro) {
        const o = () => cb(snapDoc(colecao, id)); ouvintes.add(o); setTimeout(o, 0);
        return () => ouvintes.delete(o);
      },
      collection(sub) { return colecaoRef(`${colecao}/${id}/${sub}`); },
    };
  }
  function escrever(tipo, colecao, id, dados, opcoes) {
    const c = col(colecao);
    if (tipo === "delete") c.delete(id);
    else if (tipo === "set") {
      if (opcoes && opcoes.merge && c.has(id)) c.set(id, mesclar(c.get(id), dados));
      else c.set(id, resolverSentinelas(dados));
    } else if (tipo === "update") c.set(id, mesclar(c.get(id) || {}, dados));
    avisar();
  }
  function pegar(obj, caminho) { return caminho.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj); }
  function consulta(colecao, filtros = [], ordem = [], limite = null) {
    const executar = () => {
      let itens = [...col(colecao).entries()];
      filtros.forEach(({ campo, op, valor }) => {
        itens = itens.filter(([, d]) => {
          const a = ms(pegar(d, campo)), b = ms(valor);
          switch (op) {
            case "==": return a === b;
            case "!=": return a !== b && a !== undefined;
            case ">=": return a !== undefined && a >= b;
            case "<=": return a !== undefined && a <= b;
            case ">": return a !== undefined && a > b;
            case "<": return a !== undefined && a < b;
            case "in": return Array.isArray(b) && b.includes(a);
            case "array-contains": return Array.isArray(pegar(d, campo)) && pegar(d, campo).includes(valor);
            default: return true;
          }
        });
      });
      ordem.forEach(({ campo, dir }) => {
        itens.sort(([, x], [, y]) => { const a = ms(pegar(x, campo)), b = ms(pegar(y, campo)); const c = a < b ? -1 : a > b ? 1 : 0; return dir === "desc" ? -c : c; });
      });
      if (limite != null) itens = itens.slice(0, limite);
      return itens;
    };
    let anteriores = null;
    const montarSnap = (mudancas) => {
      const docs = executar().map(([id]) => snapDoc(colecao, id));
      return { docs, size: docs.length, empty: !docs.length, forEach: (f) => docs.forEach(f), docChanges: () => mudancas || docs.map((d) => ({ type: "added", doc: d })) };
    };
    return {
      where: (campo, op, valor) => consulta(colecao, [...filtros, { campo, op, valor }], ordem, limite),
      orderBy: (campo, dir = "asc") => consulta(colecao, filtros, [...ordem, { campo, dir }], limite),
      limit: (n) => consulta(colecao, filtros, ordem, n),
      limitToLast: (n) => consulta(colecao, filtros, ordem, n),
      startAfter: () => consulta(colecao, filtros, ordem, limite),
      async get() { return montarSnap(); },
      onSnapshot(cb, erro) {
        const o = () => {
          const atual = executar().map(([id, d]) => id + ":" + JSON.stringify(d));
          const chave = atual.join("|");
          if (anteriores === chave) return;
          const mud = anteriores === null ? null : [{ type: "modified" }];
          anteriores = chave; cb(montarSnap(mud));
        };
        ouvintes.add(o); setTimeout(o, 0);
        return () => ouvintes.delete(o);
      },
    };
  }
  function colecaoRef(nome) {
    const q = consulta(nome);
    return Object.assign(q, {
      id: nome.split("/").pop(),
      doc: (id) => docRef(nome, id),
      async add(dados) { const ref = docRef(nome); escrever("set", nome, ref.id, dados); return ref; },
    });
  }

  const firestore = {
    collection: (nome) => colecaoRef(nome),
    doc: (caminho) => { const p = caminho.split("/"); return docRef(p.slice(0, -1).join("/"), p[p.length - 1]); },
    batch() {
      const ops = [];
      return {
        set(ref, d, o) { ops.push(() => escrever("set", ref._col, ref.id, d, o)); return this; },
        update(ref, d) { ops.push(() => escrever("update", ref._col, ref.id, d)); return this; },
        delete(ref) { ops.push(() => escrever("delete", ref._col, ref.id)); return this; },
        async commit() { ops.forEach((f) => f()); },
      };
    },
    async runTransaction(fn) {
      const tx = {
        get: (ref) => ref.get(),
        set(ref, d, o) { escrever("set", ref._col, ref.id, d, o); return tx; },
        update(ref, d) { escrever("update", ref._col, ref.id, d); return tx; },
        delete(ref) { escrever("delete", ref._col, ref.id); return tx; },
      };
      return fn(tx);
    },
    settings() {}, enablePersistence: async () => {},
  };

  // ── login de demonstração ──
  const ouvintesAuth = new Set();
  const auth = {
    currentUser: null, languageCode: "pt",
    onAuthStateChanged(cb) { ouvintesAuth.add(cb); setTimeout(() => cb(auth.currentUser), 0); return () => ouvintesAuth.delete(cb); },
    async setPersistence() {},
    async signInWithEmailAndPassword(email) {
      auth.currentUser = { email: String(email || "demo@tfsolutions.com.br").toLowerCase(), uid: "demo" };
      ouvintesAuth.forEach((cb) => setTimeout(() => cb(auth.currentUser), 0));
      return { user: auth.currentUser };
    },
    async signOut() { auth.currentUser = null; ouvintesAuth.forEach((cb) => setTimeout(() => cb(null), 0)); },
    async sendPasswordResetEmail() {},
  };

  // carrega os dados iniciais
  const inicial = (window.DADOS_DEMO && window.DADOS_DEMO()) || {};
  Object.entries(inicial).forEach(([nome, docs]) => Object.entries(docs).forEach(([id, d]) => col(nome).set(id, resolverSentinelas(d))));
  // qualquer e-mail é "admin" na demonstração
  const getAdmins = col("admins");
  const origGet = getAdmins.get.bind(getAdmins), origHas = getAdmins.has.bind(getAdmins);
  getAdmins.get = (id) => origGet(id) || { email: id };
  getAdmins.has = () => true;

  const firestoreFn = () => firestore;
  firestoreFn.FieldValue = FieldValue;
  firestoreFn.Timestamp = Timestamp;
  const authFn = () => auth;
  authFn.Auth = { Persistence: { LOCAL: "local", SESSION: "session", NONE: "none" } };
  window.firebase = { initializeApp: () => ({}), firestore: firestoreFn, auth: authFn, apps: [{}] };
  window.__bancoDemo = banco;
})();
