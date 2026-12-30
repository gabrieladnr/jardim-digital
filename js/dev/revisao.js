/**
 * Faixa de revisão (só na versão dev)
 * -----------------------------------
 * Mostra, no topo de cada conteúdo, o status de revisão da nota no Obsidian
 * ("não visto", "em revisão" ou "revisado em …") e um link que abre a nota.
 *
 * Os dados vêm de dev/revisao.json, gravado por scripts/gerar_revisao.py.
 * Na versão publicada, a tag que carrega este módulo sai das páginas e a pasta
 * dev/ não vai junto (scripts/montar_publicacao.py). Se o arquivo de dados não
 * existir, o módulo não faz nada.
 *
 * Serve ao index.html e às páginas da Biblioteca da Matilde, que não usam o
 * js/main.js: por isso o módulo se inicia sozinho ao carregar.
 */

// A raiz do site, calculada a partir do endereço deste arquivo (js/dev/revisao.js).
const RAIZ = new URL('../../', import.meta.url);

/** "2026-12-18" → "18/12/2026". */
function dataLegivel(iso) {
  const [ano, mes, dia] = iso.split('-');
  return dia && mes ? `${dia}/${mes}/${ano}` : iso;
}

/** Copia o caminho da nota; o botão diz "copiado" por um instante. */
async function copiar(botao, texto) {
  try {
    await navigator.clipboard.writeText(texto);
    botao.textContent = 'copiado ✓';
  } catch {
    botao.textContent = 'selecione e copie';
  }
  setTimeout(() => (botao.textContent = 'copiar'), 1500);
}

/**
 * Cria a faixa de um conteúdo: símbolo, status, nome e o caminho da nota no cofre.
 * O caminho aparece como texto (com botão de copiar) em vez de um link obsidian://,
 * que nem todo navegador abre.
 */
function faixa(item) {
  const p = document.createElement('p');
  p.className = 'revisao-faixa';
  p.dataset.revisao = item.revisao;
  const status =
    item.revisao === 'revisado'
      ? item.revisado_em
        ? `Revisado em ${dataLegivel(item.revisado_em)}`
        : 'Revisado'
      : item.revisao === 'em revisão'
        ? 'Em revisão'
        : 'Não visto';
  // Bolinha desenhada no CSS: vazia, meio cheia ou cheia, conforme o status.
  const simbolo = Object.assign(document.createElement('span'), { className: 'revisao-simbolo' });
  simbolo.setAttribute('aria-hidden', 'true');
  const forte = Object.assign(document.createElement('strong'), { textContent: status });
  const nome = Object.assign(document.createElement('span'), {
    className: 'revisao-nome',
    textContent: `· ${item.nome} ·`,
  });
  const caminho = Object.assign(document.createElement('code'), {
    className: 'revisao-caminho',
    textContent: `${item.nota}.md`,
  });
  const botao = Object.assign(document.createElement('button'), {
    type: 'button',
    className: 'revisao-copiar',
    textContent: 'copiar',
  });
  botao.setAttribute('aria-label', `Copiar o caminho da nota ${item.nome}`);
  botao.addEventListener('click', () => copiar(botao, `${item.nota}.md`));
  p.append(simbolo, forte, nome, caminho, botao);
  return p;
}

/** Põe a faixa no começo do elemento, depois do link "Voltar ao mapa", se houver. */
function colocar(elemento, novaFaixa) {
  const voltar = elemento.querySelector(':scope > .back-link');
  if (voltar) voltar.after(novaFaixa);
  else elemento.prepend(novaFaixa);
}

/** Endereço desta página em relação à raiz do site ("index.html", "biblioteca-da-matilde/…"). */
function paginaAtual() {
  // As páginas dos lugares (/estufa/) são recortes do index.html: valem as notas dele.
  if (document.getElementById('paginas-do-sitio')) return 'index.html';
  const caminho = decodeURIComponent(location.pathname).slice(
    decodeURIComponent(RAIZ.pathname).length
  );
  return caminho === '' || caminho.endsWith('/') ? caminho + 'index.html' : caminho;
}

/** Fichas de espécie: a mesma janela serve a todas, então a faixa muda a cada abertura. */
function vigiarFicha(porNome) {
  const janela = document.getElementById('ficha-especie');
  if (!janela) return;
  const atualizar = () => {
    janela.querySelector('.revisao-faixa')?.remove();
    if (!janela.open) return;
    const item = porNome.get(document.getElementById('ficha-cientifico')?.textContent.trim());
    if (item) document.getElementById('ficha-categoria')?.before(faixa(item));
  };
  new MutationObserver(atualizar).observe(janela, { attributes: true, attributeFilter: ['open'] });
}

/** Biomas: a faixa acompanha o bioma escolhido, junto da descrição do Guia. */
function vigiarBioma(porBioma) {
  const descricao = document.getElementById('ambiente-descricao');
  if (!descricao) return;
  const atualizar = () => {
    descricao.parentElement.querySelector('.revisao-faixa')?.remove();
    const item = porBioma.get(document.documentElement.dataset.biome || 'mata');
    if (item) descricao.before(faixa(item));
  };
  atualizar();
  new MutationObserver(atualizar).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-biome'],
  });
}

/** Lê dev/revisao.json e coloca as faixas desta página. */
export async function iniciarRevisao() {
  let dados;
  try {
    const resposta = await fetch(new URL('dev/revisao.json', RAIZ), { cache: 'no-store' });
    if (!resposta.ok) return;
    dados = await resposta.json();
  } catch {
    return;
  }
  const estilo = Object.assign(document.createElement('link'), {
    rel: 'stylesheet',
    href: new URL('css/dev/revisao.css', RAIZ).href,
  });
  document.head.append(estilo);
  const pagina = paginaAtual();
  const especies = new Map();
  const biomas = new Map();
  for (const item of dados.itens) {
    if (item.pagina !== pagina) continue;
    if (item.alvo.startsWith('especie:')) especies.set(item.alvo.slice(8), item);
    else if (item.alvo.startsWith('bioma:')) biomas.set(item.alvo.slice(6), item);
    else if (item.alvo === 'main') {
      const principal = document.querySelector('main');
      if (principal) colocar(principal, faixa(item));
    } else {
      let elemento = document.getElementById(item.alvo.slice(1));
      // Âncora antiga (um <span> vazio que só guarda o endereço): a faixa vai no lugar que a contém.
      if (elemento?.classList.contains('ancora-antiga'))
        elemento = elemento.closest('.subplace, section');
      if (elemento) colocar(elemento, faixa(item));
    }
  }
  vigiarFicha(especies);
  vigiarBioma(biomas);
}

iniciarRevisao();
