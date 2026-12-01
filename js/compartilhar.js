// Botão "Compartilhar a página": usa o menu de compartilhar do celular quando existe;
// no computador, copia o link; se nada disso der, abre o WhatsApp com o link pronto.
(function () {
    const botao = document.getElementById('share-btn');
    const aviso = document.getElementById('share-status');
    if (!botao) return;

    botao.addEventListener('click', () => {
        const url = window.location.href.split('#')[0];
        const dados = {
            title: 'EcoPontos',
            text: 'Onde descartar lixo eletrônico em Cuiabá: endereço, horário e o que cada local recebe.',
            url
        };
        const abrirWhatsApp = () => window.open(
            'https://wa.me/?text=' + encodeURIComponent(dados.text + ' ' + url), '_blank', 'noopener'
        );

        if (navigator.share) {
            navigator.share(dados).catch(() => {});
            return;
        }
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(url).then(
                () => { aviso.textContent = 'Link copiado. Agora é só colar na conversa.'; },
                abrirWhatsApp
            );
            return;
        }
        abrirWhatsApp();
    });
})();
