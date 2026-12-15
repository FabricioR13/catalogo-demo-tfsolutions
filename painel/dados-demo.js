// ─────────────────────────────────────────────────────────────────────────────
// DADOS DE EXEMPLO DO PAINEL — TF Solutions
// Monta o "banco" inicial do painel de demonstração a partir do nicho escolhido
// na loja (nichos.js): produtos, categorias, pedidos, vendas, caixa, estoque,
// avaliações e configurações. Tudo é gerado na hora, com datas dos últimos 45 dias.
// ─────────────────────────────────────────────────────────────────────────────
(function () {
  const params = new URLSearchParams(location.search);
  let nicho = params.get("nicho");
  try { if (!nicho) nicho = localStorage.getItem("tf-demo-nicho"); } catch (e) {}
  if (!nicho || typeof NICHOS === "undefined" || !NICHOS[nicho]) nicho = (typeof NICHOS_ORDEM !== "undefined" ? NICHOS_ORDEM : ["hamburgueria"])[0];
  window.NICHO_DEMO = nicho;
  window.FRASE_POST_DEMO = { hamburgueria: "Hoje tem hambúrguer!", galeteria: "Hoje tem galeto!", doceria: "Hoje tem docinho!", semijoias: "Novidades na loja!", roupas: "Novidades na loja!", acai: "Hoje tem açaí!", crepe: "Hoje tem crepe!" }[nicho] || "Hoje tem novidade!";

  // insumos, gastos e adicionais de cada nicho
  const EXTRA = {
    hamburgueria: {
      insumos: [["Pão brioche", "un", 120, 40, "Pães"], ["Blend 150g", "un", 80, 30, "Carnes"], ["Queijo cheddar", "fatias", 18, 40, "Frios"], ["Bacon", "kg", 3.5, 2, "Carnes"], ["Batata congelada", "kg", 22, 10, "Congelados"], ["Refrigerante lata", "un", 46, 24, "Bebidas"], ["Embalagem para lanche", "un", 260, 100, "Embalagens"]],
      complementos: ["Alface", "Tomate", "Cebola roxa", "Picles", "Maionese da casa"],
      adicionais: [["Bacon extra", 5, 2], ["Cheddar extra", 4, 1.5], ["Ovo", 3, 0.8], ["Blend extra", 9, 4.5]],
      compras: ["Carnes e frios", "Pães", "Batata e congelados"],
    },
    galeteria: {
      insumos: [["Galeto temperado", "un", 26, 15, "Carnes"], ["Polenta", "kg", 8, 4, "Acompanhamentos"], ["Maionese de batata", "kg", 5, 3, "Acompanhamentos"], ["Carvão", "sacos", 3, 4, "Outros"], ["Refrigerante 2L", "un", 14, 10, "Bebidas"], ["Marmitex", "un", 180, 80, "Embalagens"]],
      complementos: ["Farofa", "Salada verde", "Vinagrete"],
      adicionais: [["Polenta frita extra", 8, 2.5], ["Maionese extra", 7, 2], ["Pão de alho", 6, 1.8]],
      compras: ["Galetos e carnes", "Mercado e acompanhamentos", "Carvão e gás"],
    },
    doceria: {
      insumos: [["Leite condensado", "latas", 30, 12, "Laticínios"], ["Chocolate em barra", "kg", 4, 3, "Chocolates"], ["Creme de leite", "caixas", 24, 10, "Laticínios"], ["Farinha de trigo", "kg", 15, 5, "Secos"], ["Ovos", "dúzias", 6, 4, "Outros"], ["Forminhas", "un", 600, 200, "Embalagens"], ["Caixa para bolo", "un", 25, 10, "Embalagens"]],
      complementos: ["Granulado", "Confeito", "Raspas de chocolate"],
      adicionais: [["Recheio extra", 8, 3], ["Topo personalizado", 15, 4], ["Vela de número", 5, 2]],
      compras: ["Ingredientes e laticínios", "Chocolates", "Embalagens e forminhas"],
    },
    semijoias: {
      insumos: [["Brincos (reposição)", "pares", 34, 15, "Brincos"], ["Colares", "un", 21, 10, "Colares"], ["Anéis", "un", 28, 12, "Anéis"], ["Pulseiras", "un", 6, 10, "Pulseiras"], ["Caixinha para presente", "un", 70, 30, "Embalagens"], ["Saquinho de veludo", "un", 120, 40, "Embalagens"]],
      complementos: ["Embalagem para presente", "Cartão com mensagem"],
      adicionais: [["Embalagem premium", 8, 2.5], ["Gravação de nome", 20, 6]],
      compras: ["Reposição de peças", "Fornecedor de folheados", "Embalagens"],
    },
    roupas: {
      insumos: [["Camisetas básicas", "peças", 42, 20, "Camisetas"], ["Calças jeans", "peças", 9, 10, "Calças"], ["Vestidos", "peças", 15, 8, "Vestidos"], ["Moletons", "peças", 12, 6, "Inverno"], ["Sacolas", "un", 140, 50, "Embalagens"], ["Etiquetas", "un", 400, 100, "Embalagens"]],
      complementos: ["Embalagem para presente", "Troca em 7 dias"],
      adicionais: [["Ajuste de barra", 15, 5], ["Embalagem para presente", 6, 1.5]],
      compras: ["Compra no atacado", "Fornecedor de jeans", "Sacolas e etiquetas"],
    },
    acai: {
      insumos: [["Polpa de açaí", "litros", 34, 20, "Açaí"], ["Granola", "kg", 6, 3, "Complementos"], ["Leite em pó", "kg", 2, 3, "Complementos"], ["Morango", "kg", 4, 3, "Frutas"], ["Leite condensado", "latas", 18, 10, "Coberturas"], ["Copo 500ml", "un", 300, 150, "Embalagens"], ["Colher", "un", 800, 300, "Embalagens"]],
      complementos: ["Granola", "Leite em pó", "Banana", "Paçoca", "Leite condensado", "Morango"],
      adicionais: [["Nutella", 5, 2.2], ["Kiwi", 4, 1.5], ["Bis triturado", 3, 1]],
      compras: ["Polpa de açaí", "Frutas e complementos", "Copos e colheres"],
    },
    crepe: {
      insumos: [["Massa de crepe", "kg", 9, 5, "Massas"], ["Queijo muçarela", "kg", 4, 3, "Frios"], ["Presunto", "kg", 3, 2, "Frios"], ["Frango desfiado", "kg", 3, 2, "Carnes"], ["Chocolate", "kg", 2, 2, "Doces"], ["Palito para crepe", "un", 500, 200, "Embalagens"]],
      complementos: ["Orégano", "Catupiry", "Granulado"],
      adicionais: [["Catupiry extra", 4, 1.5], ["Bacon", 5, 2], ["Nutella", 6, 2.5]],
      compras: ["Frios e recheios", "Massa e farinha", "Doces e chocolates"],
    },
  };
  const NOMES = ["Ana Paula", "Bruno", "Carla", "Diego", "Eduarda", "Felipe", "Gabriela", "Henrique", "Isabela", "João Pedro", "Karina", "Lucas", "Mariana", "Natália", "Rafael", "Sabrina", "Tiago", "Vitória", "Juliana", "Marcos"];
  const BAIRROS = ["Girassóis", "Campo Belo", "Floresta", "Guajuviras", "Centro", "Vista Alegre"];
  const RUAS = ["Rua das Flores", "Av. Flores da Cunha", "Rua São Paulo", "Rua Ipiranga", "Rua dos Andradas", "Rua Getúlio Vargas"];
  const COMENTARIOS = [
    [5, "Chegou rapidinho e tudo muito bem embalado. Virei cliente!"], [5, "Atendimento nota 10, pedido certinho."], [5, "Melhor da região, sem dúvida."],
    [4, "Muito bom! Só demorou um pouquinho no sábado."], [5, "Fiz o pedido pelo site em 1 minuto, super prático."], [4, "Gostei bastante, vou pedir de novo."],
    [5, "Capricharam demais, obrigada!"], [3, "Bom, mas veio sem guardanapo."],
  ];

  const sorte = (() => { let s = 20261214; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const um = (a) => a[Math.floor(sorte() * a.length)];
  const arred = (v) => Math.round(v * 100) / 100;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const codigo = () => Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(sorte() * 31)]).join("");

  window.DADOS_DEMO = function () {
    const N = NICHOS[nicho], X = EXTRA[nicho] || EXTRA.hamburgueria;
    const db = { produtos: {}, categorias: {}, cupons: {}, configuracoes: {}, pedidos: {}, vendas: {}, caixa: {}, estoque: {}, estoqueMov: {}, avaliacoes: {}, contadores: {} };
    const prods = (N.produtos || []).filter((p) => Number(p.preco) > 0);
    prods.forEach((p, i) => { db.produtos[String(p.id)] = { ...p, id: Number(p.id), ativo: p.ativo !== false, ordemDestaque: p.destaque ? i + 1 : null }; });
    (N.categorias || []).filter((c) => c.id !== "all").forEach((c, i) => { db.categorias[c.id] = { ...c, ordem: i + 1 }; });
    const cupons = N.cupons && N.cupons.length ? N.cupons : [{ codigo: "BEMVINDO10", tipo: "percentual", valor: 10, valorMinimo: 30, ativo: true }, { codigo: "FRETEGRATIS", tipo: "fixo", valor: 5, valorMinimo: 50, ativo: true }];
    cupons.forEach((c, i) => { db.cupons["cupom" + i] = { valorMinimo: 0, validade: "", ativo: true, ...c }; });

    const horarios = Array.from({ length: 7 }, () => ({ aberto: true, abre: "08:00", fecha: "01:00" }));
    db.configuracoes.geral = {
      ...N.config,
      whatsapp: "5551982165186",
      horarioAtivo: true, horarios, toleranciaMin: 15, aceitarNoIntervalo: false,
      complementosLoja: X.complementos,
      adicionaisLoja: X.adicionais.map(([nome, preco, custo]) => ({ nome, preco, custo })),
      indisponiveis: [], indispEstoque: [], estoqueQuantidades: true,
      tempoEntrega: "40 a 60 min", entregaGratis: [], lojaPausada: false,
      pixChave: "demo@tfsolutions.com.br", pixNome: "TF Solutions Demo", pixCidade: "Cachoeirinha",
      enderecoLoja: "Rua de Exemplo, 123 — Cachoeirinha/RS",
      linkCatalogo: location.origin + location.pathname.replace(/painel\/?(index\.html)?$/, "") + "?nicho=" + nicho,
      mensagens: {},
    };

    // ── pedidos do site e vendas no balcão: últimos 45 dias ──
    const agora = new Date();
    const etapasHoje = ["entregue", "entregue", "entregue", "saiu", "preparo", "recebido", "recebido"];
    let nPed = 0, nVen = 0;
    for (let dias = 44; dias >= 0; dias--) {
      const dia = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - dias);
      const fds = [0, 5, 6].includes(dia.getDay());
      const qtdPed = dias === 0 ? etapasHoje.length : Math.round((fds ? 9 : 5) + sorte() * 5);
      let numeroDia = 0;
      for (let k = 0; k < qtdPed; k++) {
        let hora = um([11, 12, 13, 18, 19, 19, 20, 20, 21, 22]), min = Math.floor(sorte() * 60);
        if (dias === 0) { // pedidos de hoje espalhados entre as 8h (ou 1h atrás) e agora, os mais novos ainda em andamento
          const fim = agora.getHours() * 60 + agora.getMinutes(), ini = Math.min(Math.max(8 * 60, fim - 6 * 60), fim - 60);
          const t = Math.max(0, Math.round(ini + (fim - 5 - ini) * (k + 0.5) / etapasHoje.length)); hora = Math.floor(t / 60); min = t % 60; }
        const quando = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), hora, min);
        if (quando > agora) continue;
        const itens = Array.from({ length: 1 + Math.floor(sorte() * 3) }, () => { const p = um(prods); return { nome: p.nome, tamanho: "", quantidade: sorte() < 0.2 ? 2 : 1, preco: Number(p.preco), detalhes: "", produtoId: Number(p.id), extras: 0, adicionais: [], opcao: "" }; });
        const subtotal = arred(itens.reduce((s, i) => s + i.preco * i.quantidade, 0));
        const entrega = sorte() < 0.65, bairro = um(BAIRROS), taxa = entrega ? (bairro === "Girassóis" ? 0 : um([5, 6, 8])) : 0;
        const desconto = sorte() < 0.1 ? arred(subtotal * 0.1) : 0;
        const status = dias === 0 ? etapasHoje[k] : (sorte() < 0.04 ? "cancelado" : "entregue");
        const nome = um(NOMES);
        numeroDia++;
        db.pedidos["ped" + (++nPed)] = {
          numero: numeroDia, codigo: codigo(), dia: iso(quando), criadoEm: quando, origem: "site",
          tipo: entrega ? "entrega" : "retirada", bairro: entrega ? bairro : "", cliente: nome,
          telefone: "5551999999999", // número fictício: a demonstração nunca usa telefone de verdade
          endereco: entrega ? { rua: um(RUAS), numero: String(10 + Math.floor(sorte() * 900)), bairro, cep: "94900-000" } : null,
          observacoes: sorte() < 0.15 ? "Sem cebola, por favor." : "", talher: false, troco: "",
          pagamento: um(["Pix", "Pix", "Cartão de crédito", "Cartão de débito", "Dinheiro"]),
          status, pago: status === "entregue" || sorte() < 0.4, token: "demo" + nPed,
          etapas: status === "recebido" ? {} : { preparo: quando, ...(["saiu", "entregue"].includes(status) ? { saiu: quando } : {}), ...(status === "entregue" ? { entregue: quando } : {}) },
          itens, qtdItens: itens.reduce((a, i) => a + i.quantidade, 0), subtotal, desconto, taxaEntrega: taxa, total: arred(subtotal - desconto + taxa),
        };
      }
      if (dias === 0) db.contadores["pedidos-" + iso(dia)] = { n: numeroDia };
      // balcão (PDV)
      const qtdVen = dias === 0 ? 3 : Math.round(2 + sorte() * 4);
      for (let k = 0; k < qtdVen; k++) {
        let hora = um([10, 11, 14, 15, 16, 17, 19]);
        if (dias === 0) { const t = Math.max(0, agora.getHours() * 60 + agora.getMinutes() - 20 - k * 47); hora = Math.floor(t / 60); }
        const quando = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), hora, Math.floor(sorte() * 60));
        if (quando > agora) continue;
        const itens = Array.from({ length: 1 + Math.floor(sorte() * 2) }, () => { const p = um(prods); return { nome: p.nome, preco: Number(p.preco), qtd: 1, docId: String(p.id) }; });
        const total = arred(itens.reduce((s, i) => s + i.preco * i.qtd, 0));
        const forma = um(["pix", "pix", "credito", "debito", "dinheiro"]);
        db.vendas["ven" + (++nVen)] = { itens, subtotal: total, desconto: 0, total, pagamentos: [{ forma, valor: total }], pagamento: { pix: "Pix", credito: "Crédito", debito: "Débito", dinheiro: "Dinheiro" }[forma], cliente: sorte() < 0.3 ? um(NOMES) : null, cupom: null, criadoEm: quando };
      }
      // saídas do caixa
      const meio = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 9 + Math.floor(sorte() * 6), Math.floor(sorte() * 60));
      if (meio <= agora) {
        if (dia.getDay() === 2 || dia.getDay() === 5) db.caixa["cx" + dias + "a"] = { tipo: "saida", categoria: "Compras para a loja", descricao: um(X.compras), valor: arred(180 + sorte() * 320), forma: "PIX", origem: "manual", data: meio, criadoEm: meio };
        if (dia.getDay() === 1) db.caixa["cx" + dias + "b"] = { tipo: "saida", categoria: "Embalagens e descartáveis", descricao: "Embalagens da semana", valor: arred(60 + sorte() * 90), forma: "PIX", origem: "manual", data: meio, criadoEm: meio };
        if (dia.getDate() === 5) db.caixa["cx" + dias + "c"] = { tipo: "saida", categoria: "Aluguel", descricao: "Aluguel do ponto", valor: 1200, forma: "Transferência", origem: "manual", data: meio, criadoEm: meio };
        if (dia.getDate() === 10) db.caixa["cx" + dias + "d"] = { tipo: "saida", categoria: "Energia, água e gás", descricao: "Conta de luz", valor: arred(280 + sorte() * 80), forma: "Boleto", origem: "manual", data: meio, criadoEm: meio };
        if (dia.getDay() === 6) db.caixa["cx" + dias + "e"] = { tipo: "saida", categoria: "Entregador / combustível", descricao: "Diárias do motoboy", valor: arred(120 + sorte() * 60), forma: "Dinheiro", origem: "manual", data: meio, criadoEm: meio };
      }
    }
    // um gasto de hoje, para o "Saiu hoje" não ficar zerado
    const gastoHoje = new Date(agora - 2 * 3600e3);
    if (gastoHoje.getDate() === agora.getDate()) db.caixa.cxHoje = { tipo: "saida", categoria: "Compras para a loja", descricao: X.compras[0], valor: 86.4, forma: "PIX", origem: "manual", data: gastoHoje, criadoEm: gastoHoje };
    // ── estoque ──
    X.insumos.forEach(([nome, unidade, quantidade, minimo, grupo], i) => {
      db.estoque["est" + i] = { nome, unidade, quantidade, minimo, grupo, ingrediente: "", vinculos: [], porMl: false, criadoEm: new Date(agora - 20 * 864e5) };
      db.estoqueMov["mov" + i] = { itemId: "est" + i, nome, qtd: quantidade, motivo: "Primeira contagem", criadoEm: new Date(agora - 20 * 864e5) };
    });
    // ── avaliações ──
    COMENTARIOS.forEach(([nota, comentario], i) => {
      const quando = new Date(agora - (i * 3 + 1) * 864e5);
      db.avaliacoes["av" + i] = { pedidoId: "ped" + (i + 1), token: "demo", nota, comentario, nome: NOMES[i].split(" ")[0], permitirPublicar: true, aprovada: i % 3 !== 2, criadoEm: quando };
    });
    return db;
  };
})();
