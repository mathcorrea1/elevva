// Modo apresentação: a aplicação real em um iframe da MESMA origem.
// Dentro dele a janela mede como a de um celular, então layouts, painéis e modais se comportam
// como no aparelho, e a sessão é a mesma do acesso direto.
(() => {
  const appUrl = new URL((window.ELEVVA && window.ELEVVA.appUrl) || '/', location.href);
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  // Fora da origem publicada os cookies de sessão seriam bloqueados: usa o modo publicado.
  if (location.origin !== appUrl.origin && !local) {
    location.replace(new URL('apresentacao/demo.html', appUrl));
    return;
  }
  if (location.protocol === 'file:') {
    location.replace(new URL('apresentacao/demo.html', appUrl));
    return;
  }

  const LARGURA = 390; // largura lógica de um smartphone
  const ALTURA_IDEAL = 844;
  const ALTURA_MINIMA = 600;
  const palco = document.getElementById('palco');
  const tela = document.getElementById('tela');
  const app = document.getElementById('app');
  const cheia = document.getElementById('cheia');
  const menor = document.getElementById('menor');
  const maior = document.getElementById('maior');
  let ajuste = Number(sessionStorage.getItem('elevva.zoom')) || 1;

  function dimensionar() {
    const altura = palco.clientHeight - 16;
    const largura = palco.clientWidth - 16;
    const automatico = Math.max(1, altura / ALTURA_IDEAL);
    const maximo = Math.min(altura / ALTURA_MINIMA, largura / LARGURA);
    const escala = Math.min(automatico * ajuste, Math.max(maximo, 0.5));
    tela.style.width = LARGURA * escala + 'px';
    tela.style.height = altura + 'px';
    app.style.width = LARGURA + 'px';
    app.style.height = altura / escala + 'px';
    app.style.transform = 'scale(' + escala + ')';
    menor.disabled = ajuste <= 0.85;
    maior.disabled = automatico * ajuste >= maximo;
  }
  function zoom(passo) {
    ajuste = Math.round(Math.min(1.3, Math.max(0.85, ajuste + passo)) * 100) / 100;
    sessionStorage.setItem('elevva.zoom', ajuste);
    dimensionar();
  }
  menor.addEventListener('click', () => zoom(-0.075));
  maior.addEventListener('click', () => zoom(0.075));

  cheia.hidden = !document.fullscreenEnabled;
  cheia.addEventListener('click', () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen();
  });
  document.addEventListener('fullscreenchange', () => {
    cheia.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';
    dimensionar();
  });

  document.getElementById('recarregar').addEventListener('click', () => {
    try {
      app.contentWindow.location.reload();
    } catch {
      app.src = '/';
    }
  });

  addEventListener('resize', dimensionar);
  dimensionar();
  app.src = '/';
})();
