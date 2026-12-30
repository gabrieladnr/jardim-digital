/**
 * Um Google Planilhas de mentira, para testar o código da planilha sem internet
 * -----------------------------------------------------------------------------
 * Roda o assets/modelos/meu-quintal-planilha.gs de verdade, com imitações pequenas dos
 * serviços do Apps Script que ele usa. Só tem o necessário: célula, aba, validação, data e
 * trava. Quem usa: testes/sincronia.test.mjs.
 */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const CHECKBOX = 'CHECKBOX';
const VALUE_IN_LIST = 'VALUE_IN_LIST';
const vazia = (v) => v === '' || v === undefined || v === null;
/** O apóstrofo no começo diz "isto é texto" e não aparece no valor, como no Google. */
const guardar = (v) => (typeof v === 'string' ? v.replace(/^'/, '') : v);

/** Uma aba: `linhas` é uma tabela de valores; uma função no lugar do valor é uma fórmula. */
export function aba(nome, linhas, regra = null) {
  const valor = (l, c) => {
    const v = linhas[l]?.[c];
    return typeof v === 'function' ? v() : vazia(v) ? '' : v;
  };
  const por = (l, c, v) => {
    while (linhas.length <= l) linhas.push([]);
    linhas[l][c] = guardar(v);
  };
  const cheia = (l) => (linhas[l] || []).some((_, c) => valor(l, c) !== '');
  return {
    linhas,
    getName: () => nome,
    getLastRow: () => linhas.findLastIndex((_, l) => cheia(l)) + 1,
    getLastColumn: () => Math.max(0, ...linhas.map((l) => l.length)),
    getRange: (l, c, altura = 1, largura = 1) => ({
      getValues: () =>
        Array.from({ length: altura }, (_, i) =>
          Array.from({ length: largura }, (_, j) => valor(l - 1 + i, c - 1 + j))
        ),
      setValue: (v) => por(l - 1, c - 1, v),
      clearContent: () => por(l - 1, c - 1, ''),
      setValues: (vs) =>
        vs.forEach((linha, i) => linha.forEach((v, j) => por(l - 1 + i, c - 1 + j, v))),
      getDataValidation: () =>
        regra && {
          getCriteriaType: () => (regra === CHECKBOX ? CHECKBOX : VALUE_IN_LIST),
          getCriteriaValues: () => [regra],
        },
    }),
  };
}

/** Liga o código à planilha de mentira. Devolve `pedir(pedido)`, como o site faz. */
export function ligarPlanilha(abas, { preparar = true } = {}) {
  const planilha = {
    getId: () => 'planilha-de-teste',
    getSheets: () => abas,
    getSheetByName: (nome) => abas.find((a) => a.getName() === nome) || null,
    getSpreadsheetTimeZone: () => 'America/Sao_Paulo',
  };
  const propriedades = {};
  const contexto = vm.createContext({
    console: { log() {} },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => planilha,
      openById: () => planilha,
      flush() {},
      DataValidationCriteria: { CHECKBOX, VALUE_IN_LIST },
    },
    PropertiesService: {
      getScriptProperties: () => ({
        setProperty: (nome, valor) => (propriedades[nome] = valor),
        getProperty: (nome) => propriedades[nome] ?? null,
      }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (texto) => ({ texto, setMimeType: () => ({ texto }) }),
    },
    Utilities: {
      formatDate: (d) =>
        [d.getFullYear(), d.getMonth() + 1, d.getDate()]
          .map((n) => String(n).padStart(2, '0'))
          .join('-'),
      parseDate: (dia) => new Date(`${dia}T00:00:00`),
    },
  });
  const codigo = new URL('../assets/modelos/meu-quintal-planilha.gs', import.meta.url);
  vm.runInContext(readFileSync(codigo, 'utf8'), contexto);
  if (preparar) contexto.preparar();
  return (pedido) =>
    JSON.parse(contexto.doPost({ postData: { contents: JSON.stringify(pedido) } }).texto);
}
export { CHECKBOX };
