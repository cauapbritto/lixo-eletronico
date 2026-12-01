// Teste "Isso vai para o ponto de coleta?"
// Seis coisas que todo mundo tem em casa. A pessoa diz para onde vai cada uma e vê a
// explicação. A resposta é anunciada para leitor de tela (aria-live) e o foco vai para
// o botão de seguir, para quem usa teclado. Sem JavaScript, a caixa fica escondida e um
// resumo aparece no lugar (noscript).
(function () {
    const ITENS = [
        {
            icone: 'battery',
            nome: 'Pilhas usadas do controle remoto',
            resposta: 'ponto',
            notas: [
                'Pilhas têm metais que não podem ir para o aterro comum.',
                'Junte num pote e leve quando tiver algumas. Lojas que vendem pilhas também têm que receber de volta.'
            ]
        },
        {
            icone: 'box',
            nome: 'Caixa de papelão do celular novo',
            resposta: 'nao',
            notas: [
                'A caixa é papel, não eletrônico.',
                'Mande para a coleta seletiva ou para uma cooperativa de recicláveis.'
            ]
        },
        {
            icone: 'plug',
            nome: 'Carregador com o fio desencapado',
            resposta: 'ponto',
            notas: [
                'Quebrado também vale, porque o cobre do fio é reaproveitado.',
                'Pare de usar, porque fio desencapado pode dar choque.'
            ]
        },
        {
            icone: 'battery-swollen',
            nome: 'Bateria de celular estufada',
            resposta: 'ponto',
            notas: [
                'No lixo comum, ela pode ser esmagada e pegar fogo.',
                'Não aperte nem fure. Leve num pote, longe do calor.'
            ]
        },
        {
            icone: 'foam',
            nome: 'Isopor e plástico bolha da caixa do notebook',
            resposta: 'nao',
            notas: [
                'Embalagem não é lixo eletrônico.',
                'Separe com os recicláveis, limpa e seca.'
            ]
        },
        {
            icone: 'phone',
            nome: 'Celular antigo que ainda liga',
            resposta: 'ponto',
            notas: [
                'Se ainda funciona, doar também é uma boa saída.',
                'Antes de entregar ou doar, apague seus dados e tire o chip.'
            ]
        }
    ];

    const RESPOSTA = {
        ponto: 'Vai para o ponto de coleta.',
        nao: 'Não é lixo eletrônico.'
    };

    const caixa = document.getElementById('teste-caixa');
    if (!caixa) return;

    const el = {
        jogo: document.getElementById('teste-jogo'),
        fim: document.getElementById('teste-fim'),
        progresso: document.getElementById('teste-progresso'),
        acertos: document.getElementById('teste-acertos'),
        barra: document.getElementById('teste-barra'),
        icone: document.getElementById('teste-icone'),
        nome: document.getElementById('teste-nome'),
        item: caixa.querySelector('.teste-item'),
        botoes: [...caixa.querySelectorAll('.tbtn')],
        retorno: document.getElementById('teste-retorno'),
        placar: document.getElementById('teste-placar'),
        pontinhos: document.getElementById('teste-pontinhos'),
        mensagem: document.getElementById('teste-mensagem'),
        recomecar: document.getElementById('teste-recomecar')
    };

    const movimento = document.documentElement.classList.contains('motion');
    const TOTAL = ITENS.length;
    let estado = { atual: 0, acertos: 0, respondido: false, resultados: [] };

    function animar(alvo) {
        if (!movimento) return;
        alvo.classList.remove('sobe');
        void alvo.offsetWidth; // recomeça a animação
        alvo.classList.add('sobe');
    }

    function mostrarItem() {
        const item = ITENS[estado.atual];
        estado.respondido = false;

        el.progresso.textContent = `Item ${estado.atual + 1} de ${TOTAL}`;
        el.acertos.textContent = `Acertos: ${estado.acertos}`;
        el.barra.style.width = `${(estado.atual / TOTAL) * 100}%`;
        el.icone.setAttribute('href', `#i-${item.icone}`);
        el.nome.textContent = item.nome;
        el.retorno.innerHTML = '';

        el.botoes.forEach(botao => {
            botao.disabled = false;
            botao.classList.remove('certo', 'errado', 'escolhido');
        });

        animar(el.item);
    }

    function responder(escolha) {
        if (estado.respondido) return;
        estado.respondido = true;

        const item = ITENS[estado.atual];
        const acertou = escolha === item.resposta;
        if (acertou) estado.acertos += 1;
        estado.resultados.push(acertou);

        el.acertos.textContent = `Acertos: ${estado.acertos}`;
        el.barra.style.width = `${((estado.atual + 1) / TOTAL) * 100}%`;

        el.botoes.forEach(botao => {
            const valor = botao.dataset.resposta;
            if (valor === item.resposta) botao.classList.add('certo');
            if (valor === escolha) botao.classList.add('escolhido');
            if (valor === escolha && !acertou) botao.classList.add('errado');
            botao.disabled = true;
        });

        const ultimo = estado.atual === TOTAL - 1;
        el.retorno.innerHTML = `
            <p class="retorno-veredito ${acertou ? 'certo' : 'errado'}">
                <svg class="icon" aria-hidden="true"><use href="#i-${acertou ? 'check' : 'x'}"/></svg>
                ${acertou ? 'Isso mesmo.' : 'Não é bem assim.'} ${RESPOSTA[item.resposta]}
            </p>
            <ul class="retorno-notas">
                ${item.notas.map(nota => `<li>${nota}</li>`).join('')}
            </ul>
            <button type="button" class="button button-primary" id="teste-seguir">
                ${ultimo ? 'Ver o resultado' : 'Próximo item'}
            </button>
        `;
        animar(el.retorno);

        const seguir = document.getElementById('teste-seguir');
        seguir.addEventListener('click', proximo);
        seguir.focus({ preventScroll: true });
        el.retorno.scrollIntoView({ behavior: movimento ? 'smooth' : 'auto', block: 'nearest' });
    }

    function mensagemFinal(acertos) {
        if (acertos === TOTAL) return 'Acertou tudo. Agora é juntar o que está parado na gaveta e levar a um ponto de coleta.';
        if (acertos >= TOTAL - 2) return 'Quase tudo certo. Releia as explicações e confira o que cada local recebe.';
        return 'Vale dar mais uma olhada na lista do que pode ser entregue.';
    }

    function proximo() {
        if (estado.atual < TOTAL - 1) {
            estado.atual += 1;
            mostrarItem();
            el.nome.focus({ preventScroll: true });
            return;
        }

        el.jogo.hidden = true;
        el.fim.hidden = false;
        el.placar.textContent = `${estado.acertos} de ${TOTAL}`;
        el.pontinhos.innerHTML = estado.resultados
            .map(acertou => `<li class="${acertou ? 'certo' : 'errado'}"></li>`)
            .join('');
        el.mensagem.textContent = mensagemFinal(estado.acertos);
        animar(el.fim);
        el.placar.focus({ preventScroll: true });
    }

    function recomecar() {
        estado = { atual: 0, acertos: 0, respondido: false, resultados: [] };
        el.fim.hidden = true;
        el.jogo.hidden = false;
        mostrarItem();
        el.nome.focus({ preventScroll: true });
    }

    el.botoes.forEach(botao => botao.addEventListener('click', () => responder(botao.dataset.resposta)));
    el.recomecar.addEventListener('click', recomecar);

    caixa.hidden = false;
    mostrarItem();
})();
