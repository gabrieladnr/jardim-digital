/**
 * Teste de automação da Estufa
 * ----------------------------
 * Botão que confere, na própria página, se os links internos têm destino.
 */

export function iniciarEstufaTeste() {
  const button = document.getElementById('executar-teste');
  const summary = document.getElementById('resultado-teste');
  const results = document.getElementById('lista-teste');
  button.addEventListener('click', () => {
    const internalLinks = [...document.querySelectorAll('a[href^="#"]')];
    const broken = internalLinks.filter(
      (link) => !document.getElementById(link.getAttribute('href').slice(1))
    );
    const addresses = [...document.querySelectorAll('[id]')].map((element) => element.id);
    const seen = new Set(),
      duplicates = new Set();
    for (const address of addresses) {
      if (seen.has(address)) duplicates.add(address);
      seen.add(address);
    }
    const entryPoints = [
      ['casinha', 'sobre'],
      ['casinha', 'pomar-de-pixels'],
      ['pomar-de-pixels', 'como-foi-feito'],
      ['pomar-de-pixels', 'faca-seu-jardim'],
      ['pomar-de-pixels', 'teste-de-automacao'],
    ];
    const missing = entryPoints.filter(
      ([place, id]) => !document.querySelector(`#${place} a[href="#${id}"]`) || !seen.has(id)
    );
    const checks = [
      {
        ok: !broken.length,
        label: `Links internos: ${broken.length} sem destino de ${internalLinks.length} verificados.`,
      },
      {
        ok: !duplicates.size,
        label: `Endereços de seções e controles: ${duplicates.size} repetido(s).`,
      },
      {
        ok: !missing.length,
        label: `Atalhos entre os espaços: ${entryPoints.length - missing.length} de ${entryPoints.length} disponíveis.`,
      },
    ];
    results.replaceChildren(
      ...checks.map(({ ok, label }) => {
        const item = document.createElement('li');
        item.textContent = (ok ? 'OK · ' : 'Revisar · ') + label;
        return item;
      })
    );
    const passed = checks.filter((check) => check.ok).length;
    summary.textContent = `${passed} de ${checks.length} verificações passaram.`;
  });
}
