/**
 * Mural: Obras no Sítio
 * ---------------------
 * Lista de tarefas marcáveis do bloco "Obras no Sítio" (#progresso), na
 * página Tarefas do Sítio. As marcações ficam só neste navegador (localStorage): cada
 * pessoa vê as suas, e nada vai para servidor nenhum.
 */

export function iniciarMuralObras() {
  const areas = {
    'Portão · até 21 de dezembro de 2026': [
      ['hosting', 'Escolher a hospedagem'],
      ['mobile', 'Testar uma postagem com fotos pelo celular'],
      ['map', 'Revisar o mapa e os links'],
      ['privacy', 'Revisar os dados visíveis e fazer backup'],
      ['launch', 'Abrir o Sítio no solstício'],
    ],
    'Horta de Bits e Estufa de Protótipos': [
      ['html', 'Colocar um HTML no ar'],
      ['project', 'Apresentar um projeto na Estufa de Protótipos'],
      ['material', 'Publicar um material da Oficina no outono'],
    ],
    'Diário, Café e Biblioteca': [
      ['diary', 'Publicar a primeira entrada do Diário'],
      ['podcast', 'Publicar um episódio do Café Virtual'],
      ['transcript', 'Publicar a transcrição na Biblioteca'],
    ],
    'Cestas de 2027': [
      ['summer', 'Março · Cesta de Verão'],
      ['autumn', 'Junho · Cesta de Outono'],
      ['winter', 'Setembro · Cesta de Inverno'],
      ['spring', 'Dezembro · Cesta de Primavera'],
    ],
    Manutenção: [
      ['backup', 'Definir onde guardar as cópias'],
      ['review', 'Fazer a primeira revisão mensal de links, fotos e backups'],
    ],
  };
  const publicado = ['mapa-base'];
  areas['Portão · até 21 de dezembro de 2026'].unshift([
    'mapa-base',
    'Montar a prévia do mapa clicável',
  ]);
  const key = 'quintal-cronograma-v1';
  let marked = new Set(publicado);
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) marked = new Set(saved);
  } catch {}
  const group = document.getElementById('tarefas');
  const boxes = [];
  for (const [name, tasks] of Object.entries(areas)) {
    const area = document.createElement('details');
    area.open = true;
    const title = document.createElement('summary');
    area.append(title);
    const inputs = [];
    for (const [id, label] of tasks) {
      const row = document.createElement('label');
      row.style.display = 'block';
      row.style.padding = '5px 0';
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.dataset.task = id;
      box.checked = marked.has(id);
      row.append(box, ' ' + label);
      area.append(row);
      inputs.push(box);
      boxes.push(box);
      box.addEventListener('change', () => {
        if (box.checked) marked.add(id);
        else marked.delete(id);
        try {
          localStorage.setItem(key, JSON.stringify([...marked]));
        } catch {}
        update();
      });
    }
    group.append(area);
    area.refresh = () => {
      title.textContent =
        name + ' · ' + inputs.filter((box) => box.checked).length + '/' + inputs.length;
    };
  }
  function update() {
    const count = boxes.filter((box) => box.checked).length;
    const bar = document.getElementById('barra');
    bar.max = boxes.length;
    bar.value = count;
    document.getElementById('placar').textContent =
      count +
      ' de ' +
      boxes.length +
      ' tarefas concluídas · ' +
      Math.round((count / boxes.length) * 100) +
      '%';
    for (const area of group.children) area.refresh();
  }
  update();
}
