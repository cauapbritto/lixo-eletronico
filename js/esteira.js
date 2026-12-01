// Esteira de triagem
// As peças andam da esquerda até o fim da esteira e caem no coletor do EcoPontos, uma de
// cada vez. Cada vaga da esteira recebe a próxima peça da lista quando recomeça a viagem,
// então elas nunca se repetem em sequência. Peças e faixas da lona andam na mesma
// velocidade. Para com o mouse em cima (CSS) ou com um toque, que liga e desliga.
// Sem JavaScript ou com "reduzir movimento", a esteira fica parada com as peças em fila.
(function () {
    const esteira = document.getElementById('esteira');
    if (!esteira || !document.documentElement.classList.contains('motion')) return;

    const VELOCIDADE = 45;  // pixels por segundo
    const QUEDA = 0.75;     // segundos que a peça leva para cair no coletor
    const ESPACO = 150;     // distância entre o começo de uma peça e o da seguinte
    const FAIXA = 28;       // distância entre as faixas da lona, igual ao CSS
    const GIROS = ['-3deg', '2deg', '-1deg', '3deg', '0deg', '-2deg'];

    const trilho = esteira.querySelector('.esteira-trilho');
    const coletor = esteira.querySelector('.esteira-coletor');
    const modelo = [...trilho.children].map(peca => ({
        icone: peca.dataset.icone,
        nome: peca.querySelector('span').textContent
    }));

    const estilo = document.createElement('style');
    document.head.appendChild(estilo);

    let proxima = 0;

    function preencher(peca, indice) {
        const item = modelo[indice % modelo.length];
        peca.innerHTML = `<svg class="icon"><use href="#i-${item.icone}"/></svg><span>${item.nome}</span>`;
        peca.style.setProperty('--r', GIROS[indice % GIROS.length]);
    }

    function montar() {
        const largura = 92;
        const fimDaLona = coletor.offsetLeft - 2;
        const de = -largura - 24;
        // a peça começa a cair quando o meio dela passa da ponta da lona
        const ate = fimDaLona - largura / 2 + 8;
        const viagem = (ate - de) / VELOCIDADE;
        const duracao = viagem + QUEDA;
        const fimDaViagem = ((viagem / duracao) * 100).toFixed(2);
        const vagas = Math.max(3, Math.round((ate - de + QUEDA * VELOCIDADE) / ESPACO));

        estilo.textContent = `
            @keyframes viagem {
                0% { transform: translate(${de}px, 0) rotate(var(--r)); }
                ${fimDaViagem}% { transform: translate(${ate}px, 0) rotate(var(--r)); animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.6); }
                100% { transform: translate(${ate + 70}px, 96px) rotate(calc(var(--r) + 35deg)); }
            }`;

        trilho.textContent = '';
        for (let i = 0; i < vagas; i++) {
            const peca = document.createElement('li');
            peca.className = 'peca';
            // a vaga com mais viagem feita (a mais à direita) recebe a primeira peça da lista
            preencher(peca, vagas - 1 - i);
            peca.style.setProperty('--dur', `${duracao.toFixed(2)}s`);
            peca.style.setProperty('--atraso', `${(-(i / vagas) * duracao).toFixed(2)}s`);
            peca.addEventListener('animationiteration', () => {
                preencher(peca, proxima++);
                // a peça acabou de cair: o coletor dá um pulinho
                coletor.classList.remove('recebeu');
                void coletor.offsetWidth;
                coletor.classList.add('recebeu');
            });
            trilho.appendChild(peca);
        }
        proxima = vagas;

        esteira.style.setProperty('--dur-lona', `${(FAIXA / VELOCIDADE).toFixed(3)}s`);
        esteira.classList.add('esteira-viva');
    }

    montar();

    let relogio = 0;
    let larguraAntes = window.innerWidth;
    window.addEventListener('resize', () => {
        if (window.innerWidth === larguraAntes) return; // a barra do celular some e volta: não remonta
        larguraAntes = window.innerWidth;
        clearTimeout(relogio);
        relogio = setTimeout(montar, 200);
    });

    esteira.addEventListener('pointerup', event => {
        if (event.pointerType === 'mouse') return;
        esteira.classList.toggle('parada');
    });
})();
