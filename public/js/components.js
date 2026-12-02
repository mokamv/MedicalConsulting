(() => {
  const path = window.location.pathname;

  const activePage = () => {
    if (path === '/' || /\/index\.html$/.test(path)) return 'index';
    if (/directions/.test(path)) return 'directions';
    if (/ourservices/.test(path)) return 'ourservices';
    if (/contact/.test(path)) return 'contact';
    return '';
  };

  const active = activePage();

  const items = [
    ['/index.html',       'index',       'Hjem'],
    ['/directions.html',  'directions',  'Veibeskrivelse'],
    ['/ourservices.html', 'ourservices', 'Våre tjenester'],
    ['/contact.html',     'contact',     'Kontakt og åpningstider']
  ];

  const menuLink = (href, page, text) =>
    `<a${active === page ? ' class="active" aria-current="page"' : ''} href="${href}">${text}</a>`;

  const navHTML =
    '<header class="topnav">' +
      '<a class="logo-link" href="/index.html"><img class="logo" src="/media/logo.png" width="76" height="75" alt="Bærum Lungeklinikk Logo"></a>' +
      '<nav class="nav-links" aria-label="Hovedmeny">' +
        items.map(i => menuLink(i[0], i[1], i[2])).join('') +
      '</nav>' +
      '<div class="dropdown">' +
        '<button class="dropbtn" type="button" aria-expanded="false" aria-controls="mobile-menu">' +
          '<span class="burger" aria-hidden="true"></span><span>Meny</span>' +
        '</button>' +
        '<nav class="dropdown-content" id="mobile-menu" aria-label="Mobilmeny">' +
          items.map(i => menuLink(i[0], i[1], i[2])).join('') +
        '</nav>' +
      '</div>' +
    '</header>';

  // Tekst om e-post og helseopplysninger — endres kun her
  const NOTICE_TEXT =
    '<p>Bærum Lungeklinikk har iht. personopplysningsforskriften og Norm for informasjonssikkerhet ikke anledning til å gi svar som inneholder helseopplysninger pr e-post. Vi vil derfor besvare din henvendelse via sikker kanal dersom nødvendig.</p>' +
    '<p>Noter deg vårt nummer, slik at du er tilgjengelig for samtale dersom vi kontakter deg. Fint om du sender oss din fødselsdato (<strong>IKKE</strong> personnummer), og gjerne mobilnummer slik at vi raskt kan ta kontakt ved behov for ytterligere opplysninger.</p>' +
    '<p>For din egen sikkerhet bør du ikke sende e-post som inneholder sensitive eller andre opplysninger underlagt taushetsplikt.</p>';

  // Utfoldbar knapp
  const emailNotice = (id) =>
    '<details class="email-notice"' + (id ? ' id="' + id + '"' : '') + '>' +
      '<summary><span class="email-notice-icon" aria-hidden="true">i</span>Les dette før du sender e-post til oss</summary>' +
      '<div class="email-notice-body">' + NOTICE_TEXT + '</div>' +
    '</details>';

  // Alltid synlig boks (bruk data-email-notice="static")
  const emailNoticeStatic = () =>
    '<div class="email-notice email-notice--static" role="note">' +
      '<p class="email-notice-title"><span class="email-notice-icon" aria-hidden="true">i</span>Les dette før du sender e-post til oss</p>' +
      '<div class="email-notice-body">' + NOTICE_TEXT + '</div>' +
    '</div>';

  const footerHTML =
    '<div class="footer-inner">' +
    '<h3>Kontaktinformasjon</h3>' +
    '<p>Adresse: <a class="email-link" href="https://www.google.com/maps/search/?api=1&query=Brodtkorbs+gate+7+1338+Sandvika" target="_blank" rel="noopener">Thon Senter Sandvika, Servicebygget, 4. etasje, Brodtkorbs gate 7, 1338 Sandvika</a></p>' +
    '<p>E-post: <a class="email-link" href="mailto:lungelege@gmail.com">lungelege@gmail.com</a></p>' +
    '<p><a class="email-link footer-notice-link" href="/contact.html#epost-info"><span class="email-notice-icon" aria-hidden="true">i</span>Les dette før du sender e-post til oss</a></p>' +
    '<p>Telefon: <a class="email-link" href="tel:+4767799911">67 79 99 11</a></p>' +
    '<p>Org. nr.: 933 379 728</p>' +
    '<p class="footer-note">Vi ser frem til å hjelpe deg med dine helsebehov!</p>' +
    '</div>';

  document.body.insertAdjacentHTML('afterbegin', navHTML);

  document.addEventListener('DOMContentLoaded', () => {
    const dd = document.querySelector('.dropdown');
    const btn = dd.querySelector('.dropbtn');
    const setOpen = (open) => {
      dd.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!dd.classList.contains('open'));
    });
    document.addEventListener('click', (e) => { if (!dd.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(false); btn.focus(); } });
    window.addEventListener('resize', () => { if (window.innerWidth > 740) setOpen(false); });

    document.querySelectorAll('.services a.button').forEach((a) => {
      if (new URL(a.href, location.href).pathname === path) {
        a.classList.add('active');
        a.setAttribute('aria-current', 'page');
      }
    });

    // Rolig inntoning av seksjoner som ligger under skjermkanten
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -5% 0px' });

      const sel = '.svc-section, .svc-practical, .callout, .section, .block, .info-item, .dir-outro';
      const vh = window.innerHeight;
      document.querySelectorAll(sel).forEach((el) => {
        // Bare elementer som er helt under skjermkanten, så ingenting som allerede vises skjules
        if (el.getBoundingClientRect().top > vh + 40) {
          el.classList.add('reveal');
          io.observe(el);
        }
      });

      // Sikkerhetsnett: vis alt hvis man hopper rett ned (lenke med #) eller printer
      const showAll = () => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
      window.addEventListener('beforeprint', showAll);
      window.addEventListener('pageshow', (e) => { if (e.persisted) showAll(); });
    }

    const topnav = document.querySelector('.topnav');
    const onScroll = () => topnav.classList.toggle('scrolled', window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let footer = document.querySelector('footer');
    if (!footer) {
      footer = document.createElement('footer');
      document.body.appendChild(footer);
    }
    footer.innerHTML = footerHTML;

    document.querySelectorAll('[data-email-notice]').forEach((el) => {
      el.outerHTML = el.dataset.emailNotice === 'static' ? emailNoticeStatic() : emailNotice(el.id);
    });

    // Lenken i footeren peker til #epost-info på kontaktsiden: åpne og vis varselet
    const openNoticeFromHash = () => {
      if (location.hash !== '#epost-info') return;
      const d = document.getElementById('epost-info');
      if (!d) return;
      d.open = true;
      d.scrollIntoView({ block: 'center', behavior: 'smooth' });
      d.classList.remove('is-highlighted');
      setTimeout(() => d.classList.add('is-highlighted'), 350);
      setTimeout(() => d.classList.remove('is-highlighted'), 3200);
    };
    openNoticeFromHash();
    window.addEventListener('hashchange', openNoticeFromHash);
  });
})();
