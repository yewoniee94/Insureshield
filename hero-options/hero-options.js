const OPTIONS = [
  { id: '', label: 'Original', hint: 'Package value slider' },
  { id: 'commodity', label: 'A · Commodity', hint: 'What you ship' },
  { id: 'loss', label: 'B · Cost of losses', hint: 'Risk you carry today' },
  { id: 'agent', label: 'C · AI assistant', hint: 'Chat your way to a price' },
  { id: 'scan', label: 'D · Store scan', hint: 'AI reads your catalog' },
  { id: 'checkout', label: 'E · Checkout profit', hint: 'Shoppers pay for it' },
  { id: 'bar', label: 'F · Quote bar', hint: 'Centered, one-line quote', full: true },
  { id: 'split', label: 'G · Coverage + form', hint: 'Claims illustration and quote form', full: true },
];

// Same illustrative rate band as the original calculator ($100 → $0.80, $10,000 → $105.00).
const RATE_LOW = 0.008;
const RATE_HIGH = 0.0105;

const params = new URLSearchParams(location.search);
const active = OPTIONS.some(o => o.id === params.get('hero')) ? params.get('hero') : '';
const fullHero = OPTIONS.find(o => o.id === active)?.full === true;
if (active) document.documentElement.dataset.heroOption = active;
if (fullHero) document.documentElement.dataset.heroLayout = 'full';

const money = (value, cents = false) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD',
  minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0,
}).format(value);
const count = value => new Intl.NumberFormat('en-US').format(value);

function renderSwitcher() {
  const bar = document.createElement('nav');
  bar.className = 'ho-switcher';
  bar.setAttribute('aria-label', 'Hero concepts');
  bar.innerHTML = `<span class="ho-switcher-label">Hero concepts</span><ul>${OPTIONS.map(o => {
    const url = new URL(location.href);
    o.id ? url.searchParams.set('hero', o.id) : url.searchParams.delete('hero');
    return `<li><a href="${url.pathname}${url.search}"${o.id === active ? ' aria-current="page"' : ''}><strong>${o.label}</strong><span>${o.hint}</span></a></li>`;
  }).join('')}</ul>`;
  document.body.prepend(bar);
}

const ICONS = {
  electronics: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  apparel: '<path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3Z"/>',
  jewelry: '<path d="M6 3h12l4 6-10 12L2 9l4-6Z"/><path d="M2 9h20M12 21 8 9l4-6 4 6-4 12"/>',
  beauty: '<rect x="7" y="9" width="10" height="12" rx="2"/><path d="M10 9V6h4v3M11 3h2v3h-2z"/>',
  home: '<path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3"/><path d="M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2v-5ZM5 18v2M19 18v2"/>',
  perishables: '<path d="M12 2v20M4 6l16 12M20 6 4 18"/><path d="m9 3 3 2 3-2M9 21l3-2 3 2"/>',
  other: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
  art: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.5"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// Illustrative per-package premiums: $1.60 base (Other), never above $5.
const BASE_RATE = 1.6;
const COMMODITIES = [
  { id: 'electronics', label: 'Electronics', rate: 2.4, risk: 'theft in transit and after delivery' },
  { id: 'apparel', label: 'Apparel', rate: 1.2, risk: 'porch piracy after delivery' },
  { id: 'jewelry', label: 'Jewelry & watches', rate: 4.8, risk: 'high-value theft and loss' },
  { id: 'beauty', label: 'Health & beauty', rate: 1.1, risk: 'breakage and leaks' },
  { id: 'home', label: 'Home & furniture', rate: 1.9, risk: 'damage in handling' },
  { id: 'perishables', label: 'Food & perishables', rate: 2.2, risk: 'delay and spoilage' },
  { id: 'art', label: 'Art & collectibles', rate: 3.9, risk: 'damage to one-of-a-kind items' },
  { id: 'other', label: 'Other', rate: BASE_RATE, risk: 'loss and damage' },
];
const VOLUMES = [
  { label: 'Under 250', value: 150 },
  { label: '250–1,000', value: 600 },
  { label: '1,000–5,000', value: 2500 },
  { label: '5,000+', value: 8000 },
];
const LOSS_RATES = [
  { label: 'Rarely', detail: '1 in 200', value: 1 / 200 },
  { label: 'Sometimes', detail: '1 in 70', value: 1 / 70 },
  { label: 'Often', detail: '1 in 30', value: 1 / 30 },
];
const commodityById = id => COMMODITIES.find(c => c.id === id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(resolve => setTimeout(resolve, reducedMotion ? Math.min(ms, 120) : ms));

const SHIELD = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const NOTE = '<p class="_note_awp4y_96 ho-note"><span>Estimate only. Actual pricing and availability depend on the shipment, customer, coverage option, and applicable policy terms.</span></p>';
const QUOTE_BUTTON = '<button type="button" class="m-button-eiKKZV m-ring-xMGgI2 m-primary-EU45ZN" data-variant="primary" data-size="normal" data-ho="quote"><span class="m-label-y21-1V">Get my exact quote</span></button>';
const OUTCOME = `<div class="_outcome_awp4y_156 ho-outcome">
      <div class="_outcomeResult_awp4y_163" role="group" aria-labelledby="ho-outcome-label">
        <span id="ho-outcome-label" class="_termLabel_awp4y_59" data-ho="outcome-label">Estimated monthly premium</span>
        <span class="_outcomeFigure_awp4y_170" data-ho="figure"></span>
      </div>
      ${QUOTE_BUTTON}
    </div>`;

const shell = inner => `<div class="m-raised-CPo5US" data-elevation="3"><span class="m-shadow-gXyNYH" aria-hidden="true"></span><div class="m-surface-Dkota3"><div class="_body_awp4y_14 _raised_awp4y_23 ho-body">${inner}</div></div></div>`;

function card(title, intro, body) {
  return shell(`
    <h2 class="_title_awp4y_30" id="ho-title">${title}</h2>
    <p class="ho-intro">${intro}</p>
    ${body}
    ${OUTCOME}
    <p class="ho-detail" data-ho="detail" aria-live="polite"></p>
    ${NOTE}`);
}

function priceFor(ids) {
  const rates = (ids.length ? ids.map(commodityById) : [commodityById('other')]).map(c => c.rate);
  return {
    low: Math.min(...rates),
    high: Math.max(...rates),
    average: rates.reduce((sum, rate) => sum + rate, 0) / rates.length,
  };
}
const priceText = ({ low, high }) => low === high ? money(low, true) : `${money(low, true)}–${money(high, true)}`;

// Option C: a scripted assistant. Answers come from page facts; no external AI is called.
const KEYWORDS = {
  electronics: /electronic|phone|laptop|camera|gadget|headphone|\btech\b|computer|console/,
  apparel: /apparel|cloth|shirt|dress|sneaker|shoe|fashion|wear\b|jacket|hoodie/,
  jewelry: /jewel|watch|\brings?\b|necklace|bracelet|diamond/,
  beauty: /beauty|cosmetic|skin ?care|makeup|supplement|vitamin|fragrance|perfume/,
  home: /\bhome\b|furniture|decor|kitchen|lamp|\brugs?\b|candle|bedding/,
  perishables: /food|perishable|coffee|chocolate|ice cream|wine|flower|meal|bakery|frozen|snack|\btea\b/,
  art: /\bart\b|artwork|collectible|painting|\bprints?\b|trading card|vinyl|antique/,
};
const CATEGORY_CHIPS = ['Electronics', 'Apparel', 'Jewelry', 'Food & perishables'];
const START_CHIPS = ['I sell jewelry, about 500 orders a month', 'Electronics on Shopify, 2,000 packages', 'What’s covered?', 'How fast are claims paid?'];

function parseVolume(text) {
  const withoutMoney = text.replace(/\$\s?[\d,.]+\s*k?/gi, ' ');
  const numbers = [...withoutMoney.matchAll(/(?<![\w.])(\d[\d,]*(?:\.\d+)?)(\s*k\b)?(?!\s*x\b|\w)/gi)]
    .map(match => parseFloat(match[1].replace(/,/g, '')) * (match[2] ? 1000 : 1))
    .filter(value => value >= 10 && value <= 1e6);
  return numbers.length ? Math.round(Math.max(...numbers)) : null;
}

function estimateReply(s) {
  const price = priceFor(s.ids);
  const label = s.ids.length ? s.ids.map(id => commodityById(id).label).join(' + ') : 'Typical products';
  let html = `<p>Here’s a quick estimate:</p><div class="ho-estimate"><span>${label}${s.volume ? ` · ${count(s.volume)} packages a month` : ''}</span><strong>${priceText(price)} <small>per package</small></strong>${s.volume ? `<span>About <b>${money(price.average * s.volume)} a month</b></span>` : ''}</div>`;
  if (!s.ids.length) return { html: `${html}<p>What do you ship? Prices vary by product.</p>`, chips: CATEGORY_CHIPS };
  if (!s.volume) return { html: `${html}<p>How many packages do you ship a month?</p>`, chips: ['About 250 a month', 'About 1,000 a month', 'About 5,000 a month'] };
  const next = COMMODITIES.find(c => c.id !== 'other' && !s.ids.includes(c.id));
  const top = s.ids.map(commodityById).sort((a, b) => b.rate - a.rate)[0];
  html += `<p>For ${top.label.toLowerCase()}, the most common claim is ${top.risk}. Want to see how it changes?</p>`;
  return { html, chips: ['What if I ship 2x more?', ...(next ? [`Add ${next.label.toLowerCase()}`] : []), 'What’s covered?', 'QUOTE'] };
}

function agentReply(text, s) {
  const t = text.toLowerCase();
  let changed = false;
  for (const [id, pattern] of Object.entries(KEYWORDS)) {
    if (pattern.test(t) && !s.ids.includes(id)) { s.ids.push(id); changed = true; }
  }
  const volume = parseVolume(t);
  if (volume) { s.volume = volume; changed = true; }
  if (/double|2x|twice/.test(t) && s.volume) { s.volume *= 2; changed = true; }
  if (/\bhalf\b/.test(t) && s.volume) { s.volume = Math.max(1, Math.round(s.volume / 2)); changed = true; }
  if (changed) return estimateReply(s);

  if (/checkout|shoppers? pay|customers? pay|charge (my )?customers/.test(t)) return { html: '<p>Yes. You can offer InsureShield protection at checkout, so shoppers who opt in help cover the cost of their own coverage.</p>', chips: ['Do you work with Shopify?', 'Get a price for my products', 'QUOTE'] };
  if (/cover|protect|includ|porch|theft|stolen|damage/.test(t)) return { html: '<p>InsureShield covers <b>loss, damage, and theft</b>, including porch piracy after the delivery scan.</p><p>Eligible shipments are covered up to the full invoice value plus shipping costs, and expedited reshipping is reimbursed up to 20% of the insured value.</p>', chips: ['How fast are claims paid?', 'Which carriers are covered?', 'Get a price for my products'] };
  if (/claim|paid|payout|refund|fast|how long/.test(t)) return { html: '<p>You file online for any carrier and can check the status anytime. <b>97% of claims are processed within 5 days.</b></p>', chips: ['What’s covered?', 'Do you work with Shopify?', 'Get a price for my products'] };
  if (/carrier|fedex|usps|dhl|\bups\b|freight|ltl|ocean/.test(t)) return { html: '<p>One policy covers eligible shipments across <b>UPS, FedEx, USPS, and DHL</b>, plus LTL and ocean freight.</p>', chips: ['How fast are claims paid?', 'Get a price for my products'] };
  if (/shopify|woo|shipstation|shippo|aftership|integrat|\bapi\b|platform/.test(t)) return { html: '<p>InsureShield connects with <b>Shopify, ShipStation, Shippo, AfterShip, and WooCommerce</b>. You can also build it in with our API and webhooks.</p>', chips: ['Can shoppers pay for it at checkout?', 'Get a price for my products'] };
  if (/international|global|abroad|worldwide|overseas/.test(t)) return { html: '<p>Options are available for international freight. Availability varies by country, so we confirm it in your quote.</p>', chips: ['Which carriers are covered?', 'QUOTE'] };
  if (/price|cost|quote|premium|how much|estimate/.test(t)) return { html: '<p>Happy to help. What do you ship, and roughly how many packages a month?</p>', chips: CATEGORY_CHIPS };
  if (/^(hi|hello|hey)\b/.test(t)) return { html: '<p>Hi! What do you ship? I’ll estimate your premium in seconds.</p>', chips: CATEGORY_CHIPS };
  return { html: '<p>I can help with pricing, coverage, and claims. Try telling me what you ship and how many packages a month.</p>', chips: START_CHIPS };
}

// Option D: sample stores and a deterministic fake scan for any other address.
const SAMPLES = [
  { label: 'Sneaker shop', domain: 'kicksandco.com', volume: 2500, mix: [['apparel', 70], ['other', 20], ['beauty', 10]] },
  { label: 'Jewelry boutique', domain: 'lunagold.co', volume: 400, mix: [['jewelry', 80], ['art', 12], ['other', 8]] },
  { label: 'Coffee roaster', domain: 'northbean.com', volume: 1500, mix: [['perishables', 75], ['home', 15], ['other', 10]] },
  { label: 'Electronics store', domain: 'voltcircuit.com', volume: 3200, mix: [['electronics', 85], ['other', 15]] },
];
const SCAN_STEPS = ['Reading your product catalog', 'Matching products to claim patterns', 'Checking delivery risk in your top regions', 'Building your protection plan'];

function storeProfile(domain) {
  const sample = SAMPLES.find(item => item.domain === domain);
  if (sample) return sample;
  const hash = [...domain].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const pool = COMMODITIES.filter(c => c.id !== 'other');
  const first = pool[hash % pool.length];
  const candidate = pool[(hash >>> 3) % pool.length];
  const second = candidate.id === first.id ? pool[(hash % pool.length + 1) % pool.length] : candidate;
  const main = 55 + (hash % 30);
  const secondary = Math.round((100 - main) * 0.6);
  return { domain, volume: [300, 800, 1500, 2500, 5000][hash % 5], mix: [[first.id, main], [second.id, secondary], ['other', 100 - main - secondary]] };
}

const normalizeDomain = value => value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '');

// Options F to H replace the whole hero.
const EXPERT_URL = 'https://www.insureshield.com/us/en/shipping-insurance/get-a-quote.html';
const EXPERT_LINK = `<a class="m-button-eiKKZV m-ring-xMGgI2 m-secondary-5BZ2i9 ho-btn-link" data-variant="secondary" data-size="normal" href="${EXPERT_URL}"><span class="m-label-y21-1V">Talk to an expert</span></a>`;
const CARRIER_OPTIONS = ['Multiple carriers', 'UPS', 'FedEx', 'USPS', 'DHL'];
const LOGOS = [['Shopify', 'shopify-m40Qf4lq'], ['ShipStation', 'shipstation-b6mFKFub'], ['Shippo', 'shippo-D6PlM04S'], ['AfterShip', 'aftership-duFfXxE8']];
const STATS = [['62M', 'packages protected in 2025*'], ['97%', 'of claims processed within 5 days*'], ['$85B', 'global insured value in 2025*'], ['4', 'major parcel carriers, plus freight']];
const logoRow = `<div class="ho-logos"><span>Works with the tools you use</span><ul>${LOGOS.map(([name, file]) => `<li><img src="/assets/insureshield/${file}.svg" alt="${name}" /></li>`).join('')}<li class="ho-logo-text">WooCommerce</li></ul></div>`;
const options = (list, selected = 0) => list.map((label, index) => `<option value="${index}"${index === selected ? ' selected' : ''}>${label}</option>`).join('');
const dropdown = (name, label, items, selected) => `<div class="ho-qfield ho-qfield-select" data-ho="${name}-select">
  <span id="ho-${name}-label">${label}</span>
  <input type="hidden" name="${name}" value="${selected}" data-ho="${name}-value" />
  <button type="button" class="ho-select-trigger" aria-labelledby="ho-${name}-label ho-${name}-current" aria-haspopup="listbox" aria-expanded="false" aria-controls="ho-${name}-options">
    <span id="ho-${name}-current">${items[selected]}</span>
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>
  </button>
  <div class="ho-select-menu" id="ho-${name}-options" role="listbox" aria-labelledby="ho-${name}-label" hidden>
    ${items.map((item, index) => `<div class="ho-select-option" role="option" tabindex="-1" data-value="${index}" data-label="${item}" aria-selected="${index === selected}">${item}<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg></div>`).join('')}
  </div>
</div>`;
const CHECK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

const MODES = [
  { id: 'parcel', label: 'Parcel', unit: 'package', valueLabel: 'Average package value', countLabel: 'Packages per month', value: [25, 5000, 25, 150], count: [50, 20000, 50, 1000], factor: 1 },
  { id: 'freight', label: 'LTL freight', unit: 'shipment', valueLabel: 'Average load value', countLabel: 'Shipments per month', value: [1000, 100000, 1000, 15000], count: [1, 500, 1, 40], factor: 1 },
  { id: 'intl', label: 'International', unit: 'shipment', valueLabel: 'Average shipment value', countLabel: 'Shipments per month', value: [100, 50000, 100, 2500], count: [1, 2000, 1, 120], factor: 1.25 },
];
const REGIONS = ['Canada & Mexico', 'Europe', 'Asia Pacific', 'Latin America', 'Worldwide'];

const chips = (name, items, selected, render = item => item.label) => `<div class="ho-chips" role="radiogroup" aria-labelledby="ho-${name}-label">${items.map((item, index) =>
  `<button type="button" role="radio" class="ho-chip" data-group="${name}" data-index="${index}" aria-checked="${index === selected}">${render(item)}</button>`).join('')}</div>`;

const range = (id, label, min, max, step, value) => `<div class="ho-field"><div class="ho-field-head"><label for="ho-${id}">${label}</label><output data-ho="${id}-out"></output></div>
  <input id="ho-${id}" class="ho-range" type="range" min="${min}" max="${max}" step="${step}" value="${value}" /></div>`;

const VARIANTS = {
  commodity: {
    state: { commodity: new Set(), volume: 1 },
    markup: s => card('What do you ship?', 'Select everything you sell. One policy can cover all of it.',
      `<div class="ho-tiles" role="group" aria-labelledby="ho-title">${COMMODITIES.map((c, index) =>
        `<button type="button" role="checkbox" class="ho-tile" data-multi="commodity" data-index="${index}" aria-checked="${s.commodity.has(index)}">${icon(c.id)}<span>${c.label}</span></button>`).join('')}</div>
      <div class="ho-field"><span class="ho-field-label" id="ho-volume-label">Packages per month</span>${chips('volume', VOLUMES, s.volume)}</div>`),
    update(s, el) {
      const picked = [...s.commodity].sort((a, b) => a - b).map(index => COMMODITIES[index]);
      const rates = picked.length ? picked.map(c => c.rate) : [BASE_RATE];
      const low = Math.min(...rates);
      const high = Math.max(...rates);
      const average = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
      const packages = VOLUMES[s.volume].value;
      el.root.querySelector('[data-ho="outcome-label"]').textContent = picked.length ? 'Estimated premium' : 'Starting at';
      el.figure.innerHTML = `${low === high ? money(low, true) : `${money(low, true)} to ${money(high, true)}`} <small class="ho-per">per package</small>`;
      const monthly = `About <strong>${money(average * packages)} a month</strong> for ${count(packages)} packages.`;
      if (!picked.length) el.detail.innerHTML = `${monthly} Select what you ship to refine your price.`;
      else if (picked.length === 1) el.detail.innerHTML = `${monthly} Most common ${picked[0].label === 'Other' ? 'claims' : `claim for ${picked[0].label.toLowerCase()}`}: ${picked[0].risk}.`;
      else el.detail.innerHTML = `${monthly} Covers ${picked.length} product types in one policy.`;
    },
  },
  loss: {
    state: { packages: 1000, value: 150, rate: 1 },
    markup: s => card('What are lost packages costing you?', 'When an order is lost, damaged, or stolen, you pay to refund or reship it. See what you pay with and without shipping insurance.',
      `${range('packages', 'Packages you ship per month', 50, 10000, 50, s.packages)}
      ${range('value', 'Average order value', 25, 2000, 25, s.value)}
      <div class="ho-field"><span class="ho-field-label" id="ho-rate-label">How many orders go wrong?</span>${chips('rate', LOSS_RATES, s.rate, r => `${r.label}<small>${r.detail}</small>`)}</div>
      <div class="ho-versus">
        <div class="ho-versus-row ho-without"><div><strong>Without insurance</strong><span>You pay for every lost order yourself</span></div><b data-ho="loss-figure"></b></div>
        <div class="ho-versus-row ho-with"><div><strong>With InsureShield</strong><span>A monthly premium. Covered losses are paid back.</span></div><b data-ho="premium-figure"></b></div>
      </div>
      <div class="ho-save-banner" data-ho="save-banner" aria-live="polite">
        <span data-ho="save-label">You could save up to</span>
        <strong data-ho="save-month"></strong>
        <span data-ho="save-year"></span>
      </div>`),
    update(s, el) {
      const loss = s.packages * s.value * LOSS_RATES[s.rate].value;
      const high = s.packages * s.value * RATE_HIGH;
      const low = s.packages * s.value * RATE_LOW;
      const save = loss - low;
      const q = name => el.root.querySelector(`[data-ho="${name}"]`);
      el.out.packages.textContent = count(s.packages);
      el.out.value.textContent = money(s.value);
      el.figure.textContent = `${money(low)} to ${money(high)}`;
      q('loss-figure').textContent = `−${money(loss)}/mo`;
      q('premium-figure').textContent = `+${money(low)}–${money(high)}/mo`;
      q('save-banner').toggleAttribute('data-even', save <= 0);
      if (save > 0) {
        q('save-label').textContent = 'You could save up to';
        q('save-month').textContent = `${money(save)} a month`;
        q('save-year').innerHTML = `That’s <b>${money(save * 12)} a year</b> back in your business.`;
      } else {
        q('save-label').textContent = 'Protection costs about the same as your losses today';
        q('save-month').textContent = 'One bad shipment won’t hurt';
        q('save-year').textContent = 'Insurance turns surprise losses into a predictable monthly cost.';
      }
      el.detail.textContent = '';
    },
  },
  agent: {
    state: { ids: [], volume: null, busy: false },
    markup: () => shell(`
      <div class="ho-agent-head">
        <span class="ho-agent-avatar">${SHIELD}</span>
        <div><h2 class="_title_awp4y_30 ho-agent-title" id="ho-title">Ask the InsureShield assistant</h2><span class="ho-agent-status"><i></i>Answers in seconds</span></div>
        <span class="ho-badge">AI demo</span>
      </div>
      <div class="ho-chat" data-ho="chat" role="log" aria-live="polite" aria-label="Conversation"></div>
      <div class="ho-suggest" data-ho="suggest" aria-label="Suggested questions"></div>
      <form class="ho-ask" data-ho="ask">
        <label class="ho-sr" for="ho-ask-input">Ask about pricing, coverage, or claims</label>
        <input id="ho-ask-input" maxlength="200" autocomplete="off" placeholder="Try: I sell sneakers, 800 orders a month" />
        <button type="submit" aria-label="Send">${ARROW}</button>
      </form>
      <p class="_note_awp4y_96 ho-note"><span>Demo assistant with illustrative estimates. Actual pricing depends on the shipment and applicable policy terms.</span></p>`),
    init(host, s) {
      const chat = host.querySelector('[data-ho="chat"]');
      const suggest = host.querySelector('[data-ho="suggest"]');
      const form = host.querySelector('[data-ho="ask"]');
      const input = form.querySelector('input');
      const bubble = (role, html) => {
        const message = document.createElement('div');
        message.className = `ho-msg ho-msg-${role}`;
        if (role === 'user') message.textContent = html;
        else message.innerHTML = html;
        chat.append(message);
        chat.scrollTop = chat.scrollHeight;
        return message;
      };
      const showChips = list => {
        suggest.innerHTML = list.map(label => label === 'QUOTE'
          ? '<button type="button" class="ho-chip ho-chip-primary" data-ho="quote">Get my exact quote</button>'
          : '<button type="button" class="ho-chip" data-say></button>').join('');
        suggest.querySelectorAll('[data-say]').forEach((button, index) => {
          const label = list.filter(item => item !== 'QUOTE')[index];
          button.textContent = label;
          button.dataset.say = label;
        });
      };
      const ask = async text => {
        if (s.busy || !text.trim()) return;
        s.busy = true;
        form.toggleAttribute('data-busy', true);
        bubble('user', text.trim());
        suggest.innerHTML = '';
        const typing = bubble('bot', '<span class="ho-typing" aria-label="Assistant is typing"><i></i><i></i><i></i></span>');
        await wait(700 + Math.random() * 400);
        const reply = agentReply(text, s);
        typing.innerHTML = reply.html;
        chat.scrollTop = chat.scrollHeight;
        showChips(reply.chips);
        s.busy = false;
        form.removeAttribute('data-busy');
      };
      bubble('bot', '<p>Hi, I’m the InsureShield assistant. Tell me what you ship and I’ll estimate your premium in seconds.</p>');
      showChips(START_CHIPS);
      suggest.addEventListener('click', event => {
        const chip = event.target.closest('[data-say]');
        if (chip) ask(chip.dataset.say);
      });
      form.addEventListener('submit', event => {
        event.preventDefault();
        ask(input.value);
        input.value = '';
      });
    },
  },
  scan: {
    state: { domain: '', profile: null },
    markup: () => shell('<div class="ho-stage" data-ho="stage"></div>'),
    init(host, s) {
      const stage = host.querySelector('[data-ho="stage"]');
      const idle = () => {
        stage.innerHTML = `
          <span class="ho-badge">AI store scan</span>
          <h2 class="_title_awp4y_30" id="ho-title">See your shipping risk in seconds</h2>
          <p class="ho-intro">Enter your store address. Our AI reads your catalog and builds a protection estimate for what you actually sell.</p>
          <form class="ho-scan-form" data-ho="scan-form" novalidate>
            <label class="ho-field-label" for="ho-domain">Store address</label>
            <div class="ho-scan-input"><span aria-hidden="true">https://</span><input id="ho-domain" maxlength="120" inputmode="url" autocomplete="url" placeholder="yourstore.com" aria-describedby="ho-scan-error" />
              <button type="submit" class="m-button-eiKKZV m-ring-xMGgI2 m-primary-EU45ZN" data-variant="primary" data-size="normal"><span class="m-label-y21-1V">Scan my store</span></button></div>
            <p class="ho-error" id="ho-scan-error" data-ho="scan-error" hidden>Enter a store address like yourstore.com</p>
          </form>
          <div class="ho-field"><span class="ho-field-label">Or try a sample store</span><div class="ho-chips">${SAMPLES.map((sample, index) => `<button type="button" class="ho-chip" data-sample="${index}">${sample.label}</button>`).join('')}</div></div>
          <ul class="ho-scan-gets"><li>${SHIELD}Shipping risk score for your product mix</li><li>${SHIELD}Price per package for each category</li><li>${SHIELD}Monthly premium for your volume</li></ul>
          <p class="_note_awp4y_96 ho-note"><span>Simulated demo. No store data is collected.</span></p>`;
      };
      const scan = async domain => {
        s.domain = domain;
        s.profile = storeProfile(domain);
        stage.innerHTML = `<span class="ho-badge">AI store scan</span><h2 class="_title_awp4y_30" id="ho-title">Scanning <span data-ho="domain"></span></h2>
          <ol class="ho-steps" aria-live="polite">${SCAN_STEPS.map(step => `<li data-state="pending"><i aria-hidden="true"></i>${step}</li>`).join('')}</ol>`;
        stage.querySelector('[data-ho="domain"]').textContent = domain;
        const steps = [...stage.querySelectorAll('.ho-steps li')];
        for (const step of steps) {
          step.dataset.state = 'active';
          await wait(650);
          step.dataset.state = 'done';
        }
        await wait(250);
        report();
      };
      const report = () => {
        const { mix, volume } = s.profile;
        const rows = mix.map(([id, share]) => ({ c: commodityById(id), share }));
        const rate = rows.reduce((sum, row) => sum + row.c.rate * row.share, 0) / 100;
        const score = Math.min(100, Math.round((rate / 5) * 100));
        const level = score < 35 ? 'Low' : score < 60 ? 'Moderate' : 'High';
        const top = [...rows].sort((a, b) => b.c.rate - a.c.rate)[0].c;
        stage.innerHTML = `
          <div class="ho-report-head"><div><span class="ho-badge">Protection report</span><h2 class="_title_awp4y_30" id="ho-title" data-ho="domain"></h2></div>
            <button type="button" class="ho-link" data-ho="rescan">Scan another store</button></div>
          <div class="ho-risk" data-level="${level}">
            <div class="ho-risk-top"><span>Shipping risk</span><b>${level} · ${score}/100</b></div>
            <div class="ho-risk-track" aria-hidden="true"><i></i></div>
            <span class="ho-risk-note">Biggest risk: ${top.risk} on ${top.label.toLowerCase()}.</span>
          </div>
          <div class="ho-field"><span class="ho-field-label">What we found in your catalog</span>
            <ul class="ho-mix">${rows.map(({ c, share }, index) => `<li>
              <button type="button" class="ho-mix-row" aria-expanded="false" aria-controls="ho-mix-${index}">${icon(c.id)}<span class="ho-mix-name">${c.label}</span><span class="ho-mix-share"><i style="inline-size:${share}%"></i></span><span class="ho-mix-pct">${share}%</span><span class="ho-mix-rate">${money(c.rate, true)}</span></button>
              <p class="ho-mix-more" id="ho-mix-${index}" hidden>${share}% of your catalog. Most common claim: ${c.risk}. Covered at ${money(c.rate, true)} per package.</p></li>`).join('')}</ul></div>
          ${OUTCOME}
          <p class="ho-detail">About <strong>${money(rate * volume)} a month</strong> at roughly ${count(volume)} packages, based on your store’s size.</p>
          <p class="_note_awp4y_96 ho-note"><span>Simulated demo. Estimates are illustrative and depend on policy terms.</span></p>`;
        stage.querySelector('[data-ho="domain"]').textContent = s.domain;
        stage.querySelector('[data-ho="outcome-label"]').textContent = 'Estimated premium';
        stage.querySelector('[data-ho="figure"]').innerHTML = `${money(rate, true)} <small class="ho-per">per package</small>`;
        requestAnimationFrame(() => stage.querySelector('.ho-risk-track i').style.inlineSize = `${score}%`);
      };
      stage.addEventListener('submit', event => {
        event.preventDefault();
        const input = stage.querySelector('#ho-domain');
        const domain = normalizeDomain(input.value);
        const valid = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain);
        stage.querySelector('[data-ho="scan-error"]').hidden = valid;
        input.setAttribute('aria-invalid', String(!valid));
        if (valid) scan(domain);
      });
      stage.addEventListener('click', event => {
        const sample = event.target.closest('[data-sample]');
        if (sample) scan(SAMPLES[Number(sample.dataset.sample)].domain);
        if (event.target.closest('[data-ho="rescan"]')) { idle(); stage.querySelector('#ho-domain').focus(); }
        const row = event.target.closest('.ho-mix-row');
        if (row) {
          const open = row.getAttribute('aria-expanded') !== 'true';
          row.setAttribute('aria-expanded', String(open));
          stage.querySelector(`#${row.getAttribute('aria-controls')}`).hidden = !open;
        }
      });
      idle();
    },
  },
  checkout: {
    state: { fee: 2.49, orders: 2000, optin: 45, protect: true },
    markup: s => shell(`
      <h2 class="_title_awp4y_30" id="ho-title">Let shoppers pay for protection</h2>
      <p class="ho-intro">Offer InsureShield at checkout. Shoppers who opt in cover the cost, and you keep the difference.</p>
      <div class="ho-checkout">
        <span class="ho-co-tag">What your shopper sees</span>
        <div class="ho-co-row"><span>Subtotal</span><span>$120.00</span></div>
        <div class="ho-co-row"><span>Shipping</span><span>$7.95</span></div>
        <label class="ho-co-protect"><input type="checkbox" data-ho="protect" ${s.protect ? 'checked' : ''} /><span class="ho-co-icon">${SHIELD}</span><span class="ho-co-copy"><strong>Shipping protection</strong><small>Covers loss, damage, and theft</small></span><b data-ho="fee-line"></b></label>
        <div class="ho-co-row ho-co-total"><span>Total</span><span data-ho="total"></span></div>
      </div>
      ${range('fee', 'Protection fee you charge', 0.99, 4.99, 0.1, s.fee)}
      ${range('orders', 'Orders per month', 100, 20000, 100, s.orders)}
      ${range('optin', 'Shoppers who add protection', 10, 90, 5, s.optin)}
      <div class="ho-ledger">
        <div><span>Shoppers pay you</span><b data-ho="earn"></b></div>
        <div><span>Your InsureShield premium</span><b data-ho="cost"></b></div>
      </div>
      <div class="ho-save-banner" data-ho="save-banner" aria-live="polite">
        <span data-ho="save-label"></span>
        <strong data-ho="save-month"></strong>
        <span data-ho="save-year"></span>
      </div>
      <div class="ho-outcome ho-outcome-end">${QUOTE_BUTTON}</div>
      <p class="_note_awp4y_96 ho-note"><span>Illustrative estimate using a $1.60 premium per protected order. Checkout availability depends on your platform and location.</span></p>`),
    init(host, s) {
      host.querySelector('[data-ho="protect"]').addEventListener('change', event => {
        s.protect = event.target.checked;
        VARIANTS.checkout.update(s, { root: host });
      });
    },
    update(s, el) {
      const q = name => el.root.querySelector(`[data-ho="${name}"]`);
      const fee = Math.round(s.fee * 100) / 100;
      const protectedOrders = Math.round(s.orders * s.optin / 100);
      const earn = protectedOrders * fee;
      const cost = protectedOrders * BASE_RATE;
      const keep = earn - cost;
      el.root.querySelector('[data-ho="fee-out"]').textContent = money(fee, true);
      el.root.querySelector('[data-ho="orders-out"]').textContent = count(s.orders);
      el.root.querySelector('[data-ho="optin-out"]').textContent = `${s.optin}%`;
      q('fee-line').textContent = money(fee, true);
      q('total').textContent = money(127.95 + (s.protect ? fee : 0), true);
      q('earn').textContent = `+${money(earn)}/mo`;
      q('cost').textContent = `−${money(cost)}/mo`;
      q('save-banner').toggleAttribute('data-even', keep <= 0);
      if (keep > 0) {
        q('save-label').textContent = `${count(protectedOrders)} protected orders a month. You keep about`;
        q('save-month').textContent = `${money(keep)} a month`;
        q('save-year').innerHTML = `That’s <b>${money(keep * 12)} a year</b>, and those orders are protected at no cost to you.`;
      } else {
        q('save-label').textContent = 'Your fee doesn’t cover the premium yet';
        q('save-month').textContent = `Charge more than ${money(BASE_RATE, true)}`;
        q('save-year').textContent = 'Raise the fee to turn protection into profit.';
      }
    },
  },
  bar: {
    state: { what: 7, volume: 1, carrier: 0, shown: false },
    markup: s => `<div class="ho-wrap ho-bar-wrap">
      <p class="ho-eyebrow">InsureShield® Shipping Insurance</p>
      <h1 class="ho-h1" id="ho-title">Protect every shipment.<br />See your price in seconds.</h1>
      <p class="ho-lead">Coverage for lost, damaged, and stolen packages across UPS, FedEx, USPS, and DHL.</p>
      <form class="ho-qbar" data-ho="qbar">
        ${dropdown('what', 'What do you ship?', COMMODITIES.map(c => c.label), s.what)}
        ${dropdown('volume', 'Packages per month', VOLUMES.map(v => v.label), s.volume)}
        ${dropdown('carrier', 'Carrier', CARRIER_OPTIONS, s.carrier)}
        <button type="submit" class="m-button-eiKKZV m-ring-xMGgI2 m-primary-EU45ZN ho-qbar-go" data-variant="primary" data-size="normal"><span class="m-label-y21-1V">See my price</span></button>
      </form>
      <div class="ho-qresult" data-ho="qresult" hidden aria-live="polite">
        <div class="ho-qresult-price"><span>Estimated premium</span><strong data-ho="qprice"></strong><span data-ho="qmonthly"></span></div>
        <div class="ho-qresult-actions">${QUOTE_BUTTON}${EXPERT_LINK}</div>
      </div>
      <p class="ho-fine">No sign-up needed. Estimate only; actual pricing depends on policy terms.</p>
      <ul class="ho-stats">${STATS.map(([figure, label]) => `<li><strong>${figure}</strong><span>${label}</span></li>`).join('')}</ul>
      ${logoRow}
    </div>`,
    init(host, s) {
      const form = host.querySelector('[data-ho="qbar"]');
      for (const name of ['what', 'volume', 'carrier']) {
        const field = host.querySelector(`[data-ho="${name}-select"]`);
        const trigger = field.querySelector('.ho-select-trigger');
        const menu = field.querySelector('[role="listbox"]');
        const value = field.querySelector(`[data-ho="${name}-value"]`);
        const label = field.querySelector(`#ho-${name}-current`);
        const choices = [...menu.querySelectorAll('[role="option"]')];
        const closeMenu = (restoreFocus = false) => {
          menu.hidden = true;
          trigger.setAttribute('aria-expanded', 'false');
          if (restoreFocus) trigger.focus();
        };
        const openMenu = () => {
          menu.hidden = false;
          trigger.setAttribute('aria-expanded', 'true');
          (choices.find(choice => choice.getAttribute('aria-selected') === 'true') ?? choices[0]).focus();
        };
        const choose = choice => {
          s[name] = Number(choice.dataset.value);
          value.value = s[name];
          label.textContent = choice.dataset.label;
          choices.forEach(item => item.setAttribute('aria-selected', String(item === choice)));
          closeMenu(true);
          if (s.shown) VARIANTS.bar.update(s, { root: host });
        };
        trigger.addEventListener('click', () => menu.hidden ? openMenu() : closeMenu());
        trigger.addEventListener('keydown', event => {
          if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) return;
          event.preventDefault();
          if (menu.hidden) openMenu();
        });
        menu.addEventListener('click', event => {
          const choice = event.target.closest('[role="option"]');
          if (choice) choose(choice);
        });
        menu.addEventListener('keydown', event => {
          const choice = event.target.closest('[role="option"]');
          if (!choice) return;
          const index = choices.indexOf(choice);
          let next = null;
          if (event.key === 'ArrowDown') next = choices[(index + 1) % choices.length];
          if (event.key === 'ArrowUp') next = choices[(index - 1 + choices.length) % choices.length];
          if (event.key === 'Home') next = choices[0];
          if (event.key === 'End') next = choices[choices.length - 1];
          if (next) { event.preventDefault(); next.focus(); }
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(choice); }
          if (event.key === 'Escape') { event.preventDefault(); closeMenu(true); }
        });
        field.addEventListener('focusout', event => {
          if (!field.contains(event.relatedTarget)) closeMenu();
        });
      }
      const read = () => { s.what = Number(form.what.value); s.volume = Number(form.volume.value); s.carrier = Number(form.carrier.value); };
      form.addEventListener('submit', event => {
        event.preventDefault();
        read();
        s.shown = true;
        VARIANTS.bar.update(s, { root: host });
      });
      form.addEventListener('change', () => { read(); if (s.shown) VARIANTS.bar.update(s, { root: host }); });
    },
    update(s, el) {
      const result = el.root.querySelector('[data-ho="qresult"]');
      result.hidden = !s.shown;
      if (!s.shown) return;
      const c = COMMODITIES[s.what];
      const packages = VOLUMES[s.volume].value;
      el.root.querySelector('[data-ho="qprice"]').innerHTML = `${money(c.rate, true)} <small>per package</small>`;
      el.root.querySelector('[data-ho="qmonthly"]').textContent = `About ${money(c.rate * packages)} a month for ${count(packages)} ${c.label.toLowerCase()} packages with ${CARRIER_OPTIONS[s.carrier].replace('Multiple carriers', 'multiple carriers')}.`;
    },
  },
  split: {
    state: { mode: 0, what: 7, region: 0, step: 1, values: MODES.map(m => ({ value: m.value[3], count: m.count[3] })) },
    markup: () => `<div class="ho-wrap ho-split">
      <div class="ho-coverage-visual">
        <div class="ho-coverage-render" data-ho="claims-visual" aria-hidden="true"></div>
        <div class="ho-coverage-copy">
          <p class="ho-coverage-eyebrow">Protection from pickup to delivery</p>
          <h2>When a shipment goes wrong, you’re covered.</h2>
          <ul class="ho-coverage-list">
            <li><span class="ho-coverage-icon">${icon('other')}</span><span><strong>Lost packages</strong><small>Recover eligible shipment value.</small></span></li>
            <li><span class="ho-coverage-icon">${icon('home')}</span><span><strong>Damage in transit</strong><small>Get help with repair or replacement costs.</small></span></li>
            <li><span class="ho-coverage-icon">${SHIELD}</span><span><strong>Theft after delivery</strong><small>Protection can include porch piracy.</small></span></li>
          </ul>
          <p class="ho-coverage-stat"><strong>97%</strong> of claims processed within 5 days*</p>
        </div>
      </div>
      <div class="ho-formcard">
        <p class="ho-eyebrow">InsureShield® Shipping Insurance</p>
        <h1 class="ho-h1-sm" id="ho-title">Get a shipping insurance estimate</h1>
        <ol class="ho-stepper" aria-label="Progress"><li data-ho="step-1">Your shipments</li><li data-ho="step-2">Your estimate</li></ol>
        <div data-ho="panel"></div>
      </div>
    </div>`,
    init(host, s) {
      const illustration = host.querySelector('[data-ho="claims-visual"]');
      const fallback = () => {
        illustration.innerHTML = `<div class="ho-claims-fallback"><span>${SHIELD}</span><strong>Claims handled online</strong></div>`;
      };
      import('/assets/insureshield/claimsLaptopRenderer-1I7oGskV.js')
        .then(({ mountClaimsLaptop }) => mountClaimsLaptop(illustration, fallback))
        .catch(fallback);
      const panel = host.querySelector('[data-ho="panel"]');
      const render = () => {
        const mode = MODES[s.mode];
        const v = s.values[s.mode];
        host.querySelector('[data-ho="step-1"]').dataset.state = s.step === 1 ? 'current' : 'done';
        host.querySelector('[data-ho="step-2"]').dataset.state = s.step === 2 ? 'current' : 'todo';
        if (s.step === 1) {
          panel.innerHTML = `
            <div class="ho-tabs" role="tablist" aria-label="What are you shipping?">${MODES.map((m, index) => `<button type="button" role="tab" id="ho-tab-${m.id}" aria-selected="${index === s.mode}" aria-controls="ho-tabpanel" tabindex="${index === s.mode ? 0 : -1}" data-mode="${index}">${m.label}</button>`).join('')}</div>
            <form class="ho-stack" id="ho-tabpanel" role="tabpanel" aria-labelledby="ho-tab-${mode.id}" data-ho="step-form">
              ${mode.id === 'parcel' ? `<label class="ho-qfield ho-qfield-box"><span>What do you ship?</span><select name="what">${options(COMMODITIES.map(c => c.label), s.what)}</select></label>` : ''}
              ${mode.id === 'intl' ? `<label class="ho-qfield ho-qfield-box"><span>Main destination</span><select name="region">${options(REGIONS, s.region)}</select></label>` : ''}
              ${range('value', mode.valueLabel, mode.value[0], mode.value[1], mode.value[2], v.value)}
              ${range('count', mode.countLabel, mode.count[0], mode.count[1], mode.count[2], v.count)}
              <button type="submit" class="m-button-eiKKZV m-ring-xMGgI2 m-primary-EU45ZN ho-full" data-variant="primary" data-size="normal"><span class="m-label-y21-1V">See my estimate</span></button>
            </form>`;
          syncOutputs();
        } else {
          // Riskier goods (higher option A rate) shift the value-based price by up to about ±20%.
          const goods = mode.id === 'parcel' ? 0.85 + ((COMMODITIES[s.what].rate - 1.1) / 3.7) * 0.4 : 1;
          const low = v.value * RATE_LOW * mode.factor * goods;
          const high = v.value * RATE_HIGH * mode.factor * goods;
          const label = mode.id === 'parcel' ? COMMODITIES[s.what].label : mode.id === 'intl' ? `International · ${REGIONS[s.region]}` : 'LTL freight';
          panel.innerHTML = `
            <div class="ho-summary"><span>${label} · ${money(v.value)} average · ${count(v.count)} ${mode.unit}s a month</span><button type="button" class="ho-link" data-ho="edit">Edit</button></div>
            <div class="ho-bigprice"><span>Estimated premium</span><strong>${money(low, true)}–${money(high, true)} <small>per ${mode.unit}</small></strong><span>About <b>${money(low * v.count)}–${money(high * v.count)} a month</b></span></div>
            <ul class="ho-checks"><li>${CHECK}Loss, damage, and theft, including after delivery</li><li>${CHECK}Covered up to full invoice value plus shipping</li><li>${CHECK}File claims online; 97% processed within 5 days*</li></ul>
            <div class="ho-row-actions">${QUOTE_BUTTON}${EXPERT_LINK}</div>
            <p class="_note_awp4y_96 ho-note"><span>Estimate only. Actual pricing and availability depend on the shipment, customer, coverage option, and applicable policy terms.</span></p>`;
        }
      };
      const syncOutputs = () => {
        const v = s.values[s.mode];
        panel.querySelector('[data-ho="value-out"]').textContent = money(v.value);
        panel.querySelector('[data-ho="count-out"]').textContent = count(v.count);
      };
      panel.addEventListener('click', event => {
        const tab = event.target.closest('[data-mode]');
        if (tab) { s.mode = Number(tab.dataset.mode); render(); panel.querySelector(`[data-mode="${s.mode}"]`).focus(); }
        if (event.target.closest('[data-ho="edit"]')) { s.step = 1; render(); }
      });
      panel.addEventListener('keydown', event => {
        const tab = event.target.closest('[role="tab"]');
        if (!tab || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
        event.preventDefault();
        s.mode = (s.mode + (event.key === 'ArrowRight' ? 1 : -1) + MODES.length) % MODES.length;
        render();
        panel.querySelector(`[data-mode="${s.mode}"]`).focus();
      });
      panel.addEventListener('input', event => {
        if (!event.target.matches('.ho-range')) return;
        event.stopPropagation();
        s.values[s.mode][event.target.id.replace('ho-', '')] = Number(event.target.value);
        syncOutputs();
      });
      panel.addEventListener('change', event => {
        if (event.target.name === 'what') s.what = Number(event.target.value);
        if (event.target.name === 'region') s.region = Number(event.target.value);
      });
      panel.addEventListener('submit', event => {
        event.preventDefault();
        s.step = 2;
        render();
        panel.querySelector('.ho-bigprice').setAttribute('tabindex', '-1');
        panel.querySelector('.ho-bigprice').focus();
      });
      render();
    },
  },
};

function openQuoteDrawer() {
  // The original calculator stays mounted but hidden; its button opens the real quote drawer.
  const hero = document.querySelector('.m-hero-RZrYvQ');
  const wasInert = hero?.inert;
  if (hero) hero.inert = false;
  document.querySelector('[data-pendo="hero-estimate-monthly"]')?.click();
  if (hero) hero.inert = wasInert;
}

function mountVariant(target) {
  const variant = VARIANTS[active];
  const host = document.createElement('section');
  host.className = fullHero ? `ho-hero ho-hero-${active}` : '_calculator_awp4y_7 ho-calculator';
  host.dataset.heroOption = active;
  host.setAttribute('aria-labelledby', 'ho-title');
  host.innerHTML = variant.markup(variant.state);
  const el = {
    root: host,
    figure: host.querySelector('[data-ho="figure"]'),
    detail: host.querySelector('[data-ho="detail"]'),
    out: { packages: host.querySelector('[data-ho="packages-out"]'), value: host.querySelector('[data-ho="value-out"]') },
  };

  host.addEventListener('click', event => {
    const toggle = event.target.closest('[data-multi]');
    if (toggle) {
      const selected = variant.state[toggle.dataset.multi];
      const index = Number(toggle.dataset.index);
      selected.has(index) ? selected.delete(index) : selected.add(index);
      toggle.setAttribute('aria-checked', String(selected.has(index)));
      variant.update(variant.state, el);
    }
    const option = event.target.closest('[data-group]');
    if (option) {
      variant.state[option.dataset.group] = Number(option.dataset.index);
      host.querySelectorAll(`[data-group="${option.dataset.group}"]`).forEach(item => item.setAttribute('aria-checked', String(item === option)));
      variant.update(variant.state, el);
    }
    if (event.target.closest('[data-ho="quote"]')) openQuoteDrawer();
  });
  host.addEventListener('keydown', event => {
    const option = event.target.closest('[role="radio"]');
    if (!option || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const group = [...host.querySelectorAll(`[data-group="${option.dataset.group}"]`)];
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const next = group[(group.indexOf(option) + step + group.length) % group.length];
    event.preventDefault();
    next.focus();
    next.click();
  });
  host.addEventListener('input', event => {
    if (!event.target.matches('.ho-range')) return;
    variant.state[event.target.id.replace('ho-', '')] = Number(event.target.value);
    variant.update(variant.state, el);
  });

  if (fullHero) target.before(host);
  else target.append(host);
  variant.init?.(host, variant.state, el);
  variant.update?.(variant.state, el);
}

renderSwitcher();

if (active) {
  // React renders the hero after load and may re-render it, so keep the new hero attached.
  const ensure = () => {
    const hero = document.querySelector('.m-hero-RZrYvQ');
    if (!hero) return;
    if (fullHero) {
      hero.inert = true;
      hero.setAttribute('aria-hidden', 'true');
      if (!hero.parentElement.querySelector(':scope > .ho-hero')) mountVariant(hero);
      return;
    }
    const aside = hero.querySelector('.m-aside-QAQQQN');
    if (aside && !aside.querySelector('.ho-calculator')) mountVariant(aside);
  };
  new MutationObserver(ensure).observe(document.getElementById('root'), { childList: true, subtree: true });
  ensure();
}
