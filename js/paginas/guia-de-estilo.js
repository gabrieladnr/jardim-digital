/* ========================================================================
   Guia de estilo interno: amostras da paleta e altura das janelas
   ------------------------------------------------------------------------
   Usado só em bastidores/guia-de-estilo.html.

   1. Dentro de cada janela (página aberta com ?modo=), lê as variáveis
      --cor-… da paleta (css/base/paleta.css) e desenha uma amostra de cada,
      agrupada por família, com a cor calculada neste modo.
   2. Na página principal, ajusta a altura das duas janelas ao conteúdo,
      para não aparecer uma barra de rolagem dentro de cada uma.
   Esta página não usa o js/main.js do mapa: o módulo se inicia sozinho.
   ======================================================================== */

const FAMILIAS = {
  papel: 'Papel',
  terra: 'Terra',
  folha: 'Folha',
  agua: 'Água',
  madeira: 'Madeira',
};

/** Procura nas folhas de estilo os nomes das variáveis --cor-… declaradas em :root. */
function nomesDaPaleta() {
  const nomes = new Set();
  const percorrer = (regras) => {
    for (const regra of regras) {
      if (regra.cssRules) percorrer(regra.cssRules);
      if (regra.styleSheet) percorrer(regra.styleSheet.cssRules);
      if (regra.selectorText === ':root' && regra.style) {
        for (const prop of regra.style)
          if (/^--cor-(papel|terra|folha|agua|madeira)/.test(prop)) nomes.add(prop);
      }
    }
  };
  for (const folha of document.styleSheets) {
    try {
      percorrer(folha.cssRules);
    } catch {
      // Folha de outro endereço: o navegador não deixa ler. As do Sítio são todas locais.
    }
  }
  return [...nomes];
}

/** Desenha as amostras da paleta, uma por variável, separadas por família. */
function desenharPaleta() {
  const lugar = document.getElementById('guia-paleta');
  if (!lugar) return;
  const estilo = getComputedStyle(document.documentElement);
  const nomes = nomesDaPaleta();
  for (const [chave, titulo] of Object.entries(FAMILIAS)) {
    const daFamilia = nomes.filter((n) => n.startsWith(`--cor-${chave}`));
    if (!daFamilia.length) continue;
    const h3 = document.createElement('h3');
    h3.className = 'guia-familia';
    h3.textContent = titulo;
    lugar.append(h3);
    for (const nome of daFamilia) {
      const amostra = document.createElement('figure');
      amostra.className = 'guia-amostra';
      const cor = document.createElement('span');
      cor.style.background = `var(${nome})`;
      const legenda = document.createElement('figcaption');
      legenda.innerHTML = `<code></code><br>`;
      legenda.querySelector('code').textContent = nome;
      legenda.append(estilo.getPropertyValue(nome).trim());
      amostra.append(cor, legenda);
      lugar.append(amostra);
    }
  }
}

/** Faz cada janela ter a altura do que está dentro dela. */
function ajustarJanelas() {
  for (const janela of document.querySelectorAll('.guia-janelas iframe')) {
    const ajustar = () => {
      try {
        janela.style.height = `${janela.contentDocument.documentElement.scrollHeight + 4}px`;
      } catch {
        // Se a janela não puder ser lida, fica a altura padrão do CSS.
      }
    };
    janela.addEventListener('load', ajustar);
    if (janela.contentDocument?.readyState === 'complete') ajustar();
  }
}

if (document.documentElement.dataset.embutido) {
  document.getElementById('guia-modo-nome').textContent =
    document.documentElement.dataset.mode === 'night' ? 'noite' : 'dia';
  desenharPaleta();
} else {
  ajustarJanelas();
}
