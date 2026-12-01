// Seções que se cobrem
// Em quatro passagens (topo → pontos de coleta, pontos → números, números → esteira e
// "O que pode ser entregue", teste → "Por que descartar"), a seção de cima para quando a
// pessoa chega no fim dela e a de baixo sobe por cima, como uma folha, escurecendo a de
// cima aos poucos. No fim da página, o rodapé aparece por baixo, como uma cortina.
//
// Cuidados:
// - só liga sem "reduzir movimento", e o rodapé só fica por baixo se couber inteiro na tela;
// - nada some antes de ser lido: uma seção mais alta que a tela só fica presa depois que o
//   fim dela chega ao pé da tela; uma mais baixa fica presa logo abaixo do cabeçalho, já
//   inteira à vista. Ela volta ao lugar dela assim que fica toda coberta (assim a busca do
//   navegador acha tudo no lugar certo);
// - links com # para algo dentro de uma seção presa vão para o lugar certo, e o foco do
//   teclado nunca fica escondido embaixo da seção que cobre.
(function () {
    const PRESAS = ['#inicio', '#pontos', '#numeros', '#teste']; // as seções que ficam por baixo
    const ESCURO = 0.5; // quanto a seção coberta escurece no fim da troca

    const raiz = document.documentElement;
    const cabecalho = document.querySelector('.header');
    const rodape = document.querySelector('.footer');
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');
    const secoes = PRESAS.map(s => document.querySelector(s)).filter(Boolean);
    let ligado = false;
    let quadro = 0;
    let medida = '';

    const folga = () => (cabecalho ? Math.max(0, cabecalho.getBoundingClientRect().bottom) : 0);
    // altura da tela sem a barra do navegador do celular (não muda quando a barra some)
    const tela = () => raiz.clientHeight;

    // mede como se nada estivesse preso; tira e devolve as classes na mesma tarefa, sem piscar
    function semFolhas(medir) {
        const capas = raiz.classList.contains('capas');
        const cortina = raiz.classList.contains('cortina');
        if (!capas && !cortina) return medir();
        raiz.classList.remove('capas', 'cortina');
        try {
            return medir();
        } finally {
            if (capas) raiz.classList.add('capas');
            if (cortina) raiz.classList.add('cortina');
        }
    }

    // a seção que cobre a de baixo (depois da esteira, se houver)
    function secaoQueCobre(s) {
        let e = s.nextElementSibling;
        while (e && e.tagName !== 'SECTION') e = e.nextElementSibling;
        return e;
    }

    function medir() {
        if (!ligado) return;
        const h = tela();
        const f = folga();
        secoes.forEach(s => {
            // alta: o pé dela fica no pé da tela; baixa: o topo fica logo abaixo do cabeçalho
            s.classList.add('capa');
            s.style.setProperty('--fixa', `${Math.round(Math.min(f, h - s.offsetHeight))}px`);
        });
        // até onde cada seção fica presa: quando a de baixo termina de cobrir
        semFolhas(() => {
            const y = window.pageYOffset;
            secoes.forEach(s => {
                const nova = secaoQueCobre(s);
                s.fimDaTroca = nova ? nova.getBoundingClientRect().top + y - f : Infinity;
            });
        });
        raiz.classList.toggle('cortina', !!rodape && rodape.offsetHeight <= h - f);
        pintar();
    }

    // só mexe no estilo quando o valor muda: trocar uma variável refaz o estilo da seção inteira
    function definir(el, nome, valor) {
        if (el.style.getPropertyValue(nome) !== valor) el.style.setProperty(nome, valor);
    }

    function pintar() {
        quadro = 0;
        if (!ligado) return;
        const h = tela();
        const f = folga();
        const y = window.pageYOffset;
        secoes.forEach(s => {
            if (!s.classList.contains('capa')) {
                s.style.removeProperty('--escuro');
                return;
            }
            // toda coberta: volta para o lugar dela na página (por baixo de tudo, ninguém vê a troca)
            const passou = y > s.fimDaTroca + 1;
            s.classList.toggle('passou', passou);
            if (passou) return;
            // a troca começa quando a folha de baixo encosta no pé da seção presa
            const proximo = s.nextElementSibling;
            const topo = proximo ? proximo.getBoundingClientRect().top : h;
            const altura = Math.max(1, Math.min(s.offsetHeight, h - f));
            const p = Math.max(0, Math.min(1, (f + altura - topo) / altura));
            definir(s, '--escuro', (ESCURO * p).toFixed(3));
        });
    }

    function agendar() {
        if (!quadro) quadro = requestAnimationFrame(pintar);
    }

    function ligar() {
        ligado = !reduzir.matches && secoes.length > 0;
        raiz.classList.toggle('capas', ligado);
        if (ligado) {
            medir();
            return;
        }
        raiz.classList.remove('cortina');
        secoes.forEach(s => {
            s.classList.remove('capa', 'passou');
            s.style.removeProperty('--fixa');
            s.style.removeProperty('--escuro');
        });
    }

    // posição de um elemento na página como se nada estivesse preso
    const topoNaPagina = el => semFolhas(() => el.getBoundingClientRect().top + window.pageYOffset);

    // navegador antigo não conhece behavior "instant": aí rola do jeito padrão
    function rolar(y, suave) {
        try {
            window.scrollTo({ top: y, behavior: suave ? 'smooth' : 'instant' });
        } catch (e) {
            window.scrollTo(0, y);
        }
    }

    function alvoPreso(hash) {
        if (!ligado || !hash || hash.length < 2) return null;
        let alvo = null;
        try {
            alvo = document.getElementById(decodeURIComponent(hash.slice(1)));
        } catch (e) {
            return null;
        }
        return alvo && alvo.closest('.capa') ? alvo : null;
    }

    function irPara(alvo, suave) {
        const margem = parseFloat(getComputedStyle(raiz).scrollPaddingTop) || 0;
        rolar(Math.max(0, Math.round(topoNaPagina(alvo) - margem)), suave);
    }

    // o meio do elemento aparece de verdade, sem nada por cima?
    function visivel(el) {
        const q = el.getBoundingClientRect();
        const x = q.left + Math.min(q.width / 2, 24);
        const y = q.top + q.height / 2;
        if (y < folga() || y > tela() || x < 0 || x > raiz.clientWidth) return false;
        const e = document.elementFromPoint(x, y);
        return !!e && (e === el || el.contains(e));
    }

    // link com # para dentro de uma seção presa: o navegador mediria a seção onde ela está
    // presa; aqui vamos para onde ela fica de verdade na página
    window.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest && event.target.closest('a[href^="#"]');
        if (!link) return;
        const hash = link.getAttribute('href');
        const alvo = alvoPreso(hash);
        if (!alvo) return;
        event.preventDefault();
        if (location.hash !== hash) history.pushState(null, '', hash);
        irPara(alvo, !reduzir.matches);
    });

    window.addEventListener('hashchange', () => {
        const alvo = alvoPreso(location.hash);
        if (alvo) irPara(alvo, false);
    });

    // foco do teclado num elemento coberto: volta a página até ele aparecer
    document.addEventListener('focusin', event => {
        if (!ligado) return;
        const el = event.target;
        const secao = el.closest && el.closest('.capa');
        if (!secao) return;
        requestAnimationFrame(() => {
            if (document.activeElement !== el || visivel(el)) return;
            const q = semFolhas(() => {
                const y = window.pageYOffset;
                return { topo: el.getBoundingClientRect().top + y, fim: secao.getBoundingClientRect().bottom + y };
            });
            const para = Math.min(q.fim - tela(), q.topo - folga() - 24);
            rolar(Math.max(0, Math.round(para)), false);
        });
    });

    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', () => {
        const agora = `${raiz.clientWidth}x${tela()}`;
        if (agora === medida) return;
        medida = agora;
        medir();
    });
    if (window.ResizeObserver) {
        // qualquer seção que muda de altura (foto que carrega, busca que filtra) muda as contas
        const observador = new ResizeObserver(() => { if (ligado) requestAnimationFrame(medir); });
        [document.querySelector('main'), rodape].forEach(el => { if (el) observador.observe(el); });
    }
    if (reduzir.addEventListener) reduzir.addEventListener('change', ligar);

    medida = `${raiz.clientWidth}x${tela()}`;
    ligar();
})();
