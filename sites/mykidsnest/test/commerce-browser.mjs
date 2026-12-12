// Run against the local preview or production in a fresh Chrome context.
// Etsy navigations are intercepted after clicking so this never starts an order.
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [mode, base, playwrightPath, output] = process.argv.slice(2);
assert.ok(['local', 'production'].includes(mode) && base && playwrightPath && output);
const { default: playwright } = await import(pathToFileURL(playwrightPath));
const browser = await playwright.chromium.launch({ channel: 'chrome', headless: true });
const listings = [
  { id: 'L1', listing: '4623671163', slug: 'custom-vintage-circus-kids-bedroom', label: 'Buy Inspiration Kit on Etsy' },
  { id: 'L2', listing: '4638266373', slug: 'personalized-vintage-circus-kids-bedroom', label: 'Order Your Custom Concept' },
  { id: 'L3', listing: '4638277273', slug: 'personalized-vintage-circus-kids-room', label: 'Order Your Handover Pack' },
];
const records = [];

async function open(page, route, width) {
  const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200, route);
  assert.match(response.headers()['content-security-policy'], /frame-ancestors 'none'/, route);
  assert.equal(response.headers()['x-content-type-options'], 'nosniff', route);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, route);
}

async function checkLinks(region, source) {
  await region.getByRole('link', { name: listings[0].label, exact: true }).waitFor();
  const links = region.locator('a[data-product-id]');
  assert.equal(await links.count(), 3, source);
  for (const item of listings) {
    const link = region.getByRole('link', { name: item.label, exact: true });
    assert.equal(await link.getAttribute('href'), `https://www.etsy.com/listing/${item.listing}/${item.slug}`, source);
    assert.equal(await link.getAttribute('data-product-id'), item.id);
    assert.equal(await link.getAttribute('rel'), 'noreferrer');
    await link.click();
    assert.deepEqual(await region.page().evaluate(() => window.outbound.at(-1)), {
      product_id: item.id, theme: 'vintage-circus', listing_id: item.listing, source_page: source,
    });
  }
}

async function capture(page, label) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled([...document.images].filter((img) => !img.closest('[aria-hidden="true"]')).map((img) => {
      if (img.loading === 'lazy') img.loading = 'eager';
      return img.decode();
    }));
  });
  await page.screenshot({ path: path.join(output, label + '.png'), fullPage: true });
}

try {
  for (const [device, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844], ['narrow', 320, 720]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: device !== 'desktop', hasTouch: device !== 'desktop', reducedMotion: 'reduce' });
    const errors = [];
    const websitePosts = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => {
      if (request.url().startsWith(base) && request.method() === 'POST') websitePosts.push(request.url());
    });
    await page.addInitScript(() => {
      window.outbound = [];
      document.addEventListener('mkn:etsy_outbound_click', (event) => window.outbound.push(event.detail));
      document.addEventListener('click', (event) => {
        if (event.target.closest('a[data-product-id]') && !window.exerciseNavigation) event.preventDefault();
      });
    });
    await open(page, '/', width);
    const homeGrid = page.locator('[data-package-grid="home"]');
    await checkLinks(homeGrid, 'home');
    await checkLinks(page.locator('[data-package-actions="how-it-works"]'), 'how-it-works');
    const homeText = await homeGrid.innerText();
    assert.equal(homeText.match(/View current price on Etsy/g)?.length, 3);
    assert.equal(homeText.match(/Instant digital download/g)?.length, 1);
    assert.equal(homeText.match(/Made-to-order digital design/g)?.length, 2);
    assert.doesNotMatch(homeText, /\$|USD\s+\d|proposed price|purchase paused|on hold|pending|PNG/i);
    if (device !== 'narrow') await capture(page, 'home-' + device);

    await open(page, '/room-designs/vintage-circus/', width);
    const productGrid = page.locator('[data-package-grid="vintage-circus"]');
    await checkLinks(productGrid, 'vintage-circus');
    assert.equal(await productGrid.innerText(), homeText);
    await page.getByText('Open the sunlit reading nook sample').click();
    await page.locator('details[open] img').evaluate((img) => img.decode());
    if (device !== 'narrow') await capture(page, 'vintage-circus-' + device);

    if (device !== 'narrow') {
      await page.route('https://www.etsy.com/listing/**', (route) => route.fulfill({ body: 'Navigation test destination' }));
      for (const item of listings) {
        const destination = `https://www.etsy.com/listing/${item.listing}/${item.slug}`;
        await page.evaluate(() => { window.exerciseNavigation = true; });
        await Promise.all([
          page.waitForURL(destination),
          productGrid.getByRole('link', { name: item.label, exact: true }).click(),
        ]);
        assert.equal(page.url(), destination);
        await open(page, '/room-designs/vintage-circus/', width);
      }
    }

    await open(page, '/parents/', width);
    await checkLinks(page.locator('[data-package-actions="parents"]'), 'parents');

    for (const theme of ['ocean', 'space', 'forest']) {
      await open(page, '/room-together/?world=' + theme, width);
      assert.equal(await page.locator(`input[value="${theme}"]`).isChecked(), true);
      await page.getByLabel("Child's age range").selectOption({ index: 1 });
      await page.getByRole('button', { name: 'Make our first plan' }).click();
      assert.equal(await page.locator('#result-theme').getAttribute('href'), '/' + theme + '/');
      assert.equal(await page.getByRole('link', { name: listings[0].label, exact: true }).count(), 0);
      await page.getByText('Explore Vintage Circus as a different theme', { exact: true }).click();
      await checkLinks(page.locator('[data-package-actions="planner"]'), 'planner');
      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.locator('.plan-next').isVisible(), false);
      await page.emulateMedia({ media: 'screen' });
      if (theme === 'forest' && device !== 'narrow') await capture(page, 'planner-' + device);
      await page.getByRole('button', { name: 'Reset / Change choices' }).click();
      assert.equal(await page.locator('#result').isVisible(), false);
    }

    await open(page, '/faq/', width);
    await page.waitForFunction(() => document.querySelector('[data-package-format="L1"]').textContent.includes('five JPGs'));
    assert.match(await page.locator('[data-package-format="L3"]').textContent(), /XLSX/);
    await open(page, '/professionals/', width);
    assert.equal(await page.getByText(/Trade inquiries and bespoke sample requests are currently unavailable/).isVisible(), true);
    assert.equal(await page.locator('form').count(), 0);
    for (const theme of ['ocean', 'space', 'forest']) {
      await open(page, '/' + theme + '/', width);
      assert.equal(await page.locator('a[data-product-id]').count(), 0);
    }

    const tokenPromise = page.waitForResponse((response) => response.url().endsWith('/api/inquiry-token'));
    await open(page, '/request/', width);
    const tokenResponse = await tokenPromise;
    const status = page.locator('[data-form-status]');
    const submit = page.getByRole('button', { name: 'Send adult inquiry' });
    assert.match(tokenResponse.headers()['cache-control'], /no-store/);
    if (mode === 'production') {
      assert.equal(tokenResponse.status(), 200);
      await page.waitForFunction(() => !document.querySelector('[data-parent-inquiry] fieldset').disabled);
      assert.match(await status.textContent(), /You can send an adult inquiry/);
    } else {
      assert.equal(tokenResponse.status(), 503);
      await page.getByText(/Online inquiries are not available yet/).waitFor();
      assert.equal(await submit.isDisabled(), true);
    }
    assert.deepEqual(websitePosts, []);
    assert.deepEqual(errors, []);
    records.push({ mode, device, viewport: [width, height], distinctListingIds: listings.map((item) => item.listing), checkedSources: ['home', 'how-it-works', 'vintage-circus', 'parents', 'planner'], inquiryStatus: tokenResponse.status() });
    await page.close();
  }
  console.log(JSON.stringify(records, null, 2));
} finally {
  await browser.close();
}
