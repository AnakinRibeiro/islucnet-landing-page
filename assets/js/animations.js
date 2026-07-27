/**
 * iSLUCnet — Animações (GSAP + ScrollTrigger)
 *
 * Como isto evita o "flash" de conteúdo:
 *   1. Um script inline no <head> marca <html class="has-anim">.
 *   2. O CSS zera a opacidade dos elementos animados enquanto essa classe existe.
 *   3. Aqui, o GSAP grava o estado inicial em style inline (`gsap.set`) e só
 *      então a classe é removida — a troca acontece sem nenhum quadro visível.
 *
 * Se o GSAP não carregar, ou se a pessoa pedir menos movimento, a classe é
 * removida na hora e a página fica exatamente como sem JavaScript.
 */

(() => {
  const root = document.documentElement;
  const showEverything = () => root.classList.remove('has-anim');

  /* Sem GSAP (arquivo bloqueado, offline, etc.): mostra tudo e sai. */
  if (!window.gsap || !window.ScrollTrigger) {
    showEverything();
    return;
  }

  /* Quem pede "menos movimento" recebe a página estática. */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    showEverything();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const EASE = 'power3.out';
  const $$ = (sel) => gsap.utils.toArray(sel);

  /* Distância padrão da subida: curta o bastante para parecer resposta, não
     viagem. */
  const RISE = 24;

  /* ------------------------------------------------------------------
     1. Estado inicial — precisa vir antes de liberar o CSS
     ------------------------------------------------------------------ */
  const hidden = [
    '.header__inner',
    '.hero__title',
    '.hero__subtitle',
    '.hero__main .btn',
    '.trust-item',
    '.section-header__eyebrow',
    '.section-header__title',
    '.service-card',
    '.service-cta',
    '.about__visual',
    '.about__text > *',
    '.testimonial',
    '.testimonials__cta',
    '.faq__item',
    '.faq__cta',
    '.final-cta__title',
    '.final-cta__text',
    '.final-cta__button',
    '.footer__brand',
    '.footer__col',
    '.footer__bottom',
  ];

  hidden.forEach((sel) => gsap.set(sel, { opacity: 0, y: RISE }));

  /* A foto do Hero entra com um leve zoom-out; o quadro final é o do Figma. */
  gsap.set('.hero__image', { opacity: 0, scale: 1.06 });
  gsap.set('.whatsapp-fab', { opacity: 0, scale: 0.6 });
  gsap.set('.service-card__icon', { scale: 0.86, opacity: 0 });
  gsap.set('.about__visual img', { scale: 1.12 });

  showEverything();

  /* ------------------------------------------------------------------
     2. Entrada do topo (sem esperar rolagem)
     ------------------------------------------------------------------ */
  const intro = gsap.timeline({ defaults: { duration: 0.9, ease: EASE } });

  intro
    .to('.hero__image', { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' })
    .to('.header__inner', { opacity: 1, y: 0, duration: 0.7 }, 0.1)
    .to('.hero__title', { opacity: 1, y: 0 }, 0.25)
    .to('.hero__subtitle', { opacity: 1, y: 0 }, 0.38)
    .to('.hero__main .btn', { opacity: 1, y: 0, duration: 0.7 }, 0.5)
    .to('.trust-item', { opacity: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.6)
    .to('.whatsapp-fab', { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.7)' }, 0.9);

  /* ------------------------------------------------------------------
     3. Revelação por rolagem
     ------------------------------------------------------------------ */

  /** Anima um grupo quando ele entra na tela, com escalonamento opcional. */
  function revealOnScroll(selector, options = {}) {
    const items = $$(selector);
    if (!items.length) return;

    const {
      trigger = null,       // dispara pelo container em vez de cada item
      stagger = 0.1,
      duration = 0.8,
      start = 'top 85%',
      extra = {},           // propriedades adicionais (ex.: scale)
    } = options;

    const target = { opacity: 1, y: 0, duration, ease: EASE, stagger, ...extra };

    if (trigger) {
      gsap.to(items, {
        ...target,
        scrollTrigger: { trigger, start, once: true },
      });
      return;
    }

    /* Sem container: cada item vira seu próprio gatilho — o escalonamento
       acontece entre os que aparecem juntos, via `batch`. */
    ScrollTrigger.batch(items, {
      start,
      once: true,
      onEnter: (batch) => gsap.to(batch, target),
    });
  }

  /* Cabeçalhos de seção (eyebrow + título sobem juntos) */
  $$('.section-header').forEach((header) => {
    revealOnScroll(
      gsap.utils.toArray('.section-header__eyebrow, .section-header__title', header),
      { trigger: header, stagger: 0.12 }
    );
  });

  /* Serviços: cards escalonados; o ícone cresce junto com o card */
  revealOnScroll('.service-card, .service-cta', { stagger: 0.09 });
  ScrollTrigger.batch('.service-card__icon', {
    start: 'top 85%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        scale: 1,
        duration: 0.6,
        ease: 'back.out(1.6)',
        stagger: 0.09,
        delay: 0.15,
      }),
  });

  /* Sobre: a foto perde o zoom enquanto o texto sobe */
  const about = document.querySelector('.about__inner');
  if (about) {
    gsap
      .timeline({ scrollTrigger: { trigger: about, start: 'top 80%', once: true } })
      .to('.about__visual', { opacity: 1, y: 0, duration: 0.9, ease: EASE })
      .to('.about__visual img', { scale: 1, duration: 1.4, ease: 'power2.out' }, 0)
      .to('.about__text > *', { opacity: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.12 }, 0.15);
  }

  /* Depoimentos e FAQ */
  revealOnScroll('.testimonial', { stagger: 0.1 });
  revealOnScroll('.testimonials__cta', { duration: 0.7 });
  revealOnScroll('.faq__item', { stagger: 0.07, duration: 0.6 });
  revealOnScroll('.faq__cta', { duration: 0.7 });

  /* CTA final */
  const finalCta = document.querySelector('.final-cta');
  if (finalCta) {
    revealOnScroll('.final-cta__title, .final-cta__text, .final-cta__button', {
      trigger: finalCta,
      stagger: 0.12,
    });

    /* Parallax suave da foto: ±5% dentro dos 10% de sobra do `scale`.
       Fora da faixa animada o enquadramento volta a ser o do Figma. */
    gsap.set('.final-cta__image', { scale: 1.1 });
    gsap.fromTo(
      '.final-cta__image',
      { yPercent: -5 },
      {
        yPercent: 5,
        ease: 'none',
        scrollTrigger: {
          trigger: finalCta,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      }
    );
  }

  /* Rodapé — inclusive a linha de copyright, que é o último elemento da página.
     Ela precisa do mesmo gatilho do resto do rodapé: sozinha, o topo dela nunca
     chega à linha de 85% da tela (no fim da rolagem ela para perto de 92%), e o
     ScrollTrigger não dispararia nunca. */
  revealOnScroll('.footer__brand, .footer__col, .footer__bottom', {
    trigger: '.footer__top',
    stagger: 0.09,
  });

  /* As fotos entram com `loading="lazy"`: quando chegam, a altura da página
     muda e os gatilhos precisam ser recalculados. */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
