// ─────────────────────────────────────────────────────────────────────────────
// PLANOS NA DEMONSTRAÇÃO — TF Solutions
// Mostra em cada função do painel em qual plano ela entra (Prata, Ouro, Diamante)
// e um seletor "Ver como plano…": as funções que não entram no plano escolhido
// ficam com cadeado e uma explicação curta, sem esconder nada.
// ─────────────────────────────────────────────────────────────────────────────
(function () {
  const ORDEM = { prata: 1, ouro: 2, diamante: 3 };
  const NOME = { prata: "Prata", ouro: "Ouro", diamante: "Diamante" };
  const FUNCOES = {
    inicio: ["prata", "Resumo do dia: a loja aberta ou fechada, a pausa de pedidos e os pedidos de hoje. No Ouro, a pausa ganha o aviso de muitos pedidos; no Diamante, entram o dinheiro do dia e do mês, o estoque acabando e a pausa com mensagem própria."],
    produtos: ["prata", "Cadastre e edite produtos, fotos, preços e o que aparece na loja, direto do celular."],
    categorias: ["prata", "Organize a loja em categorias, com ícone ou foto em cada uma."],
    config: ["prata", "Nome, cores, logo, WhatsApp, Pix, horário de funcionamento, taxa por bairro e retirada. No Ouro entram entrega grátis por rua, link de avaliação no Google, bloqueio de horário e as mensagens para o cliente."],
    pedidos: ["prata", "Os pedidos do site chegam aqui na hora, com aviso sonoro. O que dá para fazer em cada pedido depende do plano (veja o quadro abaixo)."],
    disponivel: ["ouro", "Ligue e desligue sabores, complementos e adicionais que acabaram, sem tirar o produto da loja."],
    post: ["ouro", "Monta a imagem e o texto do dia para os grupos de WhatsApp e o status, com o link da loja."],
    cupons: ["ouro", "Crie cupons de desconto com valor mínimo e validade para divulgar."],
    avaliacoes: ["ouro", "O cliente avalia o pedido por um link, e você escolhe quais avaliações aparecem na loja."],
    pdv: ["diamante", "Venda no balcão com o mesmo cardápio do site, várias formas de pagamento e troco calculado."],
    estoque: ["diamante", "Controle de estoque com aviso de item acabando, lista de compras e baixa automática a cada venda."],
    painel: ["diamante", "Painel do mês: faturamento, ticket médio, lucro e comparação com o mês anterior."],
    caixa: ["diamante", "Entradas e saídas do caixa: vendas entram sozinhas e você anota os gastos para saber quanto sobrou."],
    relatorio: ["diamante", "Relatórios com gráficos: mais vendidos, horários de pico, formas de pagamento e clientes que mais compram."],
  };
  let plano = "diamante";

  const css = document.createElement("style");
  css.textContent = `
  .tf-plano-tag{margin-left:auto;font-size:.62rem;font-weight:800;letter-spacing:.03em;padding:2px 7px;border-radius:99px;text-transform:uppercase;line-height:1.4}
  .tf-plano-tag.prata{background:#e5e7eb;color:#374151}.tf-plano-tag.ouro{background:#fde68a;color:#78350f}.tf-plano-tag.diamante{background:#c7d2fe;color:#3730a3}
  .side-btn{display:flex;align-items:center;gap:8px}
  .side-btn.tf-bloq{opacity:.55}.side-btn.tf-bloq::after{content:"🔒";font-size:.75rem;margin-left:4px}
  .atalho.tf-bloq{opacity:.55}
  #tf-demo-faixa{position:sticky;top:0;z-index:60;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:center;padding:8px 12px;background:#15122b;color:#fff;font:600 13px Inter,system-ui,sans-serif}
  #tf-demo-faixa b{background:linear-gradient(90deg,#22d3ee,#8b5cf6,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent}
  #tf-demo-faixa .tf-planos{display:inline-flex;gap:4px;background:rgba(255,255,255,.08);padding:3px;border-radius:99px}
  #tf-demo-faixa button{font:inherit;font-size:12px;border:0;border-radius:99px;padding:5px 11px;cursor:pointer;background:transparent;color:#d8d4ea}
  #tf-demo-faixa button[aria-pressed="true"]{background:#fff;color:#15122b}
  #tf-demo-faixa a{color:#fff;opacity:.85;font-weight:500}
  #tf-demo-faixa select{font:inherit;font-size:12px;border-radius:8px;border:0;padding:4px 6px;background:#fff;color:#15122b}
  .tf-cadeado{position:relative;margin:0 0 14px;border:1px dashed #8b5cf6;border-radius:14px;padding:14px 16px;background:rgba(139,92,246,.08);display:flex;gap:12px;align-items:flex-start}
  .tf-cadeado i{font-size:1.2rem;color:#8b5cf6;margin-top:2px}
  .tf-cadeado strong{display:block;margin-bottom:2px}
  .tf-cadeado p{margin:0;font-size:.85rem;opacity:.85}
  .tab-panel.tf-trancado > :not(.tf-cadeado){filter:grayscale(.6);opacity:.55;pointer-events:none;user-select:none}
  .tf-explica{margin:0 0 12px;font-size:.84rem;opacity:.8;display:flex;gap:8px;align-items:center}
  .tf-ped-planos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 14px}
  .tf-ped-planos div{border:1px solid rgba(139,92,246,.35);border-radius:12px;padding:9px 11px;display:grid;gap:6px;align-content:start}
  .tf-ped-planos div.nao{opacity:.5;border-style:dashed}
  .tf-ped-planos p{margin:0;font-size:.8rem;line-height:1.4}.tf-ped-planos .tf-plano-tag{justify-self:start}
  body.tf-p-prata .ped-acoes a.btn:not(.btn-motoboy), body.tf-p-prata .ped-acoes button[onclick^="imprimirPedido"], body.tf-p-prata #btn-impressora,
  body.tf-p-prata .ped-fora .btn, body:not(.tf-p-diamante) .ped-pago, body:not(.tf-p-diamante) .btn-motoboy,
  body:not(.tf-p-diamante) #tab-pedidos button[onclick="abrirNovoPedido()"]{display:none!important}
  body:not(.tf-p-diamante) #tab-inicio .ini-cards, body:not(.tf-p-diamante) #ini-mes, body:not(.tf-p-diamante) #ini-estoque{opacity:.35;filter:grayscale(.8);pointer-events:none;user-select:none}
  .tf-ini-aviso{display:none;margin:0 0 8px;font-size:.78rem;opacity:.85;align-items:center;gap:8px}
  body:not(.tf-p-diamante) .tf-ini-aviso{display:flex}
  .atalho{position:relative}
  .atalho.tf-bloq{filter:grayscale(.7)}
  .atalho.tf-bloq::after{content:"🔒";position:absolute;top:6px;right:8px;font-size:.8rem}
  .tf-campo-bloq > :not(.tf-campo-aviso){opacity:.4;filter:grayscale(.7);pointer-events:none;user-select:none}
  .tf-el-bloq{opacity:.4;filter:grayscale(.7);pointer-events:none;user-select:none}
  .tf-campo-aviso{display:flex;gap:8px;align-items:center;margin:0 0 6px;font-size:.78rem;opacity:.9}
  body.tf-p-prata .pausa-op:has(input[value="demanda"]), body:not(.tf-p-diamante) .pausa-op:has(input[value="encerrou"]),
  body:not(.tf-p-diamante) .pausa-op:has(input[value="outro"]){display:none!important}
  .tf-pausa-nota{margin:8px 0 0;font-size:.78rem;opacity:.8}
  @media (max-width:860px){.tf-ped-planos{grid-template-columns:1fr}}
  @media (max-width:700px){#tf-demo-faixa{gap:6px 10px;padding:6px 8px;font-size:12px}#tf-demo-faixa .tf-longo{display:none}#tf-demo-faixa .tf-rotulo{display:none}#tf-demo-faixa a{font-size:11px}}
  `;
  document.head.appendChild(css);

  function faixa() {
    const f = document.createElement("div");
    f.id = "tf-demo-faixa";
    const nichos = (typeof NICHOS_ORDEM !== "undefined" ? NICHOS_ORDEM : []).map((k) => `<option value="${k}" ${k === window.NICHO_DEMO ? "selected" : ""}>${(NICHOS[k].meta || {}).label || k}</option>`).join("");
    f.innerHTML = `<span><b>Demonstração TF Solutions</b><span class="tf-longo"> · tudo aqui é de exemplo e volta ao começo quando você recarrega</span></span>
      <span><span class="tf-rotulo">Ramo: </span><select id="tf-nicho" aria-label="Trocar o ramo de exemplo">${nichos}</select></span>
      <span><span class="tf-rotulo">Ver como plano: </span><span class="tf-planos" role="group" aria-label="Ver como plano">${["prata", "ouro", "diamante"].map((p) => `<button type="button" data-plano="${p}" aria-pressed="${p === plano}">${NOME[p]}</button>`).join("")}</span></span>
      <a href="https://wa.me/5551982165186?text=${encodeURIComponent("Olá! Vi o painel de demonstração da TF Solutions e quero um para o meu negócio.")}" target="_blank" rel="noopener">Quero um painel assim</a>`;
    document.body.prepend(f);
    f.querySelector("#tf-nicho").onchange = (e) => { const u = new URL(location.href); u.searchParams.set("nicho", e.target.value); location.href = u.toString(); };
    f.querySelector(".tf-planos").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; plano = b.dataset.plano; f.querySelectorAll(".tf-planos button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); aplicar(); };
  }

  const tabDe = (el) => ((el.getAttribute("onclick") || "").match(/(?:mudarTab|irPara)\('([a-z]+)'/) || [])[1];
  function etiquetas() {
    document.querySelectorAll(".side-btn").forEach((b) => {
      const t = tabDe(b), f = FUNCOES[t]; if (!f || b.querySelector(".tf-plano-tag")) return;
      const s = document.createElement("span"); s.className = "tf-plano-tag " + f[0]; s.textContent = NOME[f[0]]; s.title = "Entra a partir do plano " + NOME[f[0]];
      b.appendChild(s);
    });
    // explicação curta no topo de cada tela
    Object.entries(FUNCOES).forEach(([t, [p, txt]]) => {
      const painel = document.getElementById("tab-" + t); if (!painel || painel.querySelector(".tf-explica")) return;
      const e = document.createElement("p"); e.className = "tf-explica"; e.innerHTML = `<span class="tf-plano-tag ${p}" style="margin:0">${NOME[p]}</span><span>${txt}</span>`;
      painel.prepend(e);
    });
  }
  // o que cada plano faz dentro de Pedidos
  const PEDIDOS = [
    ["prata", "Ver os pedidos chegando ao vivo, com som, e mudar a etapa: recebido, em preparo, saiu, entregue."],
    ["ouro", "Confirmar o pedido e avisar o cliente no WhatsApp a cada etapa, com a mensagem pronta (e a chave Pix), e imprimir a comanda na impressora térmica."],
    ["diamante", "Marcar como pago (vai para o caixa e os relatórios), mandar o endereço para o motoboy e lançar pedidos que chegaram pelo WhatsApp ou telefone."],
  ];
  function quadroPedidos() {
    const painel = document.getElementById("tab-pedidos"); if (!painel) return;
    let q = painel.querySelector(".tf-ped-planos");
    if (!q) { q = document.createElement("div"); q.className = "tf-ped-planos"; const ex = painel.querySelector(".tf-explica"); ex ? ex.after(q) : painel.prepend(q); }
    q.innerHTML = PEDIDOS.map(([p, txt]) => `<div class="${ORDEM[p] <= ORDEM[plano] ? "tem" : "nao"}"><span class="tf-plano-tag ${p}" style="margin:0">${NOME[p]}</span><p>${ORDEM[p] > ORDEM[plano] ? "🔒 " : ""}${p === "prata" ? "" : "+ "}${txt}</p></div>`).join("");
  }
  // Configurações: o básico do catálogo fica em todos os planos (taxa por bairro, retirada com dias e horários,
  // tempo de entrega, complemento extra). No Ouro entram: entrega grátis por rua, link de avaliação no Google,
  // bloqueio de um horário do dia e as mensagens para o cliente.
  const CAMPOS_OURO = ["config-entrega-gratis", "config-google-review"];   // só o campo (e o título dele)
  function camposConfig() {
    const tranca = ORDEM.ouro > ORDEM[plano];
    const aviso = '<span class="tf-plano-tag ouro" style="margin:0">Ouro</span><span>🔒 Entra a partir do plano Ouro</span>';
    // grupos inteiros
    const grupos = new Set();
    const bloq = document.getElementById("config-pausa-inicio")?.closest(".form-group.full") || document.getElementById("config-pausa-inicio")?.closest(".form-group")?.parentElement?.closest(".form-group");
    if (bloq) grupos.add(bloq);
    const msgs = document.querySelector(".msgs-cliente"); if (msgs) grupos.add(msgs);
    grupos.forEach((g) => {
      g.classList.toggle("tf-campo-bloq", tranca);
      let a = g.querySelector(":scope > .tf-campo-aviso");
      if (tranca && !a) { a = document.createElement("div"); a.className = "tf-campo-aviso"; a.innerHTML = aviso; g.prepend(a); }
      if (!tranca && a) a.remove();
    });
    // campos soltos dentro de um grupo liberado
    CAMPOS_OURO.forEach((id) => {
      const campo = document.getElementById(id); if (!campo) return;
      const rotulo = campo.previousElementSibling && campo.previousElementSibling.tagName === "LABEL" ? campo.previousElementSibling : null;
      [campo, rotulo].forEach((el) => el && el.classList.toggle("tf-el-bloq", tranca));
      const ref = rotulo || campo;
      let a = ref.previousElementSibling && ref.previousElementSibling.classList.contains("tf-campo-aviso") ? ref.previousElementSibling : null;
      if (tranca && !a) { a = document.createElement("div"); a.className = "tf-campo-aviso"; a.style.marginTop = "12px"; a.innerHTML = aviso; ref.before(a); }
      if (!tranca && a) a.remove();
    });
  }
  function avisoInicio() {
    const cards = document.querySelector("#tab-inicio .ini-cards"); if (!cards || document.querySelector(".tf-ini-aviso")) return;
    const a = document.createElement("p"); a.className = "tf-ini-aviso";
    a.innerHTML = '<span class="tf-plano-tag diamante" style="margin:0">Diamante</span><span>🔒 Quanto entrou, saiu e sobrou no dia e no mês, e o aviso de estoque</span>';
    cards.before(a);
  }
  function aplicar() {
    camposConfig(); avisoInicio();
    document.body.classList.remove("tf-p-prata", "tf-p-ouro", "tf-p-diamante");
    document.body.classList.add("tf-p-" + plano);
    quadroPedidos();
    const op = document.getElementById("pausa-opcoes");
    if (op) {
      let n = document.querySelector(".tf-pausa-nota");
      if (!n) { n = document.createElement("p"); n.className = "tf-pausa-nota"; op.after(n); }
      n.innerHTML = { prata: '<span class="tf-plano-tag prata" style="margin:0">Prata</span> Pausa rápida. No Ouro entra o aviso "Muitos pedidos agora"; no Diamante, "Encerramos por hoje" e mensagem própria.',
        ouro: '<span class="tf-plano-tag ouro" style="margin:0">Ouro</span> Pausa rápida e "Muitos pedidos agora". No Diamante entram "Encerramos por hoje" e mensagem própria.',
        diamante: '<span class="tf-plano-tag diamante" style="margin:0">Diamante</span> Todas as opções de pausa, inclusive mensagem própria.' }[plano];
      // se a opção marcada sumiu, volta para a pausa rápida
      const marcada = op.querySelector('input[name="pausa-motivo"]:checked');
      if (marcada && marcada.closest(".pausa-op").offsetParent === null) { op.querySelector('input[value="rapida"]').checked = true; if (typeof previaPausa === "function") previaPausa(); }
    }
    document.querySelectorAll(".side-btn, .atalho").forEach((b) => { const f = FUNCOES[tabDe(b)]; b.classList.toggle("tf-bloq", !!f && ORDEM[f[0]] > ORDEM[plano]); });
    document.querySelectorAll(".tab-panel").forEach((painel) => {
      const t = painel.id.replace("tab-", ""), f = FUNCOES[t];
      const tranca = !!f && ORDEM[f[0]] > ORDEM[plano];
      painel.classList.toggle("tf-trancado", tranca);
      let c = painel.querySelector(".tf-cadeado");
      if (tranca && !c) { c = document.createElement("div"); c.className = "tf-cadeado"; painel.prepend(c); }
      if (c && !tranca) c.remove();
      if (tranca) c.innerHTML = `<i class="fa-solid fa-lock"></i><div><strong>Esta função entra a partir do plano ${NOME[f[0]]}</strong><p>${f[1]} No plano ${NOME[plano]} ela não aparece. Mude o "Ver como plano" lá em cima para ver tudo.</p></div>`;
    });
  }

  function travarMensagens() {
    if (typeof window.avancarPedido !== "function" || window.avancarPedido.__tf) return;
    const orig = window.avancarPedido;
    window.avancarPedido = function (id, etapa, avisar) { return orig.call(this, id, etapa, plano === "prata" ? false : avisar); };
    window.avancarPedido.__tf = true;
  }
  function iniciar() {
    travarMensagens();
    faixa(); etiquetas(); aplicar();
    if (window.NICHO_DEMO !== "acai") document.querySelectorAll('[data-modelo="acai"]').forEach((b) => b.remove());
    const pf = document.getElementById("post-frase"); if (pf) pf.placeholder = window.FRASE_POST_DEMO || pf.placeholder;
    document.querySelectorAll('a[href="../"]').forEach((a) => { a.href = "../?nicho=" + window.NICHO_DEMO; });
    // login já preenchido
    const em = document.getElementById("email-input"), se = document.getElementById("senha-input");
    if (em && !em.value) em.value = "demo@tfsolutions.com.br";
    if (se && !se.value) se.value = "demonstracao";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
