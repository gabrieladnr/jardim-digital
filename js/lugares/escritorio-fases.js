/**
 * Escritório: fases e horas
 * -------------------------
 * Fases do planejamento com horas estimadas. Também sai com a issue JD-02.
 */

export function iniciarEscritorioFases() {
  const phases = [
    [
      'Preparar o terreno',
      '11–22 nov',
      6,
      8,
      [
        ['contas', 'Organizar contas e arquivo privado'],
        ['hosting', 'Publicar teste no GitHub Pages'],
        ['mobile', 'Testar fotos pelo celular e escolher o fluxo do Diário'],
      ],
    ],
    [
      'Montar os cantos',
      '23 nov–6 dez',
      16,
      22,
      [
        ['mapa-base', 'Montar a prévia do mapa clicável'],
        ['map', 'Revisar mapa e navegação no celular'],
        ['html', 'Publicar uma ferramenta do Ateliê de Código e Cactos'],
        ['project', 'Apresentar um projeto na Estufa de Protótipos'],
        ['diary', 'Publicar uma entrada do Diário'],
      ],
    ],
    [
      'Organizar o trabalho',
      '7–13 dez',
      8,
      12,
      [
        ['dados', 'Unificar calendário e progresso público'],
        ['issues', 'Criar formulários de erros e sugestões'],
        ['ajuda', 'Preparar tarefas para colaboradores'],
      ],
    ],
    [
      'Ensaio de abertura',
      '14–20 dez',
      6,
      10,
      [
        ['testes', 'Testar com duas pessoas e corrigir problemas'],
        ['privacy', 'Revisar dados públicos e links'],
        ['backup', 'Guardar uma cópia de segurança'],
      ],
    ],
    ['Abrir o portão', '21 dez', 2, 3, [['launch', 'Publicar a apresentação e divulgar o Sítio']]],
    ['Reserva', 'Até 21 dez', 4, 5, []],
  ];
  const key = 'quintal-cronograma-v1';
  let done = new Set(['mapa-base']);
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) done = new Set(saved);
  } catch {}
  const host = document.getElementById('exec-phases');
  const entries = [];
  for (const [name, dates, min, max, tasks] of phases) {
    const details = document.createElement('details');
    details.open = true;
    const summary = document.createElement('summary');
    details.append(summary);
    const inputs = [];
    for (const [id, label] of tasks) {
      const row = document.createElement('label');
      row.style.display = 'block';
      row.style.padding = '6px 0';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = done.has(id);
      row.append(input, ' ' + label);
      details.append(row);
      inputs.push(input);
      entries.push(input);
      input.addEventListener('change', () => {
        if (input.checked) done.add(id);
        else done.delete(id);
        try {
          localStorage.setItem(key, JSON.stringify([...done]));
        } catch {}
        // Mantém o painel anterior consistente nesta prévia.
        const old = document.querySelector('#tarefas input[data-task="' + id + '"]');
        if (old) {
          old.checked = input.checked;
          old.dispatchEvent(new Event('change'));
        }
        refresh();
      });
    }
    details.refresh = () => {
      summary.textContent =
        name +
        ' · ' +
        dates +
        ' · ' +
        min +
        '–' +
        max +
        ' h' +
        (tasks.length
          ? ' · ' + inputs.filter((i) => i.checked).length + '/' + tasks.length
          : ' · margem para ajustes');
    };
    host.append(details);
  }
  function refresh() {
    const count = entries.filter((i) => i.checked).length;
    document.getElementById('exec-status').textContent =
      count +
      ' de ' +
      entries.length +
      ' entregas da abertura concluídas · ' +
      Math.round((100 * count) / entries.length) +
      '%. Progresso por entregas, sem medir horas realizadas.';
    const bar = document.getElementById('exec-bar');
    bar.max = entries.length;
    bar.value = count;
    for (const phase of host.children) phase.refresh();
  }
  document.querySelectorAll('#tarefas input').forEach((input) =>
    input.addEventListener('change', () => {
      try {
        done = new Set(JSON.parse(localStorage.getItem(key)) || []);
      } catch {}
      let index = 0;
      for (const phase of phases)
        for (const [id] of phase[4]) entries[index++].checked = done.has(id);
      refresh();
    })
  );
  refresh();
}
