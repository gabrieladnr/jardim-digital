/**
 * Meu Quintal: o código que liga a sua planilha ao site
 * -----------------------------------------------------
 * Cole este arquivo inteiro no Apps Script da SUA planilha (Extensões > Apps Script). Ele roda
 * na sua conta do Google e só mexe nesta planilha: lê e escreve as marcas de cada dia, põe
 * nomes novos ou trocados na aba "Comece aqui", lê a aba "Projetos" e anota as sessões na aba "Sessões". O Sítio Tapiti não tem
 * servidor no meio: o seu navegador conversa direto com a sua planilha.
 *
 * Antes de implantar, rode uma vez a função "preparar" (botão Executar). Ela guarda qual é a
 * planilha e pede a autorização do Google.
 *
 * O endereço do App da Web funciona como uma senha. Se alguém descobrir, vá em
 * Implantar > Gerenciar implantações e arquive a implantação: o endereço para de funcionar.
 *
 * Licença MIT · Sítio Tapiti · https://github.com/gabrieladnr/jardim-digital
 */

const VERSAO = 2; // 2: conta o número de cada linha, lê a aba Projetos e troca nomes
const PRIMEIRAS_LINHAS = 10; // onde procurar o cabeçalho de cada aba

/** Rode uma vez, pelo botão Executar. Guarda qual é a planilha e conta o que encontrou. */
function preparar() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('planilha', planilha.getId());
  const { meses, nomes } = ler_(planilha);
  console.log(
    meses.length
      ? `Tudo certo! Encontrei ${meses.length} meses e ${nomes.length} nomes. Agora é só implantar.`
      : 'Não encontrei as abas dos meses. Elas precisam ter "Data" na primeira coluna do cabeçalho.'
  );
}

/** Quem abre o endereço no navegador vê só este recado, sem nenhum dado. */
function doGet() {
  return ContentService.createTextOutput('A planilha do Meu Quintal está ligada. Cole este endereço no site.');
}

/** O site conversa por aqui: { acao: 'ler' } ou { acao: 'gravar', renomes, novos, mudancas, sessoes }. */
function doPost(evento) {
  let resposta;
  const trava = LockService.getScriptLock(); // um pedido de cada vez, para não embaralhar
  try {
    trava.waitLock(20000);
    const id = PropertiesService.getScriptProperties().getProperty('planilha');
    if (!id) throw new Error('Falta rodar a função "preparar" no Apps Script.');
    const planilha = SpreadsheetApp.openById(id);
    const pedido = JSON.parse(evento.postData.contents);
    if (pedido.acao === 'gravar') gravar_(planilha, pedido);
    else if (pedido.acao !== 'ler') throw new Error('Pedido desconhecido.');
    resposta = Object.assign({ ok: true, versao: VERSAO }, ler_(planilha));
  } catch (erro) {
    resposta = { ok: false, erro: String((erro && erro.message) || erro) };
  } finally {
    trava.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify(resposta)).setMimeType(ContentService.MimeType.JSON);
}

// ------------------------------------------------------------------ ajudantes

const limpo_ = (valor) => String(valor === null || valor === undefined ? '' : valor).trim().replace(/\s+/g, ' ');
/** Dois nomes são iguais sem ligar para maiúsculas nem espaços a mais. */
const chave_ = (valor) => limpo_(valor).toLowerCase();
/** Texto vindo do site: curto e com o apóstrofo que impede a planilha de ler como fórmula. */
const texto_ = (valor) => "'" + limpo_(valor).slice(0, 80);
const eData_ = (valor) => Object.prototype.toString.call(valor) === '[object Date]';
const eDia_ = (valor) => /^\d{4}-\d{2}-\d{2}$/.test(valor);

function valores_(folha) {
  const linhas = folha.getLastRow();
  const colunas = folha.getLastColumn();
  return linhas && colunas ? folha.getRange(1, 1, linhas, colunas).getValues() : [];
}

/** O que uma célula quer dizer: "Feito", uma caixa marcada ou um "x" são rega. */
function marca_(valor) {
  if (valor === true) return 'rega';
  const t = chave_(valor);
  return t === 'feito' || t === 'x' ? 'rega' : t === 'pousio' ? 'pousio' : '';
}

/** As abas dos meses: as que têm "Data" na primeira coluna do cabeçalho. */
function meses_(planilha) {
  const fuso = planilha.getSpreadsheetTimeZone();
  const abas = [];
  for (const folha of planilha.getSheets()) {
    const v = valores_(folha);
    const cabecalho = v.slice(0, PRIMEIRAS_LINHAS).findIndex((linha) => chave_(linha[0]) === 'data');
    if (cabecalho < 0) continue;
    const colunas = {}; // nome em minúsculas -> { nome, c }
    for (let c = 2; c < v[cabecalho].length; c++) {
      const nome = limpo_(v[cabecalho][c]);
      if (chave_(nome) === 'observação') break;
      if (nome && !colunas[chave_(nome)]) colunas[chave_(nome)] = { nome, c };
    }
    const dias = {}; // "2027-01-03" -> linha
    for (let l = cabecalho + 1; l < v.length; l++)
      if (eData_(v[l][0])) dias[Utilities.formatDate(v[l][0], fuso, 'yyyy-MM-dd')] = l;
    abas.push({ folha, v, colunas, dias });
  }
  return abas;
}

/** A lista de nomes da aba "Comece aqui": as vagas com nome, tipo e vezes por semana. */
function vagas_(planilha) {
  const folha = planilha.getSheetByName('Comece aqui');
  if (!folha) return { folha: null, lista: [] };
  const v = valores_(folha);
  const cabecalho = v.findIndex((linha) => chave_(linha[0]) === 'nº' && chave_(linha[1]) === 'nome');
  const lista = [];
  for (let l = cabecalho + 1; cabecalho >= 0 && l < v.length && Number(v[l][0]) > 0; l++)
    lista.push({ n: Number(v[l][0]), linha: l + 1, nome: limpo_(v[l][1]), tipo: limpo_(v[l][2]), vezes: Number(v[l][3]) || 0 });
  return { folha, lista };
}

/** A aba das sessões. Nas planilhas antigas, ela se chama "Estudo". */
const sessoes_ = (planilha) => planilha.getSheetByName('Sessões') || planilha.getSheetByName('Estudo');

/** Os projetos com nome da aba "Projetos": o fim, as horas planejadas e as feitas. */
function projetos_(planilha) {
  const folha = planilha.getSheetByName('Projetos');
  if (!folha) return [];
  const v = valores_(folha);
  const cabecalho = v.slice(0, PRIMEIRAS_LINHAS).findIndex((linha) => chave_(linha[0]) === 'projeto');
  if (cabecalho < 0) return [];
  const coluna = (titulo) => v[cabecalho].findIndex((celula) => chave_(celula) === titulo);
  const [fim, horas, feitas] = ['fim', 'horas planejadas', 'horas feitas'].map(coluna);
  const fuso = planilha.getSpreadsheetTimeZone();
  return v
    .map((linha, l) => ({
      n: l + 1,
      nome: limpo_(linha[0]),
      fim: eData_(linha[fim]) ? Utilities.formatDate(linha[fim], fuso, 'yyyy-MM-dd') : '',
      horas: Number(linha[horas]) || 0,
      feitas: Number(linha[feitas]) || 0,
    }))
    .slice(cabecalho + 1)
    .filter((projeto) => projeto.nome)
    .slice(0, 50);
}

// ------------------------------------------------------------------ ler e gravar

/** Tudo o que o site precisa saber: meses, nomes, marcas, projetos, vagas livres e sessões já anotadas. */
function ler_(planilha) {
  const vagas = vagas_(planilha);
  const daLista = {};
  for (const vaga of vagas.lista) if (vaga.nome) daLista[chave_(vaga.nome)] = vaga;
  const meses = new Set();
  const marcas = {};
  for (const { v, colunas, dias } of meses_(planilha)) {
    for (const dia of Object.keys(dias)) meses.add(dia.slice(0, 7));
    for (const { nome, c } of Object.values(colunas)) {
      const doNome = (marcas[nome] = marcas[nome] || {});
      for (const [dia, l] of Object.entries(dias)) if (marca_(v[l][c])) doNome[dia] = marca_(v[l][c]);
    }
  }
  const folhaDasSessoes = sessoes_(planilha);
  return {
    meses: [...meses].sort(),
    nomes: Object.keys(marcas).map((nome) => {
      const vaga = daLista[chave_(nome)] || {};
      return { nome, tipo: vaga.tipo || '', vezes: vaga.vezes || 0, n: vaga.n || 0 };
    }),
    marcas,
    projetos: projetos_(planilha),
    vagas: vagas.lista.filter((vaga) => !vaga.nome).length,
    sessoes: folhaDasSessoes ? valores_(folhaDasSessoes).map((linha) => limpo_(linha[5])).filter(Boolean) : null,
  };
}

/** A célula aceita esta marca? Caixa de seleção só sabe "feito"; lista só aceita os itens dela. */
function escrever_(celula, marca) {
  const regra = celula.getDataValidation();
  const tipo = regra && regra.getCriteriaType();
  const opcoes = SpreadsheetApp.DataValidationCriteria;
  if (tipo === opcoes.CHECKBOX) {
    if (marca !== 'pousio') celula.setValue(marca === 'rega');
    return;
  }
  const valor = { rega: 'Feito', pousio: 'Pousio' }[marca] || '';
  if (valor && tipo === opcoes.VALUE_IN_LIST && !regra.getCriteriaValues()[0].includes(valor)) return;
  if (valor) celula.setValue(valor);
  else celula.clearContent();
}

/** Aplica o que mudou no site: nomes trocados, nomes novos, marcas dos dias e sessões. */
function gravar_(planilha, { renomes = [], novos = [], mudancas = [], sessoes = [] }) {
  const { folha, lista } = vagas_(planilha);
  for (const { n, de, para } of renomes.slice(0, 50)) {
    const vaga = lista.find((v) => v.n === n && chave_(v.nome) === chave_(de));
    if (!vaga || !limpo_(para) || lista.some((v) => chave_(v.nome) === chave_(para))) continue;
    folha.getRange(vaga.linha, 2).setValue(texto_(para));
    vaga.nome = limpo_(para);
  }
  const jaTem = new Set(lista.map((vaga) => chave_(vaga.nome)).filter(Boolean));
  const livres = lista.filter((vaga) => !vaga.nome);
  for (const novo of novos.slice(0, 50)) {
    if (!limpo_(novo.nome) || jaTem.has(chave_(novo.nome)) || !livres.length) continue;
    const vezes = Math.min(7, Math.max(1, Number(novo.vezes) || 1));
    folha.getRange(livres.shift().linha, 2, 1, 3).setValues([[texto_(novo.nome), limpo_(novo.tipo).slice(0, 40), vezes]]);
    jaTem.add(chave_(novo.nome));
  }
  SpreadsheetApp.flush(); // os cabeçalhos dos meses são fórmulas: espera eles mudarem

  const abas = meses_(planilha);
  for (const { nome, dia, marca } of mudancas.slice(0, 5000)) {
    const aba = abas.find((a) => a.colunas[chave_(nome)] && dia in a.dias);
    if (aba) escrever_(aba.folha.getRange(aba.dias[dia] + 1, aba.colunas[chave_(nome)].c + 1), marca);
  }

  const folhaDasSessoes = sessoes_(planilha);
  if (folhaDasSessoes && sessoes.length) {
    const v = valores_(folhaDasSessoes);
    const anotadas = new Set(v.map((linha) => limpo_(linha[5])));
    const fuso = planilha.getSpreadsheetTimeZone();
    const linhas = sessoes
      .slice(0, 5000)
      .filter((s) => limpo_(s.id) && !anotadas.has(limpo_(s.id)) && eDia_(s.dia))
      .map((s) => [
        Utilities.parseDate(s.dia, fuso, 'yyyy-MM-dd'),
        Number(s.minutos) || 0,
        Number(s.pausa) || 0,
        limpo_(s.tipo).slice(0, 40),
        texto_(s.nome),
        texto_(s.id),
      ]);
    if (linhas.length) folhaDasSessoes.getRange(v.length + 1, 1, linhas.length, 6).setValues(linhas);
  }
  SpreadsheetApp.flush();
}
