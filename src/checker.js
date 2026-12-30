// The "check your website" box in the hero and the findings under it.
import './checker.css';
import { track } from './analytics.js';

const API = ['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://127.0.0.1:8787' : 'https://check.simplyfordevs.com';
const KEY = 'simply-check'; // handed to the booking page so the call starts with the findings

const TOP = 5;
const ERRORS = {
  'bad-url': ['That doesn\'t look like a web address.', 'Try it like yourbusiness.com.'],
  social: ['That\'s a profile page, not your own website.', 'Which is the first thing worth fixing. Book a call and we\'ll plan your site.'],
  unreachable: ['We couldn\'t open that site.', 'Check the spelling. If it\'s right, your customers may be hitting the same wall.'],
  broken: ['That address shows an error page.', 'Check the spelling. If it\'s right, your customers see that error too.'],
  blocked: ['Your site turns away automatic checks.', 'Nothing wrong with that. Book a call and I\'ll look it over by hand.'],
  'not-a-page': ['That link isn\'t a web page.', 'Enter your home page address, like yourbusiness.com.'],
  busy: ['That was a lot of checks.', 'Wait a minute, then try again.'],
  offline: ['The checker isn\'t answering.', 'Try again in a moment, or book a call and I\'ll look by hand.'],
};

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text; // results quote other people's pages: always text, never HTML
  return n;
};

export function initChecker({ scrollTo, remeasure }) {
  const form = document.getElementById('check-form');
  const report = document.getElementById('report');
  if (!form || !report) return;
  const input = form.elements.url;
  const button = form.querySelector('button');
  const note = document.getElementById('check-note');
  const panel = report.querySelector('.report__panel');
  const idle = note.textContent;
  let quiet = false;

  const say = (message, isError) => { note.textContent = message; note.classList.toggle('is-error', !!isError); };

  const show = (...nodes) => {
    panel.replaceChildren(...nodes);
    report.hidden = false;
    remeasure();
  };

  const bookButton = (label, name) => {
    const a = el('a', 'btn btn--primary report__book', label);
    a.href = './book/';
    a.dataset.track = name;
    return a;
  };

  function renderError(code) {
    const [head, body] = ERRORS[code] || ERRORS.offline;
    const h = el('h2', 'report__title', head);
    h.tabIndex = -1;
    show(h, el('p', 'report__lead', body), bookButton('Book a call', 'check-book-error'));
    return h;
  }

  const findings = (list) => {
    const ul = el('ul', 'findings');
    for (const issue of list) {
      const li = el('li', `is-w${issue.weight}`);
      li.append(el('b', null, issue.title), el('span', null, issue.detail ? `${issue.why} ${issue.detail}` : issue.why));
      ul.append(li);
    }
    return ul;
  };

  const fold = (cls, name, count, body) => {
    const d = el('details', cls);
    const s = el('summary');
    s.append(el('span', null, name), el('em', null, String(count)));
    d.append(s, body);
    d.addEventListener('toggle', remeasure);
    return d;
  };

  function render(data) {
    const n = data.issues.length;
    const h = el('h2', 'report__title', n === 0 ? 'No problems found.' : n === 1 ? '1 thing to fix.' : `${n} things to fix.`);
    h.tabIndex = -1;
    const nodes = [h, el('p', 'report__site', data.site), el('p', 'report__ran', `${data.ran} checks run, ${data.ran - n} passed.`)];

    if (data.partial) nodes.push(el('p', 'report__lead', 'Your page is drawn by scripts, so only part of it could be checked.'));
    if (n === 0) nodes.push(el('p', 'report__lead', 'The basics are covered. Whether it looks and reads like a business worth calling takes a person.'));

    if (n) {
      // the worst few in the open; everything else one tap away, by subject
      nodes.push(el('h3', 'report__head', n > TOP ? 'Fix these first' : 'What to fix'), findings(data.issues.slice(0, TOP)));
    }
    if (n > TOP) {
      nodes.push(bookButton('Book a call', 'check-book-top'), el('h3', 'report__head', `The other ${n - TOP}`));
      const rest = data.issues.slice(TOP);
      for (const { name } of data.groups) {
        const list = rest.filter((i) => i.group === name);
        if (list.length) nodes.push(fold('report__group', name, list.length, findings(list)));
      }
    }

    const passed = data.ran - n;
    if (passed) {
      const body = el('div');
      for (const g of data.groups.filter((g) => g.passed.length)) {
        const ul = el('ul');
        g.passed.forEach((p) => ul.append(el('li', null, p)));
        body.append(el('h4', null, g.name), ul);
      }
      nodes.push(fold('report__group report__passed', "What you're doing right", passed, body));
    }

    const next = el('div', 'report__next');
    next.append(
      el('p', 'report__ask', n ? 'Want these fixed?' : 'Want a second opinion?'),
      el('p', null, 'On a call we go through your site together and what it would take.'),
      bookButton('Book a call', 'check-book'),
    );
    nodes.push(next);
    show(...nodes);
    return h;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = input.value.trim().replace(/\s+/g, '');
    const silent = quiet;
    if (!/\.[a-z]{2,}/i.test(url)) {
      input.setAttribute('aria-invalid', 'true');
      say('Type your web address, like yourbusiness.com.', true);
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    form.classList.add('is-busy');
    button.disabled = true;
    say('Opening your site…');
    track('check-run');

    let data;
    try {
      const res = await fetch(`${API}/?url=${encodeURIComponent(url)}${silent ? '&quiet=1' : ''}`, { signal: AbortSignal.timeout(20000) });
      data = await res.json();
      if (!data.error) {
        // the rules are only downloaded once somebody actually runs a check
        const { analyze } = await import('../checker/analyze.js');
        data = { site: data.site, ...analyze(data.html, data) };
      }
    } catch { data = { error: 'offline' }; }

    form.classList.remove('is-busy');
    button.disabled = false;
    say(idle);
    if (data.error === 'bad-url') { input.setAttribute('aria-invalid', 'true'); say(ERRORS['bad-url'].join(' '), true); return; }

    const found = data.error ? [] : data.issues.slice(0, 25).map((i) => i.title);
    if (!data.error && data.issues.length > 25) found.push(`and ${data.issues.length - 25} more`);
    try { sessionStorage.setItem(KEY, JSON.stringify({ site: data.site || url, issues: found })); } catch { /* storage off */ }
    if (!data.error) track('check-result', { issues: data.issues.length });

    const heading = data.error ? renderError(data.error) : render(data);
    scrollTo(report);
    heading.focus({ preventScroll: true });
  });

  // "Their results" in the CRM opens /?check=site: run it without noting it as a new visit
  const asked = new URLSearchParams(location.search).get('check');
  if (asked) { input.value = asked; quiet = true; setTimeout(() => { form.requestSubmit(); quiet = false; }, 1500); }

  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid')) { input.removeAttribute('aria-invalid'); say(idle); }
  });
}
