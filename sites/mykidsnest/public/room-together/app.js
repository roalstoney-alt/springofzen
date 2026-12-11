(() => {
  'use strict';
  const form = document.getElementById('room-form');
  const result = document.getElementById('result');
  const title = document.getElementById('result-title');
  const body = document.getElementById('result-body');
  const error = document.getElementById('form-error');
  const print = document.getElementById('print-plan');
  const reset = document.getElementById('reset-plan');
  const themeLink = document.getElementById('result-theme');
  const ALLOWED_AGES = new Set(['3–4 years', '5–6 years', '7–9 years', '10+ years']);
  const ALLOWED_SIZES = new Set(['small', 'medium', 'large', 'unknown']);
  const ALLOWED_BUDGETS = new Set(['reuse', 'low', 'flexible']);
  const ALLOWED_NEEDS = new Set(['play', 'read', 'order', 'refresh']);
  const ALLOWED_THEMES = new Set(['ocean', 'space', 'forest']);

  // Pre-select bounded theme if arrived from /ocean/, /space/, or /forest/
  const queryWorld = new URLSearchParams(location.search).get('world');
  if (ALLOWED_THEMES.has(queryWorld)) {
    const radio = form.querySelector(`input[name="theme"][value="${queryWorld}"]`);
    if (radio) radio.checked = true;
  }

  const themeInfo = {
    ocean: { name: 'Ocean', activity: 'Draw one sea creature together. Put the drawing in a reading or activity corner and invent a short story about it.' },
    space: { name: 'Space', activity: 'Choose a planet together and make a paper mission map for the room. Keep the activity away from the resting area.' },
    forest: { name: 'Forest', activity: 'Choose an imaginary woodland friend and make a simple story card for a calm reading corner.' }
  };
  const needs = {
    play: 'Keep a flexible play surface clear, with a reachable storage basket for creative materials.',
    read: 'Create one quiet, adequately lit reading corner using furniture already available.',
    order: 'Choose reachable, stable storage and agree on one simple daily tidy-up activity.',
    refresh: 'Use removable, replaceable story cards and accessories instead of permanent theme fixtures.'
  };
  const sizeAdvice = {
    small: 'For a small or shared room, favor multipurpose zones and keep a clear path to the door.',
    medium: 'For a medium room, identify separate resting and activity areas without blocking natural light.',
    large: 'For a larger room, define a small set of purposeful zones rather than filling every open area.',
    unknown: 'Measure and photograph the existing furniture privately before deciding on any purchase.'
  };
  const budgetAdvice = {
    reuse: 'First experiment: rearrange one existing corner without buying anything.',
    low: 'First experiment: add one low-cost, removable storytelling detail after checking suitability.',
    flexible: 'First experiment: test a temporary setup before committing to fixed furniture or hardware.'
  };
  function bullet(label, value) {
    const li = document.createElement('li');
    const strong = document.createElement('strong'); strong.textContent = label + ': ';
    li.appendChild(strong);li.appendChild(document.createTextNode(value));return li;
  }
  // Local signals carry no form answers and do not contact an analytics service.
  form.addEventListener('input', () => {
    document.dispatchEvent(new Event('mkn:planner_started'));
  }, { once: true });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const age = String(data.get('age') || '');
    const size = String(data.get('size') || 'small');
    const budget = String(data.get('budget') || 'reuse');
    const need = String(data.get('need') || 'play');
    const themeKey = String(data.get('theme') || 'ocean');
    if (!ALLOWED_AGES.has(age) || !ALLOWED_SIZES.has(size) || !ALLOWED_BUDGETS.has(budget) || !ALLOWED_NEEDS.has(need) || !ALLOWED_THEMES.has(themeKey)) {
      error.hidden = false;
      document.getElementById('age').focus();
      return;
    }
    error.hidden = true;
    const theme = themeInfo[themeKey];
    title.textContent = `${theme.name} room · age ${age}`;
    const ul = document.createElement('ul');
    ul.appendChild(bullet('Parent starts with the space', sizeAdvice[size]));
    ul.appendChild(bullet('Practical priority', needs[need]));
    ul.appendChild(bullet('Make one choice together', theme.activity));
    ul.appendChild(bullet('Keep costs grounded', budgetAdvice[budget]));
    ul.appendChild(bullet('Close the loop', 'After trying it, ask the parent what worked, then choose one small change together. Keep bright or moving projection effects for supervised exploration periods, not sleep time.'));
    ul.appendChild(bullet('Safety always comes first', 'Check furniture anchoring, windows, cords, trip hazards, electrical access, appropriate lighting and age-specific needs before changing the room.'));
    body.replaceChildren(ul);
    themeLink.href = `/${themeKey}/`;
    themeLink.textContent = `Explore the ${theme.name} world`;
    result.hidden = false;
    document.dispatchEvent(new Event('mkn:planner_completed'));
    result.focus();
    result.scrollIntoView({behavior: 'smooth', block: 'start'});
  });
  print.addEventListener('click', () => window.print());
  if (reset) {
    reset.addEventListener('click', () => {
      form.reset();
      error.hidden = true;
      body.replaceChildren();
      result.hidden = true;
      document.getElementById('age').focus();
    });
  }
  // Deliberately NO browser storage, cookies, analytics, network calls, or backend submission.
})();
