/**
 * Registro de achados
 * -------------------
 * Guarda, no navegador de quem visita, o que a pessoa já achou no Sítio, separado por
 * bioma: as espécies cujas fichas ela abriu (no mapa, nos lugares, no Guia) e o que ela
 * descobriu no Banho de Mangueira. É a mesma lista para o mapa, o jogo e o Caderno de
 * achados da Biblioteca (#74, #76 e #163).
 *
 * Cada achado é uma "chave": o nome científico, para as espécies, ou "jogo:<id>", para o
 * que no jogo não é espécie (o arco-íris, a rede, o café, as flores do canteiro).
 * Fica no localStorage, na chave "sitio-achados", no formato
 * { caatinga: [chaves…], cerrado: […], mata: […] }. Sem conta e sem servidor: se o
 * navegador não deixar guardar, o registro vale só enquanto a página estiver aberta.
 * Quem quiser saber quando algo novo foi achado escuta o aviso "sitio-achado".
 */

const CHAVE = 'sitio-achados';
const BIOMAS = ['caatinga', 'cerrado', 'mata'];

/** Lê o registro guardado; se não houver (ou estiver estragado), começa vazio. */
function ler() {
  let guardado = {};
  try {
    guardado = JSON.parse(localStorage.getItem(CHAVE) || '{}') || {};
  } catch {
    guardado = {};
  }
  return Object.fromEntries(
    BIOMAS.map((b) => [b, new Set(Array.isArray(guardado[b]) ? guardado[b] : [])])
  );
}

const registro = ler();

function guardar() {
  try {
    localStorage.setItem(
      CHAVE,
      JSON.stringify(Object.fromEntries(BIOMAS.map((b) => [b, [...registro[b]]])))
    );
  } catch {
    // Navegador sem armazenamento (modo privado, por exemplo): segue só na memória.
  }
}

/** O bioma escolhido agora, lido do <html>. */
export function biomaDoSitio() {
  return document.documentElement.dataset.biome || 'mata';
}

/**
 * Marca um achado. `biomas` diz em quais biomas ele conta (por padrão, o escolhido agora).
 * Devolve true se foi um achado novo.
 */
export function registrarAchado(chave, biomas = [biomaDoSitio()]) {
  if (!chave) return false;
  let novo = false;
  for (const b of biomas) {
    if (!registro[b] || registro[b].has(chave)) continue;
    registro[b].add(chave);
    novo = true;
  }
  if (novo) {
    guardar();
    document.dispatchEvent(new CustomEvent('sitio-achado', { detail: { chave, biomas } }));
  }
  return novo;
}

/** O que já foi achado num bioma (um Set de chaves). */
export function achadosDoBioma(bioma = biomaDoSitio()) {
  return new Set(registro[bioma] || []);
}

/** Se a chave já foi achada no bioma. */
export function foiAchado(chave, bioma = biomaDoSitio()) {
  return Boolean(registro[bioma] && registro[bioma].has(chave));
}
