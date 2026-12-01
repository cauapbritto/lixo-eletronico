// Cartões que viram, em "O que pode ser entregue"
// Na frente, o tipo de aparelho; atrás, o cuidado antes de entregar. Toque, clique, Enter
// ou espaço viram o cartão. O verso fica escondido do leitor de tela até o cartão virar
// (o botão avisa com aria-expanded). Sem JavaScript, frente e verso aparecem um embaixo
// do outro.
(function () {
    const lista = document.querySelector('.cartoes');
    if (!lista) return;

    const ROTULO = { frente: 'Como entregar', verso: 'Voltar' };

    lista.querySelectorAll('.cartao').forEach(cartao => {
        const botao = cartao.querySelector('.cartao-botao');
        const verso = cartao.querySelector('.cartao-verso');
        const rotulo = cartao.querySelector('.cartao-rotulo');
        if (!botao || !verso) return;

        function mostrar(virado) {
            cartao.classList.toggle('virado', virado);
            botao.setAttribute('aria-expanded', String(virado));
            verso.setAttribute('aria-hidden', String(!virado));
            if (rotulo) rotulo.textContent = virado ? ROTULO.verso : ROTULO.frente;
        }

        botao.addEventListener('click', () => mostrar(!cartao.classList.contains('virado')));
        botao.hidden = false;
        mostrar(false);
    });

    lista.classList.add('cartoes-ativos');
})();
