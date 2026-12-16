(() => {
  const appUrl = (window.ELEVVA && window.ELEVVA.appUrl) || '/';
  // No computador o botão abre o modo apresentação; no celular, a própria aplicação.
  const computador = matchMedia('(min-width: 900px) and (pointer: fine)');
  const atualizar = () => {
    document.querySelectorAll('[data-abrir]').forEach((botao) => {
      botao.href = computador.matches ? 'demo.html' : appUrl;
    });
  };
  computador.addEventListener('change', atualizar);
  atualizar();
})();
