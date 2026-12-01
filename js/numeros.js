// Seção "Quanto lixo eletrônico o Brasil gera"
// - Coletor: enche até 3% quando chega na tela (de cada 100 kg, só 3 tiveram coleta formal).
// - Balança: o Brasil gerou 2,44 milhões de toneladas de lixo eletrônico em 2022 (Global
//   E-waste Statistics Partnership), cerca de 77 kg por segundo. O visor mostra quantos
//   quilos, em média, desde que a página foi aberta.
// Sem JavaScript, ou com "reduzir movimento", o coletor já aparece cheio até 3%.
(function () {
    const KG_POR_ANO = 2443000000;
    const POR_SEGUNDO = KG_POR_ANO / (365 * 24 * 60 * 60);
    const formato = new Intl.NumberFormat('pt-BR');

    const coletor = document.querySelector('#numeros .coletor');
    if (coletor && document.documentElement.classList.contains('motion') && 'IntersectionObserver' in window) {
        const observador = new IntersectionObserver(itens => {
            if (!itens[0].isIntersecting) return;
            observador.disconnect();
            coletor.classList.add('encheu');
        }, { rootMargin: '0px 0px -15% 0px' });
        observador.observe(coletor);
    }

    // balança ao vivo
    const visor = document.getElementById('balanca-num');
    const falado = document.getElementById('contador');
    if (!visor) return;

    const inicio = Date.now();
    let ultimo = -1;

    function pesar() {
        const kg = Math.floor((Date.now() - inicio) / 1000 * POR_SEGUNDO);
        if (kg === ultimo) return;
        ultimo = kg;
        const texto = formato.format(kg);
        visor.textContent = texto;
        if (falado) falado.textContent = texto;
    }

    pesar();
    setInterval(pesar, 250);
})();
