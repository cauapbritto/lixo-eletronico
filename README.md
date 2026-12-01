# EcoPontos

Site com os pontos de coleta de lixo eletrônico em Cuiabá (MT): endereço, horário, telefone, foto e link para o mapa de cada local, além do que pode ser entregue e de como apagar seus dados antes.

## Funcionalidades

- Busca por nome ou bairro e filtro por tipo de local (ecoponto público, comércio, cooperativa, empresa recicladora)
- Foto de cada ponto de coleta e link direto para o Google Maps
- Números sobre lixo eletrônico no Brasil e no mundo, com fonte: um coletor de 100 kg que enche só até 3% e o visor de uma balança com os quilos gerados desde que a página abriu
- Cartões que viram, com o cuidado antes de entregar cada tipo de aparelho
- Passo a passo para apagar os dados antes de entregar (o Decreto 10.240/2020 pede isso)
- Teste "Isso vai para o ponto de coleta?" com seis itens e explicação de cada resposta
- Esteira de triagem com os itens que os pontos de coleta recebem
- Seções que se cobrem ao rolar, como folhas, e rodapé que aparece por baixo
- Lista de fontes, botão de compartilhar e imagem de prévia para WhatsApp e redes sociais
- Modo claro e escuro, com a escolha salva no navegador

## Acessibilidade

- Fonte Atkinson Hyperlegible no texto, pensada para leitura fácil
- Navegação completa por teclado, com link para pular ao conteúdo
- Respostas do teste anunciadas para leitores de tela
- Animações desligadas para quem ativa a opção de reduzir movimento no sistema
- Layout adaptado para celular, tablet e computador, e versão para impressão

## Como rodar

O site é estático, sem etapa de build. Basta abrir o `index.html` no navegador ou servir a pasta:

```bash
python3 -m http.server 8000
```

e acessar `http://localhost:8000`.

## Estrutura

```
index.html          página principal
css/styles.css      estilos, componentes e animações
js/script.js        dados dos pontos de coleta, busca, filtro e menu
js/theme.js         alternância de tema
js/effects.js       cabeçalho translúcido ao rolar a página
js/numeros.js       coletor que enche e balança ao vivo
js/esteira.js       esteira de triagem: velocidade e pausa no toque
js/cartoes.js       cartões que viram em "O que pode ser entregue"
js/teste.js         teste "Isso vai para o ponto de coleta?"
js/compartilhar.js  botão de compartilhar a página
js/folhas.js        seções que se cobrem como folhas e rodapé que aparece por baixo
img/pontos/         fotos dos pontos de coleta (640 px de largura no máximo, 16:10)
img/hero-coletor.jpg foto do topo da página
img/og-image.png    imagem de prévia ao compartilhar o link (1200x630)
```

## Adicionar ou editar um ponto de coleta

Os pontos ficam no array `collectionPoints`, no início de `js/script.js`. Cada item segue o formato:

```js
{
    id: 18,
    name: "Nome do local",
    address: "Rua, número – Bairro",
    phone: "(65) 99999-9999",   // deixe "" se não houver
    hours: "Seg a sex, 8h às 18h",
    type: "cooperativa",        // publica | loja | cooperativa | empresa
    photo: {                    // opcional; sem foto, o card mostra um espaço vazio
        src: "img/pontos/nome-do-local.jpg",
        alt: "O que aparece na foto",
        credit: ""              // de onde veio a foto, se precisar dar crédito
    },
    lat: -15.60,
    lng: -56.09,
    mapsLink: "https://www.google.com/maps/..." // opcional
}
```

Recorte a foto em 16:10 (por exemplo, 640x400) e salve em JPG para o card carregar rápido.
