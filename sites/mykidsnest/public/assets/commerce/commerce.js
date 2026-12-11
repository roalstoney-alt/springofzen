import { isPurchasable, products } from './products.js';

const price = (value) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: value.currency, currencyDisplay: 'code',
}).format(value.amount);
const kit = products.find((product) => product.id === 'L1');

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function signal(name) {
  document.dispatchEvent(new Event(`mkn:${name}`));
}

function action(product) {
  if (!isPurchasable(product)) return element('p', product.availability, 'availability');
  const link = element('a', 'Buy on Etsy', 'button button-primary');
  link.href = product.listingUrl;
  link.rel = 'noreferrer';
  link.addEventListener('click', () => signal('etsy_outbound_click'));
  return link;
}

for (const region of document.querySelectorAll('[data-package-grid]')) {
  const cards = products.map((product) => {
    const card = element('article', '', 'package-card');
    const files = document.createElement('ul');
    files.append(...product.included.map((file) => element('li', file)));
    card.append(
      element('h3', product.name),
      element('p', `${price(product.price)} · ${product.price.kind === 'proposed' ? 'Proposed price' : 'Price checked on Etsy'}`, 'package-price'),
      files,
      element('p', `Excluded: ${product.excluded}`, 'fine'),
      action(product),
    );
    return card;
  });
  region.replaceChildren(...cards);
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    signal('package_view');
    observer.disconnect();
  });
  observer.observe(region);
}

for (const region of document.querySelectorAll('[data-buy-kit]')) {
  region.replaceChildren(action(kit));
}
for (const region of document.querySelectorAll('[data-kit-format]')) {
  region.textContent = kit.format;
}
for (const status of document.querySelectorAll('[data-package-status]')) {
  const product = products.find((item) => item.id === status.dataset.packageStatus);
  if (product) status.textContent = product.availability;
}

for (const sample of document.querySelectorAll('[data-sample]')) {
  sample.addEventListener('toggle', () => {
    if (sample.open) signal('sample_viewed');
  });
}
if (document.body.hasAttribute('data-theme-page')) signal('theme_view');
