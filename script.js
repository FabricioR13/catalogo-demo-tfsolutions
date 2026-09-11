// ─── FIREBASE CONFIG ──────────────────────────────────────────────────────────
// TODO: preencher com as credenciais do Firebase deste projeto
const firebaseConfig = {
  apiKey: "AIzaSyDWjMVhV-nSfQ4GKdDwojfS-ztMDHk4TUA",
  authDomain: "pg-semijoias.firebaseapp.com",
  projectId: "pg-semijoias",
  storageBucket: "pg-semijoias.firebasestorage.app",
  messagingSenderId: "255257308436",
  appId: "1:255257308436:web:f08fe6e53c98bf7f8de601"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
// ─────────────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", async () => {
    // --- SELETORES GLOBAIS ---
    const cartIcon = document.querySelector(".cart-icon"),
        cartSidebar = document.querySelector(".cart-sidebar"),
        cartOverlay = document.querySelector(".cart-overlay"),
        closeCartBtn = document.querySelector(".close-cart-btn"),
        cartBody = document.querySelector(".cart-body"),
        cartBadge = document.querySelector(".cart-badge");
    const deliveryToggleBtns = document.querySelectorAll(".delivery-btn");
    const deliveryForm = document.getElementById("delivery-form-container"),
        pickupForm = document.getElementById("pickup-form-container");
    const trocoContainer = document.getElementById("troco-container");
    const couponInput = document.getElementById("coupon-input"),
        applyCouponBtn = document.getElementById("apply-coupon-btn"),
        couponFeedback = document.getElementById("coupon-feedback");
    const subtotalElem = document.getElementById("cart-subtotal"),
        cartDiscountElem = document.getElementById("cart-discount"),
        discountLineElem = document.querySelector(".discount-line"),
        totalElem = document.getElementById("cart-total");
    const finishOrderBtn = document.getElementById("finish-order-btn");
    // Seletores da barra inferior
    const viewCartBanner = document.querySelector(".view-cart-banner");
    const bannerTotalElem = document.getElementById("banner-total");
    const viewCartBannerBtn = document.querySelector(".view-cart-banner-btn");

    // Seletores do modal de detalhes do produto (carrossel de fotos)
    const detailOverlay = document.getElementById("detail-overlay"),
        detailModal = document.getElementById("detail-modal"),
        detailClose = document.getElementById("detail-close"),
        detailTrack = document.getElementById("detail-carousel-track"),
        detailPrev = document.getElementById("detail-prev"),
        detailNext = document.getElementById("detail-next"),
        detailDots = document.getElementById("detail-dots"),
        detailBadgeDestaque = document.getElementById("detail-badge-destaque"),
        detailNomeEl = document.getElementById("detail-nome"),
        detailDetailsEl = document.getElementById("detail-details"),
        detailDescricaoEl = document.getElementById("detail-descricao"),
        detailSizeSelect = document.getElementById("detail-size-select"),
        detailTagEl = document.getElementById("detail-tag"),
        detailPriceEl = document.getElementById("detail-price"),
        detailComprarBtn = document.getElementById("detail-comprar-btn");

    // Seletores do modal "Guia de tamanho de anel" (acessível só de um lugar: ao lado das categorias)
    const guiaOverlay = document.getElementById("guia-overlay"),
        guiaModal = document.getElementById("guia-modal"),
        guiaClose = document.getElementById("guia-close"),
        guiaTamanhoLink = document.getElementById("guia-tamanho-link");

    // Seletores do logo (ícone padrão ou imagem própria, definida pelo admin)
    const logoIconEl = document.getElementById("logo-icon"),
        logoImgEl = document.getElementById("logo-img");

    // Seletores para o sistema de filtro
    const categoriesBar = document.querySelector(".categories-bar");
    const searchInput = document.querySelector(".search-input");

    // --- CARREGAR PRODUTOS DO FIREBASE ---
    let produtos = [];
    try {
        const snap = await db.collection("produtos")
            .where("ativo", "!=", false)
            .get();
        produtos = snap.docs.map(d => ({ ...d.data() }));
    } catch (e) {
        console.error("Erro ao carregar produtos do Firebase:", e);
    }

    // --- CARREGAR CUPONS DO FIREBASE ---
    let coupons = [];
    try {
        const cuponsSnap = await db.collection("cupons").get();
        coupons = cuponsSnap.docs.map((d) => ({ docId: d.id, ...d.data() }));
    } catch (e) {
        console.error("Erro ao carregar cupons do Firebase:", e);
    }

    // --- CARREGAR CATEGORIAS DO FIREBASE ---
    // A barra de categorias da loja é montada a partir da coleção "categorias":
    // basta cadastrar/editar categorias pelo admin, sem precisar mexer neste arquivo.
    const CATEGORIAS_PADRAO = [
        { id: "anéis", nome: "Anéis", icone: "fa-ring" },
        { id: "pulseiras", nome: "Pulseiras", icone: "fa-circle-notch" },
        { id: "brincos", nome: "Brincos", icone: "fa-gem" },
    ];
    let categorias = [];
    try {
        const categoriasSnap = await db.collection("categorias").get();
        categorias = categoriasSnap.docs
            .map((d) => ({ ...d.data() }))
            .filter((c) => c.id !== "all"); // "Todos" já é gerado automaticamente
    } catch (e) {
        console.error("Erro ao carregar categorias do Firebase:", e);
    }
    if (!categorias.length) categorias = CATEGORIAS_PADRAO;

    // --- CARREGAR CONFIGURAÇÕES DA LOJA DO FIREBASE ---
    const CONFIG_PADRAO = {
        nomeLoja: "PG Semi Joias",
        whatsapp: "558182362638",
        retiradaDias: [0, 1, 2, 3, 4, 5, 6],
        retiradaHoraInicio: "08:00",
        retiradaHoraFim: "18:00",
        retiradaIntervalo: 60,
        bannerUrl: "",
        corPrimaria: "#B08D57",
        corSecundaria: "#1C1B1F",
        corDestaque: "#D4AF37",
        heroTag: "Coleção Exclusiva",
        heroTitulo: "Peças feitas para brilhar",
        heroSubtitulo: "Joias selecionadas com carinho para todos os momentos",
        heroCorFundo: "#0B1220",
        logoUrl: "",
        entregaDisponivel: true,
        retiradaDisponivel: true,
        sobreNome: "",
        sobreTexto: "",
        sobreFoto: "",
        sobreLink: "",
    };
    let configLoja = { ...CONFIG_PADRAO };
    try {
        const configDoc = await db.collection("configuracoes").doc("geral").get();
        if (configDoc.exists) configLoja = { ...CONFIG_PADRAO, ...configDoc.data() };
    } catch (e) {
        console.error("Erro ao carregar configurações da loja:", e);
    }

    // --- ESTADO DA APLICAÇÃO ---
    // (declarado antes de aplicarConfiguracoesDaLoja porque ela pode ajustar tipoEntrega)
    let carrinho = [],
        tipoEntrega = "delivery",
        appliedCoupon = null;

    // Variáveis de estado para filtros
    let categoriaAtiva = "all";
    let termoBusca = "";

    // Calcula se uma cor hexadecimal é "clara" (pra decidir se o texto por cima
    // dela deve ficar branco ou escuro, e continuar legível).
    const corEhClara = (hex) => {
        const c = (hex || "").replace("#", "");
        if (c.length !== 6) return false;
        const r = parseInt(c.substr(0, 2), 16) / 255,
            g = parseInt(c.substr(2, 2), 16) / 255,
            b = parseInt(c.substr(4, 2), 16) / 255;
        const lin = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
        const luminancia = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
        return luminancia > 0.5;
    };

    const aplicarConfiguracoesDaLoja = () => {
        document.title = configLoja.nomeLoja;

        const headerEl = document.querySelector("header");
        if (headerEl && configLoja.bannerUrl) {
            headerEl.style.backgroundImage = `url("${configLoja.bannerUrl}")`;
            headerEl.classList.add("header--banner");
        }

        const root = document.documentElement;
        if (configLoja.corPrimaria) root.style.setProperty("--primary-color", configLoja.corPrimaria);
        if (configLoja.corSecundaria) root.style.setProperty("--secondary-color", configLoja.corSecundaria);
        if (configLoja.corDestaque) root.style.setProperty("--accent-color", configLoja.corDestaque);

        const logoTitleEl = document.querySelector(".logo h1");
        if (logoTitleEl) logoTitleEl.textContent = configLoja.nomeLoja;

        // Logo: imagem própria (definida pelo admin) no lugar do ícone de diamante padrão
        if (configLoja.logoUrl) {
            logoImgEl.src = configLoja.logoUrl;
            logoImgEl.alt = configLoja.nomeLoja;
            logoImgEl.hidden = false;
            if (logoIconEl) logoIconEl.hidden = true;
        } else {
            logoImgEl.hidden = true;
            if (logoIconEl) logoIconEl.hidden = false;
        }

        const heroTagEl = document.querySelector(".hero-tag"),
            heroTituloEl = document.querySelector(".hero-content h2"),
            heroSubtituloEl = document.querySelector(".hero-content p"),
            heroSectionEl = document.querySelector(".hero-section");
        if (heroTagEl && configLoja.heroTag) heroTagEl.textContent = configLoja.heroTag;
        if (heroTituloEl && configLoja.heroTitulo) heroTituloEl.textContent = configLoja.heroTitulo;
        if (heroSubtituloEl && configLoja.heroSubtitulo) heroSubtituloEl.textContent = configLoja.heroSubtitulo;
        if (heroSectionEl && configLoja.heroCorFundo) {
            root.style.setProperty("--hero-bg-color", configLoja.heroCorFundo);
            // Se a cor escolhida for clara, troca o texto/tag pra tons escuros (senão fica ilegível)
            heroSectionEl.classList.toggle("hero-section--claro", corEhClara(configLoja.heroCorFundo));
        }

        const footerEl = document.querySelector("footer p");
        if (footerEl) {
            const ano = new Date().getFullYear();
            footerEl.textContent = `${ano} - ${configLoja.nomeLoja}. Todos os direitos reservados`;
        }

        const pickupDateInput = document.getElementById("pickup-date");
        if (pickupDateInput) {
            const hoje = new Date();
            pickupDateInput.min = hoje.toISOString().split("T")[0];
        }

        const pickupTimeSelect = document.getElementById("pickup-time");
        if (pickupTimeSelect) {
            const [hIni, mIni] = configLoja.retiradaHoraInicio.split(":").map(Number);
            const [hFim, mFim] = configLoja.retiradaHoraFim.split(":").map(Number);
            const inicioMin = hIni * 60 + mIni;
            const fimMin = hFim * 60 + mFim;
            const passo = configLoja.retiradaIntervalo || 60;
            let opcoes = `<option value="" disabled selected>Selecione</option>`;
            for (let m = inicioMin; m <= fimMin; m += passo) {
                const h = String(Math.floor(m / 60)).padStart(2, "0");
                const min = String(m % 60).padStart(2, "0");
                opcoes += `<option value="${h}:${min}">${h}:${min}</option>`;
            }
            pickupTimeSelect.innerHTML = opcoes;
        }

        // Disponibilidade de Entrega/Retirada (configurável pelo admin, ex: motoboy indisponível no dia)
        const entregaBtn = document.querySelector('.delivery-btn[data-option="delivery"]');
        const pickupBtn = document.querySelector('.delivery-btn[data-option="pickup"]');
        const entregaDisponivel = configLoja.entregaDisponivel !== false;
        const retiradaDisponivel = configLoja.retiradaDisponivel !== false;
        if (entregaBtn) entregaBtn.hidden = !entregaDisponivel;
        if (pickupBtn) pickupBtn.hidden = !retiradaDisponivel;
        if (!entregaDisponivel && retiradaDisponivel) {
            tipoEntrega = "pickup";
            entregaBtn?.classList.remove("active");
            entregaBtn?.setAttribute("aria-selected", "false");
            pickupBtn?.classList.add("active");
            pickupBtn?.setAttribute("aria-selected", "true");
            deliveryForm.style.display = "none";
            pickupForm.style.display = "block";
        } else if (entregaDisponivel && !retiradaDisponivel) {
            tipoEntrega = "delivery";
            pickupBtn?.classList.remove("active");
            pickupBtn?.setAttribute("aria-selected", "false");
            entregaBtn?.classList.add("active");
            entregaBtn?.setAttribute("aria-selected", "true");
            pickupForm.style.display = "none";
            deliveryForm.style.display = "block";
        }

        // Seção "Sobre a empreendedora" (opcional — só aparece se houver texto configurado)
        const aboutSection = document.getElementById("about-section");
        if (aboutSection && configLoja.sobreTexto) {
            const aboutNomeEl = document.getElementById("about-nome"),
                aboutTextoEl = document.getElementById("about-texto"),
                aboutPhotoEl = document.getElementById("about-photo");
            aboutNomeEl.textContent = configLoja.sobreNome || "";
            aboutTextoEl.textContent = configLoja.sobreTexto;
            if (configLoja.sobreFoto) {
                aboutPhotoEl.src = configLoja.sobreFoto;
                aboutPhotoEl.alt = configLoja.sobreNome || "";
                aboutPhotoEl.hidden = false;
            } else {
                aboutPhotoEl.hidden = true;
            }
            const aboutLinkEl = document.getElementById("about-link");
            if (aboutLinkEl) {
                if (configLoja.sobreLink) {
                    aboutLinkEl.href = configLoja.sobreLink;
                    aboutLinkEl.hidden = false;
                } else {
                    aboutLinkEl.hidden = true;
                }
            }
            aboutSection.hidden = false;
            const navSobreEl = document.getElementById("nav-sobre-link");
            if (navSobreEl) navSobreEl.hidden = false;
        }
    };
    aplicarConfiguracoesDaLoja();

    const formatarMoeda = (v) =>
        v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    const getScrollbarWidth = () =>
        window.innerWidth - document.documentElement.clientWidth;
    const lockScroll = () => {
        document.body.style.paddingRight = `${getScrollbarWidth()}px`;
        document.body.classList.add("no-scroll");
    };
    const unlockScroll = () => {
        document.body.style.paddingRight = "";
        document.body.classList.remove("no-scroll");
    };
    const abrirCarrinho = () => {
        cartSidebar.classList.add("show");
        cartOverlay.classList.add("show");
        lockScroll();
    };
    const fecharCarrinho = () => {
        cartSidebar.classList.remove("show");
        cartOverlay.classList.remove("show");
        unlockScroll();
    };

    // --- MODAL DE DETALHES DO PRODUTO (carrossel de fotos) ---
    // Mostra a foto principal + fotos extras (campo "galeria", cadastrado no admin) num
    // carrossel, além dos detalhes do produto. Abre ao clicar na foto do card.
    let detailFotos = [];
    let detailIndice = 0;
    let detailProdutoAtual = null;

    const renderDetailCarrossel = () => {
        detailTrack.innerHTML = detailFotos
            .map((src) => `<img src="${src}" alt="${detailProdutoAtual ? detailProdutoAtual.nome : ""}">`)
            .join("");
        const multiplas = detailFotos.length > 1;
        detailPrev.hidden = !multiplas;
        detailNext.hidden = !multiplas;
        detailDots.hidden = !multiplas;
        if (multiplas) {
            detailDots.innerHTML = detailFotos
                .map((_, i) => `<span data-i="${i}"></span>`)
                .join("");
        }
        atualizarPosicaoCarrossel();
    };

    const atualizarPosicaoCarrossel = () => {
        detailTrack.style.transform = `translateX(-${detailIndice * 100}%)`;
        detailDots.querySelectorAll("span").forEach((dot, i) => {
            dot.classList.toggle("active", i === detailIndice);
        });
    };

    const moverCarrossel = (delta) => {
        if (!detailFotos.length) return;
        detailIndice = (detailIndice + delta + detailFotos.length) % detailFotos.length;
        atualizarPosicaoCarrossel();
    };

    const abrirDetalhe = (produtoId) => {
        const produto = produtos.find((p) => p.id === produtoId);
        if (!produto) return;
        detailProdutoAtual = produto;
        detailFotos = [produto.imagem, ...(Array.isArray(produto.galeria) ? produto.galeria : [])].filter(Boolean);
        detailIndice = 0;
        renderDetailCarrossel();

        detailBadgeDestaque.hidden = !produto.destaque;
        detailNomeEl.textContent = produto.nome;

        const detalhes = [produto.material, produto.pedra, produto.tamanho].filter(Boolean).join(" · ");
        if (detalhes) { detailDetailsEl.textContent = detalhes; detailDetailsEl.hidden = false; }
        else { detailDetailsEl.hidden = true; }

        detailDescricaoEl.textContent = produto.descricao || "";

        const esgotado = produto.estoque !== undefined && produto.estoque !== null && Number(produto.estoque) <= 0;
        if (esgotado) {
            detailTagEl.textContent = "Esgotado";
            detailTagEl.className = "product-tag tag-esgotado";
            detailTagEl.hidden = false;
        } else if (produto.disponibilidade === "encomenda") {
            detailTagEl.textContent = `Sob encomenda${produto.prazoDias ? ` · ${produto.prazoDias} dias` : ""}`;
            detailTagEl.className = "product-tag tag-encomenda";
            detailTagEl.hidden = false;
        } else {
            detailTagEl.hidden = true;
        }

        // Seletor de tamanho: só aparece quando o produto tem mais de um tamanho
        // cadastrado no admin (campo "tamanhos") — o cliente precisa escolher antes de comprar.
        const temTamanhos = Array.isArray(produto.tamanhos) && produto.tamanhos.length > 1;
        if (temTamanhos) {
            detailSizeSelect.innerHTML =
                `<option value="" selected disabled>Escolha o tamanho</option>` +
                produto.tamanhos.map((t) => `<option value="${t}">${t}</option>`).join("");
            detailSizeSelect.hidden = false;
        } else {
            detailSizeSelect.hidden = true;
        }

        detailPriceEl.textContent = formatarMoeda(produto.preco);
        detailComprarBtn.disabled = esgotado;
        detailComprarBtn.textContent = esgotado ? "Esgotado" : "Comprar";

        detailOverlay.classList.add("show");
        detailModal.classList.add("show");
        lockScroll();
    };

    const fecharDetalhe = () => {
        detailOverlay.classList.remove("show");
        detailModal.classList.remove("show");
        detailProdutoAtual = null;
        unlockScroll();
    };

    detailClose.addEventListener("click", fecharDetalhe);
    detailOverlay.addEventListener("click", fecharDetalhe);
    detailPrev.addEventListener("click", () => moverCarrossel(-1));
    detailNext.addEventListener("click", () => moverCarrossel(1));
    detailDots.addEventListener("click", (e) => {
        const dot = e.target.closest("span[data-i]");
        if (!dot) return;
        detailIndice = Number.parseInt(dot.dataset.i);
        atualizarPosicaoCarrossel();
    });
    detailComprarBtn.addEventListener("click", () => {
        if (!detailProdutoAtual || detailComprarBtn.disabled) return;
        if (!detailSizeSelect.hidden && !detailSizeSelect.value) {
            alert("Escolha o tamanho antes de adicionar ao carrinho.");
            detailSizeSelect.focus();
            return;
        }
        adicionarAoCarrinho(detailProdutoAtual.id, null, detailSizeSelect.hidden ? null : detailSizeSelect.value);
        fecharDetalhe();
    });

    // --- MODAL "GUIA DE TAMANHO DE ANEL" ---
    const abrirGuia = (e) => {
        if (e) e.preventDefault();
        guiaOverlay.classList.add("show");
        guiaModal.classList.add("show");
        lockScroll();
    };
    const fecharGuia = () => {
        guiaOverlay.classList.remove("show");
        guiaModal.classList.remove("show");
        unlockScroll();
    };
    guiaClose.addEventListener("click", fecharGuia);
    guiaOverlay.addEventListener("click", fecharGuia);
    guiaTamanhoLink.addEventListener("click", abrirGuia);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (guiaModal.classList.contains("show")) fecharGuia();
            else if (detailModal.classList.contains("show")) fecharDetalhe();
        }
        if (detailModal.classList.contains("show") && detailFotos.length > 1) {
            if (e.key === "ArrowLeft") moverCarrossel(-1);
            if (e.key === "ArrowRight") moverCarrossel(1);
        }
    });

    const animacaoVoarParaCarrinho = (productCard) => {
        const productImg = productCard.querySelector(".product-img"),
            imgRect = productImg.getBoundingClientRect(),
            cartRect = cartIcon.getBoundingClientRect(),
            flyingImg = document.createElement("img");
        flyingImg.src = productImg.src;
        flyingImg.classList.add("product-image-fly");
        flyingImg.style.left = `${imgRect.left}px`;
        flyingImg.style.top = `${imgRect.top}px`;
        flyingImg.style.width = `${imgRect.width}px`;
        flyingImg.style.height = `${imgRect.height}px`;
        document.body.appendChild(flyingImg);
        requestAnimationFrame(() => {
            flyingImg.style.left = `${cartRect.left + cartRect.width / 2}px`;
            flyingImg.style.top = `${cartRect.top + cartRect.height / 2}px`;
            flyingImg.style.width = "0px";
            flyingImg.style.height = "0px";
            flyingImg.style.opacity = "0";
        });
        flyingImg.addEventListener("transitionend", () => flyingImg.remove());
    };

    // Monta a barra de categorias a partir da coleção "categorias" do Firestore
    const renderCategorias = () => {
        const botaoTodos = `
            <button class="category-btn active" data-category="all">
                <i class="fa-solid fa-border-all" aria-hidden="true"></i> Todos
            </button>`;
        const botoesCategorias = categorias
            .map(
                (c) => `
            <button class="category-btn" data-category="${c.id}">
                <i class="fa-solid ${c.icone || "fa-gem"}" aria-hidden="true"></i> ${c.nome}
            </button>`,
            )
            .join("");
        categoriesBar.innerHTML = botaoTodos + botoesCategorias;
    };

    // Função para filtrar e mostrar produtos
    const filtrarEMostrarProdutos = () => {
        let produtosFiltrados = produtos;

        // Filtro por categoria
        if (categoriaAtiva !== "all") {
            produtosFiltrados = produtosFiltrados.filter(
                (produto) => produto.categoria === categoriaAtiva,
            );
        }

        // Filtro por busca
        if (termoBusca.trim() !== "") {
            const termo = termoBusca.toLowerCase();
            produtosFiltrados = produtosFiltrados.filter(
                (produto) =>
                    produto.nome.toLowerCase().includes(termo) ||
                    (produto.descricao || "").toLowerCase().includes(termo),
            );
        }

        // Produtos em destaque aparecem primeiro (mantendo a ordem entre eles estável)
        produtosFiltrados = [...produtosFiltrados].sort(
            (a, b) => (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0),
        );

        // Renderizar produtos filtrados
        const container = document.querySelector(".products-container");
        if (produtosFiltrados.length === 0) {
            container.innerHTML = `
                        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: #999;">
                            <i class="fa-solid fa-box-open" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                            <p style="font-size: 1.2rem; font-weight: 600;">Nenhum produto encontrado</p>
                        </div>
                    `;
        } else {
            container.innerHTML = produtosFiltrados
                .map((p) => {
                    const detalhes = [p.material, p.pedra, p.tamanho]
                        .filter(Boolean)
                        .join(" · ");
                    const tagEncomenda =
                        p.disponibilidade === "encomenda"
                            ? `<span class="product-tag tag-encomenda">Sob encomenda${p.prazoDias ? ` · ${p.prazoDias} dias` : ""}</span>`
                            : "";
                    const esgotado =
                        p.estoque !== undefined &&
                        p.estoque !== null &&
                        Number(p.estoque) <= 0;
                    const tagEsgotado = esgotado
                        ? `<span class="product-tag tag-esgotado">Esgotado</span>`
                        : "";
                    const badgeDestaque = p.destaque
                        ? `<span class="product-badge-destaque"><i class="fa-solid fa-star" aria-hidden="true"></i> Destaque</span>`
                        : "";
                    // Seletor de tamanho: só aparece quando há mais de um tamanho cadastrado —
                    // o cliente precisa escolher um antes de conseguir comprar.
                    const temTamanhos = Array.isArray(p.tamanhos) && p.tamanhos.length > 1;
                    const seletorTamanho = temTamanhos
                        ? `<select class="product-size-select" aria-label="Escolha o tamanho de ${p.nome}">
                                <option value="" selected disabled>Escolha o tamanho</option>
                                ${p.tamanhos.map((t) => `<option value="${t}">${t}</option>`).join("")}
                           </select>`
                        : "";
                    return `
                        <div class="product-card${esgotado ? " produto-esgotado" : ""}" data-id="${p.id}">
                            ${badgeDestaque}
                            <img class="product-img" src="${p.imagem}" alt="${p.nome}" loading="lazy">
                            <div class="product-info">
                                <h3 class="product-name">${p.nome}</h3>
                                ${detalhes ? `<p class="product-details">${detalhes}</p>` : ""}
                                <p class="product-description">${p.descricao}</p>
                                ${esgotado ? tagEsgotado : tagEncomenda}
                                <p class="product-price">${formatarMoeda(p.preco)}</p>
                                ${seletorTamanho}
                                <button class="product-button"${esgotado ? " disabled" : ""}>${esgotado ? "Esgotado" : "Comprar"}</button>
                            </div>
                        </div>
                    `;
                })
                .join("");
        }
    };

    // Produtos com mais de um tamanho geram uma "chave" própria por tamanho no carrinho
    // (produtoId + tamanho), pra dar pra ter o mesmo produto em tamanhos diferentes como
    // itens separados. O controle de estoque continua somando as quantidades de TODOS os
    // tamanhos do mesmo produto, já que o estoque é cadastrado por produto, não por tamanho.
    const adicionarAoCarrinho = (produtoId, productCard, tamanho) => {
        const produto = produtos.find((p) => p.id === produtoId);
        if (!produto) return;

        const chave = tamanho ? `${produtoId}__${tamanho}` : String(produtoId);
        const qtdAtualTotal = carrinho
            .filter((item) => item.id === produtoId)
            .reduce((acc, item) => acc + item.quantidade, 0);
        if (
            produto.estoque !== undefined &&
            produto.estoque !== null &&
            qtdAtualTotal + 1 > Number(produto.estoque)
        ) {
            alert(
                `Ops! Só temos ${produto.estoque} unidade(s) de "${produto.nome}" disponível(is) no momento.`,
            );
            return;
        }

        if (productCard) animacaoVoarParaCarrinho(productCard);
        const itemNoCarrinho = carrinho.find((item) => item._chave === chave);
        if (itemNoCarrinho) itemNoCarrinho.quantidade++;
        else carrinho.push({ ...produto, quantidade: 1, tamanhoSelecionado: tamanho || null, _chave: chave });
        atualizarCarrinho();
    };

    const alterarQuantidade = (chave, acao) => {
        const item = carrinho.find((i) => i._chave === chave);
        if (!item) return;
        if (acao === "aumentar") {
            const produto = produtos.find((p) => p.id === item.id);
            const qtdAtualTotal = carrinho
                .filter((i) => i.id === item.id)
                .reduce((acc, i) => acc + i.quantidade, 0);
            if (
                produto &&
                produto.estoque !== undefined &&
                produto.estoque !== null &&
                qtdAtualTotal + 1 > Number(produto.estoque)
            ) {
                alert(
                    `Ops! Só temos ${produto.estoque} unidade(s) de "${produto.nome}" disponível(is) no momento.`,
                );
                return;
            }
            item.quantidade++;
        } else if (acao === "diminuir") {
            item.quantidade--;
            if (item.quantidade <= 0)
                carrinho = carrinho.filter((i) => i._chave !== chave);
        }
        atualizarCarrinho();
    };

    const atualizarCarrinho = () => {
        if (carrinho.length === 0) {
            cartBody.innerHTML = `<div class="cart-empty"><i class="fa-solid fa-box-open"></i><p>Seu carrinho está vazio.</p></div>`;
        } else {
            cartBody.innerHTML = carrinho
                .map(
                    (item) =>
                        `<div class="cart-item" data-key="${item._chave}">
                            <img src="${item.imagem}" alt="${item.nome}" class="cart-item-img">
                            <div class="cart-item-info">
                                <h4 class="cart-item-name">${item.nome}${item.tamanhoSelecionado ? ` <span class="cart-item-size">(Tam. ${item.tamanhoSelecionado})</span>` : ""}</h4>
                                <p class="cart-item-price">${formatarMoeda(item.preco)}</p>
                                <div class="cart-item-controls">
                                    <button class="quantity-btn" data-action="diminuir">-</button>
                                    <span class="quantity">${item.quantidade}</span>
                                    <button class="quantity-btn" data-action="aumentar">+</button>
                                </div>
                            </div>
                            <button class="remove-item-btn">&times;</button>
                        </div>`,
                )
                .join("");
        }
        const subtotal = carrinho.reduce(
            (acc, item) => acc + item.preco * item.quantidade,
            0,
        );

        if (
            appliedCoupon &&
            appliedCoupon.valorMinimo &&
            subtotal < appliedCoupon.valorMinimo
        ) {
            appliedCoupon = null;
            couponFeedback.textContent =
                "Cupom removido: o pedido não atinge mais o valor mínimo exigido.";
            couponFeedback.classList.remove("success");
            couponFeedback.classList.add("error");
        }

        const discountAmount = calcularDesconto(subtotal);
        const total = subtotal - discountAmount;
        subtotalElem.textContent = formatarMoeda(subtotal);
        if (discountAmount > 0) {
            cartDiscountElem.textContent = `- ${formatarMoeda(discountAmount)}`;
            discountLineElem.style.display = "flex";
        } else {
            discountLineElem.style.display = "none";
        }
        totalElem.textContent = formatarMoeda(total);
        cartBadge.textContent = carrinho.reduce(
            (acc, item) => acc + item.quantidade,
            0,
        );
        finishOrderBtn.disabled = carrinho.length === 0;

        if (carrinho.length > 0 && window.innerWidth <= 768) {
            bannerTotalElem.textContent = formatarMoeda(total);
            viewCartBanner.classList.add("show");
        } else {
            viewCartBanner.classList.remove("show");
        }
    };

    const calcularDesconto = (subtotal) => {
        if (!appliedCoupon) return 0;
        if (appliedCoupon.tipo === "fixo")
            return Math.min(appliedCoupon.valor, subtotal);
        return subtotal * (appliedCoupon.valor / 100);
    };

    const applyCoupon = () => {
        const code = couponInput.value.trim().toUpperCase();
        const subtotal = carrinho.reduce(
            (acc, item) => acc + item.preco * item.quantidade,
            0,
        );
        const foundCoupon = coupons.find((c) => c.codigo === code);
        couponFeedback.classList.remove("success", "error");

        if (!foundCoupon) {
            appliedCoupon = null;
            couponFeedback.textContent = "Cupom inválido.";
            couponFeedback.classList.add("error");
        } else if (foundCoupon.ativo === false) {
            appliedCoupon = null;
            couponFeedback.textContent = "Este cupom não está mais disponível.";
            couponFeedback.classList.add("error");
        } else if (
            foundCoupon.validade &&
            new Date(`${foundCoupon.validade}T23:59:59`) < new Date()
        ) {
            appliedCoupon = null;
            couponFeedback.textContent = "Este cupom expirou.";
            couponFeedback.classList.add("error");
        } else if (
            foundCoupon.valorMinimo &&
            subtotal < foundCoupon.valorMinimo
        ) {
            appliedCoupon = null;
            couponFeedback.textContent = `Pedido mínimo de ${formatarMoeda(
                foundCoupon.valorMinimo,
            )} para usar este cupom.`;
            couponFeedback.classList.add("error");
        } else {
            appliedCoupon = foundCoupon;
            couponFeedback.textContent = "Cupom aplicado!";
            couponFeedback.classList.add("success");
        }
        atualizarCarrinho();
    };

    const finalizarPedido = () => {
        let valid = true;
        let fieldsToValidate = [];

        if (tipoEntrega === "delivery") {
            fieldsToValidate = [
                "delivery-name",
                "delivery-phone",
                "delivery-cep",
                "delivery-address",
            ];
        } else {
            fieldsToValidate = ["pickup-name", "pickup-date", "pickup-time"];
        }

        if (tipoEntrega === "pickup") {
            const dataInput = document.getElementById("pickup-date");
            if (dataInput.value) {
                const [ano, mes, dia] = dataInput.value.split("-").map(Number);
                const diaSemana = new Date(ano, mes - 1, dia).getDay();
                if (!configLoja.retiradaDias.includes(diaSemana)) {
                    dataInput.classList.add("error");
                    alert("A loja não realiza retiradas no dia selecionado. Escolha outra data.");
                    return;
                }
            }
        }

        fieldsToValidate.forEach((id) => {
            const el = document.getElementById(id);
            let isFieldValid = el.value.trim() !== "";

            if (id.includes("name") && isFieldValid) {
                if (
                    el.value
                        .trim()
                        .split(" ")
                        .filter((word) => word).length < 2
                ) {
                    isFieldValid = false;
                }
            }

            if (!isFieldValid) {
                el.classList.add("error");
                valid = false;
            } else {
                el.classList.remove("error");
            }
        });

        if (!valid) {
            alert(
                "Por favor, preencha todos os campos obrigatórios marcados em vermelho.",
            );
            return;
        }

        const numeroWhatsApp = configLoja.whatsapp;
        const itensPedido = carrinho
            .map((item) => `  - ${item.quantidade}x ${item.nome}${item.tamanhoSelecionado ? ` (Tam. ${item.tamanhoSelecionado})` : ""}`)
            .join("\n");
        const subtotal = carrinho.reduce(
            (acc, item) => acc + item.preco * item.quantidade,
            0,
        );
        const discountAmount = calcularDesconto(subtotal);
        let cupomInfo = "";
        if (appliedCoupon) {
            cupomInfo = `\n*Cupom Aplicado:* ${appliedCoupon.codigo} (${formatarMoeda(
                discountAmount,
            )})`;
        }

        const personalizacao = document.getElementById("personalizacao-input")?.value.trim();
        const embrulharPresente = document.getElementById("gift-wrap-checkbox")?.checked;
        let extrasInfo = "";
        if (personalizacao) extrasInfo += `\n*Gravação/Personalização:* ${personalizacao}`;
        if (embrulharPresente) extrasInfo += `\n*Embalagem para presente:* Sim`;

        const total = subtotal - discountAmount;
        let mensagem = `*-- NOVO PEDIDO ${configLoja.nomeLoja} --*\n\n*Itens:*\n${itensPedido}\n\n*Subtotal:* ${formatarMoeda(
            subtotal,
        )}${cupomInfo}\n*Total:* ${formatarMoeda(
            total,
        )}${extrasInfo}\n\n-------------------------\n\n`;

        const paymentMethod = document.querySelector(
            'input[name="payment"]:checked',
        ).value;
        let paymentInfo = `*Forma de Pagamento:* ${paymentMethod}`;
        if (paymentMethod === "Dinheiro") {
            const troco = document.getElementById("troco-para").value;
            paymentInfo += troco
                ? ` (Troco para R$ ${troco})`
                : " (Não precisa de troco)";
        }

        if (tipoEntrega === "delivery") {
            const nome = document.getElementById("delivery-name").value;
            const phone = document.getElementById("delivery-phone").value;
            const address = document.getElementById("delivery-address").value;

            mensagem += `*Tipo de Pedido:* Entrega (Moto)\n\n*Nome:* ${nome}\n*Telefone:* ${phone}\n*Endereço:* ${address}\n\n${paymentInfo}`;
        } else {
            const nome = document.getElementById("pickup-name").value;
            const dataInput = document.getElementById("pickup-date").value;
            const hora = document.getElementById("pickup-time").value;
            const [year, month, day] = dataInput.split("-");
            const dataFormatada = `${day}/${month}/${year}`;

            mensagem += `*Tipo de Pedido:* Retirada\n\n*Nome para Retirada:* ${nome}\n*Data Agendada:* ${dataFormatada}\n*Hora Agendada:* ${hora}\n\n${paymentInfo}`;
        }

        const url = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensagem)}`;
        window.open(url, "_blank");
    };

    // --- EVENT LISTENERS ---
    cartIcon.addEventListener("click", abrirCarrinho);
    closeCartBtn.addEventListener("click", fecharCarrinho);
    cartOverlay.addEventListener("click", fecharCarrinho);
    applyCouponBtn.addEventListener("click", applyCoupon);
    finishOrderBtn.addEventListener("click", finalizarPedido);
    viewCartBannerBtn.addEventListener("click", abrirCarrinho);

    // Event listener para botões de categoria (delegado, pois os botões são gerados dinamicamente)
    categoriesBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".category-btn");
        if (!btn) return;
        // Remove classe active de todos os botões
        categoriesBar
            .querySelectorAll(".category-btn")
            .forEach((b) => b.classList.remove("active"));
        // Adiciona classe active no botão clicado
        btn.classList.add("active");
        // Atualiza categoria ativa
        categoriaAtiva = btn.dataset.category;
        // Filtra e mostra produtos
        filtrarEMostrarProdutos();
    });

    // Event listener para campo de busca
    searchInput.addEventListener("input", (e) => {
        termoBusca = e.target.value;
        filtrarEMostrarProdutos();
    });

    document
        .querySelector(".products-container")
        .addEventListener("click", (e) => {
            const productCard = e.target.closest(".product-card");
            if (!productCard) return;
            if (e.target.closest(".product-size-select")) return; // deixa o <select> funcionar normalmente
            if (e.target.matches(".product-button")) {
                const seletor = productCard.querySelector(".product-size-select");
                if (seletor && !seletor.value) {
                    alert("Escolha o tamanho antes de adicionar ao carrinho.");
                    seletor.focus();
                    return;
                }
                adicionarAoCarrinho(
                    Number.parseInt(productCard.dataset.id),
                    productCard,
                    seletor ? seletor.value : null,
                );
            } else {
                // Clicar em qualquer outra parte do card (foto, nome, descrição)
                // abre os detalhes do produto — só o botão "Comprar" adiciona direto.
                abrirDetalhe(Number.parseInt(productCard.dataset.id));
            }
        });
    cartBody.addEventListener("click", (e) => {
        const cartItem = e.target.closest(".cart-item");
        if (cartItem) {
            const chave = cartItem.dataset.key;
            if (e.target.matches(".quantity-btn"))
                alterarQuantidade(chave, e.target.dataset.action);
            if (e.target.matches(".remove-item-btn")) {
                carrinho = carrinho.filter((i) => i._chave !== chave);
                atualizarCarrinho();
            }
        }
    });

    deliveryToggleBtns.forEach((btn) =>
        btn.addEventListener("click", () => {
            deliveryToggleBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            tipoEntrega = btn.dataset.option;
            if (tipoEntrega === "delivery") {
                deliveryForm.style.display = "block";
                pickupForm.style.display = "none";
            } else {
                deliveryForm.style.display = "none";
                pickupForm.style.display = "block";
            }
        }),
    );

    document.querySelectorAll('input[name="payment"]').forEach((radio) => {
        radio.addEventListener("change", (e) => {
            trocoContainer.style.display =
                e.target.value === "Dinheiro" ? "block" : "none";
            document
                .querySelectorAll(".payment-option")
                .forEach((label) => label.classList.remove("selected"));
            e.target.closest(".payment-option").classList.add("selected");
        });
    });

    // Remove o erro ao digitar
    document
        .querySelectorAll(
            "#delivery-form-container input[required], #pickup-form-container input[required], #pickup-form-container select[required]",
        )
        .forEach((input) => {
            input.addEventListener("input", () => {
                if (input.value.trim() !== "") input.classList.remove("error");
            });
        });

    // --- INICIALIZAÇÃO ---
    renderCategorias();
    filtrarEMostrarProdutos();
    atualizarCarrinho();
});
