import { isPurchasable, products } from './products.js?v=commerce-r02';

const deliveryLabels = {
  INSTANT_DOWNLOAD: 'Instant digital download',
  MADE_TO_ORDER: 'Made-to-order digital design',
};

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function signal(name) {
  document.dispatchEvent(new Event(`mkn:${name}`));
}

function action(product, sourcePage) {
  if (!isPurchasable(product)) {
    return element('p', product.availability ?? 'Currently unavailable.', 'availability');
  }
  const link = element('a', product.ctaLabel, sourcePage === 'parents' ? 'mkn-parent-button' : 'button button-primary');
  link.href = product.listingUrl;
  link.rel = 'noreferrer';
  link.dataset.productId = product.id;
  link.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('mkn:etsy_outbound_click', {
      detail: { product_id: product.id, theme: product.theme, listing_id: product.listingId, source_page: sourcePage },
    }));
  });
  return link;
}

for (const region of document.querySelectorAll('[data-package-grid]')) {
  const cards = products.map((product) => {
    const card = element('article', '', 'package-card');
    const files = document.createElement('ul');
    files.append(...product.included.map((file) => element('li', file)));
    card.append(
      element('h3', product.name),
      element('p', deliveryLabels[product.deliveryType], 'package-price'),
      files,
      element('p', `Excluded: ${product.excluded}`, 'fine'),
      element('p', product.orderInstructions, 'fine'),
      ...(isPurchasable(product) ? [element('p', 'View current price on Etsy.', 'fine')] : []),
      action(product, region.dataset.packageGrid),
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

for (const region of document.querySelectorAll('[data-package-actions]')) {
  region.replaceChildren(...products.map((product) => action(product, region.dataset.packageActions)));
}

for (const region of document.querySelectorAll('[data-package-format]')) {
  const product = products.find((item) => item.id === region.dataset.packageFormat);
  if (product) region.textContent = product.format;
}

for (const sample of document.querySelectorAll('[data-sample]')) {
  sample.addEventListener('toggle', () => {
    if (sample.open) signal('sample_viewed');
  });
}
if (document.body.hasAttribute('data-theme-page')) signal('theme_view');
