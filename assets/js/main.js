/**
 * iSLUCnet — JavaScript principal
 *
 * JS puro, sem dependências e sem etapa de build.
 * O arquivo é carregado com `defer`, então o DOM já existe quando ele roda.
 *
 * Padrão adotado: cada seção ganha uma função `initAlgo()` que sai fora
 * silenciosamente se os elementos dela não estiverem na página. Assim dá para
 * construir a landing page seção por seção sem quebrar nada.
 */

/* --------------------------------------------------------------------------
   Configuração do site (fonte única de verdade para os dados de contato)
   -------------------------------------------------------------------------- */
const SITE = {
  /* Somente dígitos, com DDI 55 — formato exigido pelo link do WhatsApp.
     TODO: confirmar o número real com o cliente (o Figma usa um placeholder). */
  whatsapp: '5541999999999',
  whatsappMessage: 'Olá! Vi o site e gostaria de saber mais sobre os serviços de TI.',
  phone: '+554130293557',
  email: 'contato@islucnet.com.br',
};

/**
 * Monta um link do WhatsApp com mensagem pré-preenchida.
 * @param {string} [message] mensagem específica do contexto (ex.: nome do serviço)
 * @returns {string} URL pronta para uso em href
 */
function whatsappLink(message = SITE.whatsappMessage) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}

/* --------------------------------------------------------------------------
   Utilitários
   -------------------------------------------------------------------------- */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

/* --------------------------------------------------------------------------
   Links do WhatsApp
   Qualquer elemento com [data-whatsapp] vira um link pronto.
   O texto opcional em data-whatsapp é usado como mensagem.
   Ex.: <a data-whatsapp="Quero suporte para meu servidor">Falar agora</a>
   -------------------------------------------------------------------------- */
function initWhatsappLinks() {
  $$('[data-whatsapp]').forEach((el) => {
    const custom = el.dataset.whatsapp.trim();
    el.href = whatsappLink(custom || SITE.whatsappMessage);
    el.target = '_blank';
    el.rel = 'noopener';
  });
}

/* --------------------------------------------------------------------------
   Header: marca o estado "rolado" para o CSS poder reagir
   -------------------------------------------------------------------------- */
function initHeaderScroll() {
  const header = $('[data-header]');
  if (!header) return;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* --------------------------------------------------------------------------
   Menu mobile
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggle = $('[data-nav-toggle]');
  const nav = $('[data-nav]');
  if (!toggle || !nav) return;

  /* Mesmo breakpoint do CSS, onde o menu vira navegação horizontal */
  const desktop = window.matchMedia('(min-width: 1024px)');

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('has-nav-open', open);
  };

  toggle.addEventListener('click', () => setOpen(!isOpen()));

  /* Fecha ao escolher um link */
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  /* Fecha ao clicar fora do menu */
  document.addEventListener('click', (event) => {
    if (!isOpen()) return;
    if (event.target.closest('[data-nav], [data-nav-toggle]')) return;
    setOpen(false);
  });

  /* Fecha com Esc e devolve o foco para o botão */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  /* Ao passar para o layout desktop o painel deixa de existir: sem isso a
     trava de rolagem do body continuaria ativa. */
  desktop.addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}

/* --------------------------------------------------------------------------
   Ano corrente no rodapé: <span data-current-year></span>
   -------------------------------------------------------------------------- */
function initCurrentYear() {
  $$('[data-current-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

/* --------------------------------------------------------------------------
   Inicialização
   -------------------------------------------------------------------------- */
initWhatsappLinks();
initHeaderScroll();
initMobileNav();
initCurrentYear();
