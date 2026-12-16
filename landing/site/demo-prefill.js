// Presentation-only shortcut. Uses the visible form's normal inputs and buttons.
// No app hooks, storage, credentials, API calls, generation or publication.
(() => {
  const frame = document.getElementById('app');
  const trigger = document.getElementById('preencher-aula');
  const status = document.getElementById('preenchimento-status');
  const objective = 'Trabalhar a formação de palavras de duas sílabas (MALA, PATO e BOLA) em duas atividades: uma escolha única sobre letra inicial e uma ordenação de sílabas. Use apenas texto, instruções curtas, dicas e feedback acolhedor.';
  const kinds = ['Escolha única', 'Mais de uma resposta', 'Montar uma sequência', 'Associar pares', 'Resposta escrita'];
  const wanted = new Set(['Escolha única', 'Montar uma sequência']);
  let observer;
  let working = false;
  let messageField = null;

  function button(doc, label) {
    return [...doc.querySelectorAll('[role="button"],button')]
      .find(el => el.getAttribute('aria-label') === label);
  }
  function selected(el) {
    return el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true';
  }
  function form() {
    try {
      const doc = frame.contentDocument;
      const field = doc?.querySelector('[aria-label="Objetivo da aula"]');
      const options = doc && button(doc, 'Personalizar nível e formatos');
      if (!field || !options || !field.getClientRects().length || field.disabled || field.readOnly ||
          field.closest('[aria-hidden="true"],[inert]') || options.getAttribute('aria-disabled') === 'true' ||
          doc.querySelector('[role="dialog"]')) return null;
      return { doc, field, options };
    } catch { return null; }
  }
  function refresh() {
    const current = form();
    const ready = !!current;
    trigger.hidden = !ready && !working;
    trigger.disabled = working || !ready;
    if (!working && current && current.field !== messageField) status.textContent = '';
    status.hidden = !status.textContent || (!ready && !working);
  }
  function attach() {
    observer?.disconnect();
    try {
      const doc = frame.contentDocument;
      if (doc?.body) {
        observer = new MutationObserver(refresh);
        observer.observe(doc.body, { childList: true, subtree: true, attributes: true,
          attributeFilter: ['aria-hidden', 'aria-disabled', 'disabled', 'readonly', 'inert', 'style'] });
      }
    } catch { /* Cross-origin frames never receive this shortcut. */ }
    refresh();
  }
  async function waitFor(check) {
    const end = Date.now() + 3000;
    while (Date.now() < end) {
      const value = check();
      if (value) return value;
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    throw new Error('Form not ready');
  }
  async function click(doc, label) {
    const el = button(doc, label);
    if (!el || el.getAttribute('aria-disabled') === 'true' || el.disabled)
      throw new Error('Control unavailable');
    el.click();
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  trigger.addEventListener('click', async () => {
    const current = form();
    if (!current || working) return;
    const { doc, field, options } = current;
    working = true;
    messageField = field;
    refresh();
    status.hidden = false;
    status.textContent = 'Preenchendo o exemplo…';
    let openedOptions = false;
    try {
      // Native setter + bubbling input updates the React controlled field normally.
      const win = doc.defaultView;
      const prototype = field.tagName === 'TEXTAREA' ? win.HTMLTextAreaElement.prototype : win.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(prototype, 'value').set.call(field, objective);
      field.dispatchEvent(new win.Event('input', { bubbles: true }));
      field.dispatchEvent(new win.Event('change', { bubbles: true }));
      options.click();
      openedOptions = true;
      await waitFor(() => button(doc, 'Usar estas opções'));
      await click(doc, 'Silábico com valor sonoro');
      await click(doc, '2');
      for (const kind of kinds) {
        const el = button(doc, kind);
        if (!el) throw new Error('Activity control unavailable');
        if (selected(el) !== wanted.has(kind)) await click(doc, kind);
      }
      await click(doc, 'Usar estas opções');
      openedOptions = false;
      const confirmation = await waitFor(() => button(doc, 'Meu pedido contém apenas objetivos e conteúdo pedagógico'));
      // This assertion applies only to the public fixed example just inserted.
      if (!selected(confirmation)) await click(doc, 'Meu pedido contém apenas objetivos e conteúdo pedagógico');
      await waitFor(() => field.value === objective && selected(button(doc, 'Meu pedido contém apenas objetivos e conteúdo pedagógico')));
      status.textContent = 'Exemplo preenchido: 2 atividades. Confira e clique em Gerar proposta de aula.';
      field.scrollIntoView({ block: 'center', behavior: 'instant' });
    } catch {
      if (openedOptions) button(doc, 'Fechar painel')?.click();
      status.textContent = 'Confira os campos no aplicativo. Não foi possível completar o preenchimento.';
    } finally {
      working = false;
      refresh();
    }
  });
  frame.addEventListener('load', attach);
  attach();
})();
