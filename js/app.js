(() => {
  'use strict';

  const STORAGE_KEYS = {
    settings: 'alabraj_settings_v1',
    products: 'alabraj_custom_products_v1',
    overrides: 'alabraj_product_overrides_v1',
    deleted: 'alabraj_deleted_products_v1',
    cart: 'alabraj_cart_v1',
    wishlist: 'alabraj_wishlist_v1',
    orders: 'alabraj_orders_v1',
    currency: 'alabraj_currency_v1',
    city: 'alabraj_city_v1',
    flashEnd: 'alabraj_flash_end_v1',
    customer: 'alabraj_customer_v1'
  };

  // ==================== Helpers ====================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore quota errors */
    }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeImg(url) {
    const u = String(url || '').trim();
    if (/^(https?:\/\/|\.\/|assets\/|data:image\/)/i.test(u)) return u;
    return './assets/images/prod-wholesale-pack.jpg';
  }

  function safeVideo(url) {
    const u = String(url || '').trim();
    if (!u) return '';
    if (/^(https?:\/\/|\.\/|assets\/)/i.test(u)) return u;
    return '';
  }

  function toYouTubeEmbed(url) {
    const u = String(url || '').trim();
    const m = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
    return m ? `https://www.youtube.com/embed/${m[1]}?rel=0` : '';
  }

  function formatWhatsAppNumber(num) {
    return String(num || '').replace(/[^\d]/g, '') || '967774766461';
  }

  function openWhatsApp(message) {
    const phone = formatWhatsAppNumber(state.config.whatsappNumber);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    // Inside the packaged Android APK (file:// origin), direct navigation triggers
    // MainActivity.shouldOverrideUrlLoading reliably across all Android WebView versions.
    const isLocalApk = location.protocol === 'file:';
    const a = document.createElement('a');
    a.href = url;
    if (!isLocalApk) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function showToast(text) {
    const wrap = $('#toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2400);
  }

  function copyText(text, successMsg = 'تم النسخ إلى الحافظة') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('تعذر النسخ تلقائياً');
    }
    ta.remove();
  }

  function getMergedConfig() {
    const base = structuredCloneSafe(window.STORE_CONFIG);
    const saved = readJSON(STORAGE_KEYS.settings, null);
    if (!saved) return base;
    return {
      ...base,
      ...saved,
      currencies: {
        USD: { ...base.currencies.USD, ...(saved.currencies?.USD || {}) },
        SAR: { ...base.currencies.SAR, ...(saved.currencies?.SAR || {}) },
        YER: { ...base.currencies.YER, ...(saved.currencies?.YER || {}) }
      }
    };
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getAllProducts() {
    const custom = readJSON(STORAGE_KEYS.products, []);
    const overrides = readJSON(STORAGE_KEYS.overrides, {});
    const deleted = new Set(readJSON(STORAGE_KEYS.deleted, []));
    const mergedDefaults = window.DEFAULT_PRODUCTS
      .filter((p) => !deleted.has(p.id))
      .map((p) => (overrides && overrides[p.id] ? { ...p, ...overrides[p.id] } : p));
    const filteredCustom = (Array.isArray(custom) ? custom : []).filter((p) => !deleted.has(p.id));
    return [...mergedDefaults, ...filteredCustom];
  }

  // ==================== State ====================
  const state = {
    config: getMergedConfig(),
    products: getAllProducts(),
    currency: localStorage.getItem(STORAGE_KEYS.currency) || window.STORE_CONFIG.defaultCurrency,
    city: localStorage.getItem(STORAGE_KEYS.city) || window.STORE_CONFIG.deliveryCities[0],
    cart: readJSON(STORAGE_KEYS.cart, []),
    wishlist: readJSON(STORAGE_KEYS.wishlist, []),
    orders: readJSON(STORAGE_KEYS.orders, []),
    customer: readJSON(STORAGE_KEYS.customer, {
      name: '',
      phone: '',
      address: '',
      payment: 'cod',
      notes: ''
    }),
    filters: {
      category: 'all',
      search: '',
      fast: false,
      discount: false,
      bulk: false,
      sort: 'featured'
    },
    heroIndex: 0,
    heroTimer: null,
    activeProductId: null,
    modalVariant: '',
    modalSize: '',
    modalQty: 1,
    modalMediaTab: 'image'
  };

  if (!state.config.currencies[state.currency]) state.currency = 'USD';

  // ==================== Pricing ====================
  function formatMoney(amountUSD) {
    const cur = state.config.currencies[state.currency] || state.config.currencies.USD;
    const converted = Number(amountUSD || 0) * Number(cur.rate || 1);
    if (cur.code === 'USD') {
      return `$${converted.toLocaleString('en-US', { minimumFractionDigits: cur.decimals, maximumFractionDigits: cur.decimals })}`;
    }
    return `${Math.round(converted).toLocaleString('en-US')} ${cur.symbol}`;
  }

  function getUnitPriceUSD(product, qty) {
    if (!Array.isArray(product.wholesaleTiers) || product.wholesaleTiers.length === 0) {
      return Number(product.priceUSD || 0);
    }
    const sorted = [...product.wholesaleTiers].sort((a, b) => b.minQty - a.minQty);
    const tier = sorted.find((t) => qty >= t.minQty);
    return Number(tier ? tier.unitPriceUSD : product.priceUSD);
  }

  function getDiscountPct(product) {
    if (!product.oldPriceUSD || product.oldPriceUSD <= product.priceUSD) return 0;
    return Math.round(((product.oldPriceUSD - product.priceUSD) / product.oldPriceUSD) * 100);
  }

  function getLowestTier(product) {
    if (!Array.isArray(product.wholesaleTiers) || product.wholesaleTiers.length < 2) return null;
    return [...product.wholesaleTiers].sort((a, b) => a.unitPriceUSD - b.unitPriceUSD)[0];
  }

  function getCategoryName(catId) {
    const c = state.config.categories.find((x) => x.id === catId);
    return c ? c.name : catId;
  }

  function getCartTotals() {
    let itemsCount = 0;
    let subtotalUSD = 0;
    for (const item of state.cart) {
      const prod = state.products.find((p) => p.id === item.id);
      if (!prod) continue;
      const unitUSD = getUnitPriceUSD(prod, item.qty);
      itemsCount += item.qty;
      subtotalUSD += unitUSD * item.qty;
    }
    const freeThr = Number(state.config.freeShippingThresholdUSD || 100);
    const shippingUSD = itemsCount === 0 ? 0 : (subtotalUSD >= freeThr ? 0 : Number(state.config.standardShippingUSD || 0));
    return {
      itemsCount,
      subtotalUSD,
      shippingUSD,
      totalUSD: subtotalUSD + shippingUSD,
      remainingForFreeUSD: Math.max(0, freeThr - subtotalUSD)
    };
  }

  function renderStars(rating) {
    const full = Math.round(Number(rating || 5));
    return '★'.repeat(Math.min(5, Math.max(1, full))) + '☆'.repeat(Math.max(0, 5 - full));
  }

  // ==================== Branding & Static Controls ====================
  function applyBranding() {
    const cfg = state.config;
    document.title = `${cfg.brandName} | متجر إلكتروني عالمي جملة ومفرد — اطلب عبر واتساب`;

    const bn = (cfg.brandName || 'الأبراج تيليكوم').trim();
    const spaceIdx = bn.indexOf(' ');
    if (spaceIdx > 0) {
      $('#headerBrandName').innerHTML = `${esc(bn.slice(0, spaceIdx))} <span>${esc(bn.slice(spaceIdx + 1))}</span>`;
    } else {
      const splitAt = bn.length > 3 ? 2 : 1;
      $('#headerBrandName').innerHTML = `${esc(bn.slice(0, splitAt))}<span>${esc(bn.slice(splitAt))}</span>`;
    }
    $('#headerBrandSub').textContent = cfg.brandSubtitle || 'متجر عالمي • جملة ومفرد';
    $('#shippingBanner').textContent = `${cfg.storeAddress || 'حضرموت، القطن، الخط السريع'} • توصيل سريع للمحافظات • شحن مجاني فوق $${cfg.freeShippingThresholdUSD}`;
    $('#footerBrandTitle').textContent = `${cfg.brandName} | ${cfg.brandEn}`;
    $('#footerTagline').textContent = cfg.tagline;
    $('#footerHours').textContent = cfg.workingHours;
    const rawWa = formatWhatsAppNumber(cfg.whatsappNumber);
    $('#footerWaDisplay').textContent = rawWa.startsWith('967') && rawWa.length === 12 ? `+967 ${rawWa.slice(3,6)} ${rawWa.slice(6,9)} ${rawWa.slice(9)}` : `+${rawWa}`;
    $('#footerCopyright').textContent = `© ${new Date().getFullYear()} ${cfg.brandName} (${cfg.brandEn}). جميع الحقوق محفوظة.`;

    const citySel = $('#citySelector');
    citySel.innerHTML = cfg.deliveryCities
      .map((c) => `<option value="${esc(c)}"${c === state.city ? ' selected' : ''}>${esc(c)}</option>`)
      .join('');

    $('#currencySelector').value = state.currency;

    const searchCat = $('#searchCategory');
    searchCat.innerHTML = cfg.categories
      .map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`)
      .join('');

    renderCategoryNav();
    renderCategoryTiles();
    renderFooterCategories();
  }

  function renderCategoryNav() {
    const nav = $('#catNavPills');
    const pills = state.config.categories.map((cat) => `
      <button type="button" class="cat-pill${state.filters.category === cat.id ? ' active' : ''}" data-cat="${esc(cat.id)}">
        ${esc(cat.name)}
      </button>
    `).join('');

    nav.innerHTML = `${pills}
      <button type="button" class="cat-pill cat-pill-wa" id="navWaQuick">
        <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        <span>دعم واتساب المباشر</span>
      </button>`;

    $$('[data-cat]', nav).forEach((btn) => {
      btn.addEventListener('click', () => selectCategory(btn.dataset.cat, true));
    });
    $('#navWaQuick', nav).addEventListener('click', () => {
      openWhatsApp(`مرحباً ${state.config.brandName}، أحتاج مساعدة في اختيار المنتجات ومعرفة تفاصيل التوصيل إلى ${state.city}.`);
    });
  }

  function renderCategoryTiles() {
    const wrap = $('#categoryTiles');
    wrap.innerHTML = state.config.categories.map((cat) => `
      <button type="button" class="cat-tile${state.filters.category === cat.id ? ' active' : ''}" data-tile-cat="${esc(cat.id)}">
        <div class="cat-tile-img">
          <img src="${esc(safeImg(cat.image))}" alt="${esc(cat.name)}" loading="lazy">
        </div>
        <span class="cat-tile-name">${esc(cat.name)}</span>
      </button>
    `).join('');

    $$('[data-tile-cat]', wrap).forEach((btn) => {
      btn.addEventListener('click', () => selectCategory(btn.dataset.tileCat, true));
    });
  }

  function renderFooterCategories() {
    const ul = $('#footerCatLinks');
    ul.innerHTML = state.config.categories.map((c) => `
      <li><button type="button" data-footer-cat="${esc(c.id)}">${esc(c.name)}</button></li>
    `).join('');
    $$('[data-footer-cat]', ul).forEach((btn) => {
      btn.addEventListener('click', () => selectCategory(btn.dataset.footerCat, true));
    });
  }

  // ==================== Hero Carousel & Countdown ====================
  function showHeroSlide(index) {
    const slides = $$('.hero-slide');
    const dots = $$('.hero-dot');
    if (!slides.length) return;
    state.heroIndex = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === state.heroIndex));
    dots.forEach((d, i) => d.classList.toggle('active', i === state.heroIndex));
  }

  function startHeroAuto() {
    clearInterval(state.heroTimer);
    state.heroTimer = setInterval(() => showHeroSlide(state.heroIndex + 1), 5800);
  }

  function initCountdown() {
    let endTs = Number(localStorage.getItem(STORAGE_KEYS.flashEnd) || 0);
    const now = Date.now();
    if (!endTs || endTs <= now) {
      endTs = now + (state.config.flashSaleHours || 8) * 3600 * 1000;
      localStorage.setItem(STORAGE_KEYS.flashEnd, String(endTs));
    }

    const tick = () => {
      const diff = Math.max(0, endTs - Date.now());
      if (diff === 0) {
        endTs = Date.now() + 8 * 3600 * 1000;
        localStorage.setItem(STORAGE_KEYS.flashEnd, String(endTs));
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      $('#cdHours').textContent = String(h).padStart(2, '0');
      $('#cdMins').textContent = String(m).padStart(2, '0');
      $('#cdSecs').textContent = String(s).padStart(2, '0');
    };
    tick();
    setInterval(tick, 1000);
  }

  // ==================== Flash Deals ====================
  function renderFlashDeals() {
    const deals = state.products.filter((p) => p.isFlashDeal).slice(0, 5);
    const grid = $('#flashGrid');
    grid.innerHTML = deals.map((p) => {
      const disc = getDiscountPct(p);
      return `
        <article class="flash-card" data-open-pd="${esc(p.id)}">
          <div class="flash-img">
            <img src="${esc(safeImg(p.image))}" alt="${esc(p.name)}" loading="lazy">
            ${disc ? `<span class="discount-chip">-${disc}%</span>` : ''}
          </div>
          <div class="flash-body">
            <h3 class="flash-title">${esc(p.name)}</h3>
            <div class="price-row">
              <span class="price-now">${esc(formatMoney(p.priceUSD))}</span>
              ${p.oldPriceUSD ? `<span class="price-old">${esc(formatMoney(p.oldPriceUSD))}</span>` : ''}
            </div>
            <div class="stock-bar"><div class="stock-fill" style="width:${Number(p.flashClaimedPct || 65)}%"></div></div>
            <span class="stock-label">تم حجز ${Number(p.flashClaimedPct || 65)}% من العرض</span>
          </div>
        </article>
      `;
    }).join('');
    $$('[data-open-pd]', grid).forEach((el) => {
      el.addEventListener('click', () => openProductModal(el.dataset.openPd));
    });
  }

  // ==================== Filtering & Product Grid ====================
  function getFilteredProducts() {
    const { category, search, fast, discount, bulk, sort } = state.filters;
    const q = search.trim().toLowerCase();

    let list = state.products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (fast && !p.fastDelivery) return false;
      if (discount && getDiscountPct(p) <= 0) return false;
      if (bulk && (!p.wholesaleTiers || p.wholesaleTiers.length < 2)) return false;
      if (q) {
        const hay = `${p.name} ${p.shortDesc} ${p.sku} ${getCategoryName(p.category)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (sort) {
      case 'price-asc':
        list.sort((a, b) => a.priceUSD - b.priceUSD);
        break;
      case 'price-desc':
        list.sort((a, b) => b.priceUSD - a.priceUSD);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
        break;
      case 'discount':
        list.sort((a, b) => getDiscountPct(b) - getDiscountPct(a));
        break;
      default:
        list.sort((a, b) => (Number(b.featured) - Number(a.featured)) || (b.soldCount - a.soldCount));
        break;
    }
    return list;
  }

  function renderProducts() {
    const list = getFilteredProducts();
    const grid = $('#productGrid');
    const heading = state.filters.search
      ? `نتائج البحث: "${state.filters.search}"`
      : getCategoryName(state.filters.category);
    $('#catalogHeading').textContent = heading;
    $('#catalogCount').textContent = `${list.length} منتج`;

    const hasActiveFilter = state.filters.category !== 'all' || state.filters.search || state.filters.fast || state.filters.discount || state.filters.bulk;
    $('#resetFiltersBtn').style.display = hasActiveFilter ? 'inline-flex' : 'none';

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>لم نجد منتجات مطابقة لبحثك</h3>
          <p>جرّب تعديل كلمات البحث أو إزالة الفلاتر لعرض جميع المنتجات المتوفرة.</p>
          <button type="button" class="btn btn-primary" id="emptyResetBtn">عرض جميع المنتجات</button>
        </div>
      `;
      $('#emptyResetBtn').addEventListener('click', resetAllFilters);
      return;
    }

    grid.innerHTML = list.map((p) => {
      const disc = getDiscountPct(p);
      const wished = state.wishlist.includes(p.id);
      const lowest = getLowestTier(p);
      return `
        <article class="product-card">
          <div class="p-media" data-open-pd="${esc(p.id)}">
            <img src="${esc(safeImg(p.image))}" alt="${esc(p.name)}" loading="lazy">
            <div class="p-badges">
              ${disc ? `<span class="badge-blue">-${disc}%</span>` : ''}
              ${p.badge ? `<span class="badge-dark">${esc(p.badge)}</span>` : ''}
            </div>
            ${safeVideo(p.video) ? `<span class="badge-video"><svg class="icon icon-sm icon-fill" style="width:12px;height:12px;" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>فيديو</span>` : ''}
            <button type="button" class="p-wish${wished ? ' active' : ''}" data-wish="${esc(p.id)}" aria-label="إضافة إلى المفضلة">
              <svg class="icon icon-sm${wished ? ' icon-fill' : ''}" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
          </div>
          <div class="p-body">
            <div class="p-cat-line">
              <span>${esc(getCategoryName(p.category))}</span>
              ${p.fastDelivery ? '<span class="fast-tag">توصيل سريع</span>' : ''}
            </div>
            <h3 class="p-title" data-open-pd="${esc(p.id)}">${esc(p.name)}</h3>
            <div class="p-rating">
              <span class="stars">${renderStars(p.rating)}</span>
              <span>${Number(p.rating).toFixed(1)} (${Number(p.reviewsCount || 0)})</span>
            </div>
            <div class="price-row">
              <span class="price-now">${esc(formatMoney(p.priceUSD))}</span>
              ${p.oldPriceUSD && p.oldPriceUSD > p.priceUSD ? `<span class="price-old">${esc(formatMoney(p.oldPriceUSD))}</span>` : ''}
            </div>
            ${lowest ? `
              <div class="p-tier-hint">
                <span>سعر الجملة (${lowest.minQty}+)</span>
                <strong>${esc(formatMoney(lowest.unitPriceUSD))}</strong>
              </div>
            ` : ''}
            <div class="p-actions">
              <button type="button" class="btn btn-primary btn-sm" data-add-cart="${esc(p.id)}">أضف للسلة</button>
              <button type="button" class="btn-wa-icon" data-wa-quick="${esc(p.id)}" aria-label="اطلب هذا المنتج عبر واتساب" title="طلب سريع عبر واتساب">
                <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    $$('[data-open-pd]', grid).forEach((el) => {
      el.addEventListener('click', () => openProductModal(el.dataset.openPd));
    });
    $$('[data-wish]', grid).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWishlist(btn.dataset.wish);
      });
    });
    $$('[data-add-cart]', grid).forEach((btn) => {
      btn.addEventListener('click', () => addToCart(btn.dataset.addCart, 1));
    });
    $$('[data-wa-quick]', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = state.products.find((x) => x.id === btn.dataset.waQuick);
        if (!prod) return;
        const msg = [
          `مرحباً ${state.config.brandName}، أرغب في طلب المنتج التالي:`,
          `━━━━━━━━━━━━━━`,
          `• المنتج: ${prod.name}`,
          `• الرمز: ${prod.sku}`,
          `• السعر المعروض: ${formatMoney(prod.priceUSD)}`,
          `• مدينة التوصيل: ${state.city}`,
          `━━━━━━━━━━━━━━`,
          `يرجى تأكيد التوفر وطريقة الدفع والتوصيل.`
        ].join('\n');
        openWhatsApp(msg);
      });
    });
  }

  function selectCategory(catId, scrollToCatalog = false) {
    state.filters.category = catId;
    $('#searchCategory').value = catId;
    renderCategoryNav();
    renderCategoryTiles();
    renderProducts();
    if (scrollToCatalog) {
      $('#catalogSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function resetAllFilters() {
    state.filters = { category: 'all', search: '', fast: false, discount: false, bulk: false, sort: 'featured' };
    $('#searchInput').value = '';
    $('#searchClear').classList.remove('show');
    $('#searchCategory').value = 'all';
    $('#sortSelect').value = 'featured';
    $('#filterFast').classList.remove('active');
    $('#filterDiscount').classList.remove('active');
    $('#filterBulk').classList.remove('active');
    renderCategoryNav();
    renderCategoryTiles();
    renderProducts();
  }

  // ==================== Live Search Suggestions ====================
  function renderSuggestions() {
    const q = $('#searchInput').value.trim().toLowerCase();
    const cat = $('#searchCategory').value;
    const box = $('#searchSuggestions');
    $('#searchClear').classList.toggle('show', q.length > 0);
    if (!q) {
      box.classList.remove('open');
      return;
    }

    const matches = state.products
      .filter((p) => (cat === 'all' || p.category === cat) && `${p.name} ${p.shortDesc} ${p.sku}`.toLowerCase().includes(q))
      .slice(0, 6);

    if (!matches.length) {
      box.innerHTML = `<div class="suggestion-item"><div class="suggestion-meta"><div class="suggestion-title">لا توجد نتائج مطابقة</div></div></div>`;
      box.classList.add('open');
      return;
    }

    box.innerHTML = matches.map((p) => `
      <button type="button" class="suggestion-item" data-sugg="${esc(p.id)}">
        <img src="${esc(safeImg(p.image))}" alt="${esc(p.name)}">
        <div class="suggestion-meta">
          <div class="suggestion-title">${esc(p.name)}</div>
          <div class="suggestion-price">${esc(formatMoney(p.priceUSD))}</div>
        </div>
      </button>
    `).join('');
    box.classList.add('open');

    $$('[data-sugg]', box).forEach((btn) => {
      btn.addEventListener('click', () => {
        box.classList.remove('open');
        openProductModal(btn.dataset.sugg);
      });
    });
  }

  // ==================== Cart & Wishlist ====================
  function addToCart(productId, qty = 1, variant = '', size = '', openDrawer = false) {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    const v = variant || (prod.variants && prod.variants[0]) || 'قياسي';
    const s = size || (prod.sizes && prod.sizes[0]) || 'قياسي';
    const existing = state.cart.find((item) => item.id === productId && item.variant === v && item.size === s);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({ id: productId, qty, variant: v, size: s });
    }
    writeJSON(STORAGE_KEYS.cart, state.cart);
    updateCounters();
    renderCart();
    showToast(`تمت إضافة "${prod.name.slice(0, 26)}..." للسلة`);
    if (openDrawer) openOverlay('#cartDrawer');
  }

  function updateCartItemQty(idx, delta) {
    const item = state.cart[idx];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.cart.splice(idx, 1);
    writeJSON(STORAGE_KEYS.cart, state.cart);
    updateCounters();
    renderCart();
  }

  function removeCartItem(idx) {
    state.cart.splice(idx, 1);
    writeJSON(STORAGE_KEYS.cart, state.cart);
    updateCounters();
    renderCart();
  }

  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    if (idx === -1) {
      state.wishlist.push(productId);
      showToast('تمت الإضافة إلى المفضلة');
    } else {
      state.wishlist.splice(idx, 1);
      showToast('تمت الإزالة من المفضلة');
    }
    writeJSON(STORAGE_KEYS.wishlist, state.wishlist);
    updateCounters();
    renderProducts();
    renderWishlist();
  }

  function updateCounters() {
    const totals = getCartTotals();
    $('#cartCount').textContent = totals.itemsCount;
    $('#mCartCount').textContent = totals.itemsCount;
    $('#drawerCartCount').textContent = totals.itemsCount;
    $('#cartHeaderSubtotal').textContent = formatMoney(totals.subtotalUSD);
    $('#wishCount').textContent = state.wishlist.length;
    $('#mWishCount').textContent = state.wishlist.length;
  }

  function renderCart() {
    const body = $('#cartBody');
    const foot = $('#cartFooter');
    const totals = getCartTotals();

    $('#cartSubtotal').textContent = formatMoney(totals.subtotalUSD);
    $('#cartShipping').textContent = totals.itemsCount === 0 ? formatMoney(0) : (totals.shippingUSD === 0 ? 'مجاني' : formatMoney(totals.shippingUSD));
    $('#cartTotal').textContent = formatMoney(totals.totalUSD);

    if (!state.cart.length) {
      foot.style.display = 'none';
      body.innerHTML = `
        <div class="empty-state" style="border:none;">
          <h3>سلة التسوق فارغة حالياً</h3>
          <p>أضف المنتجات التي تعجبك ثم أرسل طلبك بضغطة واحدة عبر واتساب.</p>
          <button type="button" class="btn btn-primary" data-close-all>ابدأ التسوق</button>
        </div>
      `;
      $('[data-close-all]', body).addEventListener('click', closeAllOverlays);
      return;
    }

    foot.style.display = 'flex';
    const progressText = totals.remainingForFreeUSD > 0
      ? `أضف ${formatMoney(totals.remainingForFreeUSD)} إضافية للحصول على شحن مجاني!`
      : 'تهانينا! طلبك مؤهل للشحن المجاني.';

    const itemsHTML = state.cart.map((item, idx) => {
      const prod = state.products.find((p) => p.id === item.id);
      if (!prod) return '';
      const unitUSD = getUnitPriceUSD(prod, item.qty);
      const wholesaleApplied = unitUSD < prod.priceUSD;
      return `
        <div class="cart-item">
          <img src="${esc(safeImg(prod.image))}" alt="${esc(prod.name)}">
          <div class="cart-item-info">
            <div class="cart-item-title">${esc(prod.name)}</div>
            <div class="cart-item-meta">${esc(item.variant)} • ${esc(item.size)}${wholesaleApplied ? ' • <strong style="color:#0b63f6;">سعر جملة مفعّل</strong>' : ''}</div>
            <div class="cart-item-meta" style="color:#0f172a;font-weight:700;">${esc(formatMoney(unitUSD))} × ${item.qty} = ${esc(formatMoney(unitUSD * item.qty))}</div>
            <div class="cart-item-bottom">
              <div class="qty-box">
                <button type="button" class="qty-btn" data-qty-minus="${idx}" aria-label="إنقاص">−</button>
                <span class="qty-val">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-plus="${idx}" aria-label="زيادة">+</button>
              </div>
              <button type="button" class="remove-item" data-remove-cart="${idx}">حذف</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const paymentOptions = state.config.paymentMethods
      .map((m) => `<option value="${esc(m.id)}"${state.customer.payment === m.id ? ' selected' : ''}>${esc(m.label)}</option>`)
      .join('');

    body.innerHTML = `
      <div class="shipping-progress">${esc(progressText)}</div>
      ${itemsHTML}
      <div class="checkout-box">
        <h4>بيانات التوصيل وإتمام الطلب عبر واتساب</h4>
        <div class="field">
          <label for="coName">الاسم الكامل *</label>
          <input type="text" id="coName" value="${esc(state.customer.name)}" placeholder="الاسم الثلاثي أو اسم المستلم">
        </div>
        <div class="form-row">
          <div class="field">
            <label for="coPhone">رقم الجوال *</label>
            <input type="tel" id="coPhone" dir="ltr" value="${esc(state.customer.phone)}" placeholder="77XXXXXXX">
          </div>
          <div class="field">
            <label for="coCity">المدينة / المحافظة</label>
            <select id="coCity">
              ${state.config.deliveryCities.map((c) => `<option value="${esc(c)}"${c === state.city ? ' selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label for="coAddress">العنوان / أقرب معلم</label>
          <input type="text" id="coAddress" value="${esc(state.customer.address)}" placeholder="الحي، الشارع، أو موقع الاستلام">
        </div>
        <div class="field">
          <label for="coPayment">طريقة الدفع المفضلة</label>
          <select id="coPayment">${paymentOptions}</select>
        </div>
        <div class="field">
          <label for="coNotes">ملاحظات إضافية (اختياري)</label>
          <textarea id="coNotes" rows="2" placeholder="أوقات التواجد المناسبة للتوصيل...">${esc(state.customer.notes)}</textarea>
        </div>
      </div>
    `;

    $$('[data-qty-minus]', body).forEach((b) => b.addEventListener('click', () => updateCartItemQty(Number(b.dataset.qtyMinus), -1)));
    $$('[data-qty-plus]', body).forEach((b) => b.addEventListener('click', () => updateCartItemQty(Number(b.dataset.qtyPlus), 1)));
    $$('[data-remove-cart]', body).forEach((b) => b.addEventListener('click', () => removeCartItem(Number(b.dataset.removeCart))));

    // Keep customer inputs synced without full re-renders
    const bindSync = (id, key) => {
      const el = $(`#${id}`, body);
      if (!el) return;
      el.addEventListener('input', () => {
        if (key === 'city') {
          state.city = el.value;
          localStorage.setItem(STORAGE_KEYS.city, state.city);
          $('#citySelector').value = state.city;
        } else {
          state.customer[key] = el.value;
          writeJSON(STORAGE_KEYS.customer, state.customer);
        }
      });
    };
    bindSync('coName', 'name');
    bindSync('coPhone', 'phone');
    bindSync('coCity', 'city');
    bindSync('coAddress', 'address');
    bindSync('coPayment', 'payment');
    bindSync('coNotes', 'notes');
  }

  function buildOrderMessage(orderId) {
    const totals = getCartTotals();
    const payObj = state.config.paymentMethods.find((m) => m.id === state.customer.payment) || state.config.paymentMethods[0];
    const lines = [
      `*طلب جديد من ${state.config.brandName}*`,
      `الموقع: ${state.config.storeAddress || 'حضرموت، القطن، الخط السريع'}`,
      `رقم الطلب: #${orderId}`,
      `التاريخ: ${new Date().toLocaleDateString('ar-YE')}`,
      `━━━━━━━━━━━━━━━━━━`,
      `*المنتجات المطلوبة:*`
    ];

    state.cart.forEach((item, i) => {
      const prod = state.products.find((p) => p.id === item.id);
      if (!prod) return;
      const unitUSD = getUnitPriceUSD(prod, item.qty);
      lines.push(`${i + 1}. ${prod.name}`);
      lines.push(`   الرمز: ${prod.sku} | اللون/الخيار: ${item.variant} | ${item.size}`);
      lines.push(`   الكمية: ${item.qty} × ${formatMoney(unitUSD)} = ${formatMoney(unitUSD * item.qty)}`);
    });

    lines.push(`━━━━━━━━━━━━━━━━━━`);
    lines.push(`المجموع الفرعي: ${formatMoney(totals.subtotalUSD)}`);
    lines.push(`رسوم التوصيل التقديرية: ${totals.shippingUSD === 0 ? 'مجاني' : formatMoney(totals.shippingUSD)}`);
    lines.push(`*الإجمالي التقديري: ${formatMoney(totals.totalUSD)}*`);
    lines.push(`━━━━━━━━━━━━━━━━━━`);
    lines.push(`*بيانات العميل والتوصيل:*`);
    lines.push(`• الاسم: ${state.customer.name || 'غير محدد'}`);
    lines.push(`• الجوال: ${state.customer.phone || 'غير محدد'}`);
    lines.push(`• المدينة: ${state.city}`);
    lines.push(`• العنوان: ${state.customer.address || 'سيتم التحديد عبر واتساب'}`);
    lines.push(`• طريقة الدفع: ${payObj.label}`);
    if (state.customer.notes) lines.push(`• ملاحظات: ${state.customer.notes}`);
    lines.push(`━━━━━━━━━━━━━━━━━━`);
    lines.push(`يرجى تأكيد توفر الطلب وموعد التوصيل النهائي.`);
    return lines.join('\n');
  }

  function submitCartOrder() {
    if (!state.cart.length) {
      showToast('السلة فارغة');
      return;
    }
    if (!state.customer.name.trim()) {
      showToast('يرجى كتابة الاسم الكامل أولاً');
      $('#coName')?.focus();
      return;
    }
    if (!state.customer.phone.trim()) {
      showToast('يرجى إدخال رقم الجوال للتواصل');
      $('#coPhone')?.focus();
      return;
    }

    const orderId = `AB-${Date.now().toString().slice(-6)}`;
    const message = buildOrderMessage(orderId);
    const totals = getCartTotals();

    state.orders.unshift({
      id: orderId,
      date: new Date().toLocaleString('ar-YE'),
      itemsCount: totals.itemsCount,
      totalUSD: totals.totalUSD,
      city: state.city,
      message
    });
    if (state.orders.length > 20) state.orders = state.orders.slice(0, 20);
    writeJSON(STORAGE_KEYS.orders, state.orders);

    copyText(message, 'تم حفظ الطلب وتجهيز فاتورة واتساب');
    openWhatsApp(message);

    // Clear cart after handing off to WhatsApp so customer starts clean next time
    state.cart = [];
    writeJSON(STORAGE_KEYS.cart, state.cart);
    updateCounters();
    renderCart();
  }

  function renderWishlist() {
    const body = $('#wishlistBody');
    const items = state.wishlist.map((id) => state.products.find((p) => p.id === id)).filter(Boolean);
    if (!items.length) {
      body.innerHTML = `
        <div class="empty-state" style="border:none;">
          <h3>قائمة المفضلة فارغة</h3>
          <p>اضغط على أيقونة القلب لحفظ المنتجات والرجوع إليها لاحقاً.</p>
        </div>
      `;
      return;
    }
    body.innerHTML = items.map((p) => `
      <div class="cart-item">
        <img src="${esc(safeImg(p.image))}" alt="${esc(p.name)}">
        <div class="cart-item-info">
          <div class="cart-item-title">${esc(p.name)}</div>
          <div class="suggestion-price">${esc(formatMoney(p.priceUSD))}</div>
          <div class="cart-item-bottom">
            <button type="button" class="btn btn-primary btn-sm" data-wish-to-cart="${esc(p.id)}">أضف للسلة</button>
            <button type="button" class="remove-item" data-wish-remove="${esc(p.id)}">إزالة</button>
          </div>
        </div>
      </div>
    `).join('');

    $$('[data-wish-to-cart]', body).forEach((b) => b.addEventListener('click', () => addToCart(b.dataset.wishToCart, 1)));
    $$('[data-wish-remove]', body).forEach((b) => b.addEventListener('click', () => toggleWishlist(b.dataset.wishRemove)));
  }

  // ==================== Product Detail Modal ====================
  function openProductModal(productId) {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    state.activeProductId = productId;
    state.modalVariant = (prod.variants && prod.variants[0]) || 'قياسي';
    state.modalSize = (prod.sizes && prod.sizes[0]) || 'قياسي';
    state.modalQty = prod.moq || 1;
    state.modalMediaTab = 'image';
    renderProductModal(prod);
    openOverlay('#productModal');
  }

  function renderProductModal(prod) {
    $('#pdModalTitle').textContent = getCategoryName(prod.category);
    const activeUnitUSD = getUnitPriceUSD(prod, state.modalQty);
    const disc = getDiscountPct(prod);
    const tiers = (prod.wholesaleTiers || [{ minQty: 1, unitPriceUSD: prod.priceUSD, label: 'قطعة مفرد' }]);

    const body = $('#productModalBody');
    body.innerHTML = `
      <div class="pd-grid">
        <div class="pd-media-wrap">
          <div class="pd-img-box">
            ${(() => {
              const vUrl = safeVideo(prod.video);
              if (state.modalMediaTab === 'video' && vUrl) {
                const yt = toYouTubeEmbed(vUrl);
                if (yt) {
                  return `<iframe src="${esc(yt)}" title="فيديو ${esc(prod.name)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
                }
                return `<video src="${esc(vUrl)}" poster="${esc(safeImg(prod.image))}" controls playsinline autoplay loop muted preload="metadata"></video>`;
              }
              return `<img src="${esc(safeImg(prod.image))}" alt="${esc(prod.name)}">`;
            })()}
          </div>
          ${safeVideo(prod.video) ? `
            <div class="pd-media-tabs">
              <button type="button" class="pd-media-tab${state.modalMediaTab === 'image' ? ' active' : ''}" data-media-tab="image">صورة المنتج</button>
              <button type="button" class="pd-media-tab${state.modalMediaTab === 'video' ? ' active' : ''}" data-media-tab="video">
                <svg class="icon icon-sm icon-fill" style="width:13px;height:13px;" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                عرض الفيديو
              </button>
            </div>
          ` : ''}
        </div>
        <div>
          <div class="pd-sku">رمز المنتج: ${esc(prod.sku)} • متوفر بالمخزون (${Number(prod.stock || 10)}+)</div>
          <h2 class="pd-title">${esc(prod.name)}</h2>
          <div class="p-rating" style="margin-bottom:10px;">
            <span class="stars">${renderStars(prod.rating)}</span>
            <strong>${Number(prod.rating).toFixed(1)}</strong>
            <span>(${Number(prod.reviewsCount || 0)} تقييم • بيع ${Number(prod.soldCount || 0)}+)</span>
          </div>
          <div class="price-row" style="margin-bottom:12px;">
            <span class="price-now" style="font-size:26px;color:#0b63f6;" id="pdLivePrice">${esc(formatMoney(activeUnitUSD))}</span>
            ${prod.oldPriceUSD && prod.oldPriceUSD > prod.priceUSD ? `<span class="price-old" style="font-size:15px;">${esc(formatMoney(prod.oldPriceUSD))}</span>` : ''}
            ${disc ? `<span class="badge-blue">خصم ${disc}%</span>` : ''}
          </div>

          <div class="option-label">تسعير المفرد والجملة (اختر الشريحة أو زد الكمية):</div>
          <div class="tier-table">
            ${tiers.map((t) => {
              const isAct = activeUnitUSD === t.unitPriceUSD;
              return `
                <button type="button" class="tier-card${isAct ? ' active' : ''}" data-tier-qty="${t.minQty}">
                  <span class="tier-price">${esc(formatMoney(t.unitPriceUSD))}</span>
                  <span class="tier-label">${esc(t.label)}</span>
                </button>
              `;
            }).join('')}
          </div>

          <p class="pd-desc">${esc(prod.shortDesc)}</p>

          <div class="option-label">اللون / النسخة:</div>
          <div class="option-pills">
            ${(prod.variants || ['قياسي']).map((v) => `
              <button type="button" class="opt-pill${state.modalVariant === v ? ' active' : ''}" data-opt-var="${esc(v)}">${esc(v)}</button>
            `).join('')}
          </div>

          <div class="option-label">السعة / المقاس:</div>
          <div class="option-pills">
            ${(prod.sizes || ['قياسي']).map((s) => `
              <button type="button" class="opt-pill${state.modalSize === s ? ' active' : ''}" data-opt-size="${esc(s)}">${esc(s)}</button>
            `).join('')}
          </div>

          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:8px;">
            <div class="qty-box">
              <button type="button" class="qty-btn" id="pdQtyMinus">−</button>
              <span class="qty-val" id="pdQtyVal" style="min-width:40px;">${state.modalQty}</span>
              <button type="button" class="qty-btn" id="pdQtyPlus">+</button>
            </div>
            <span style="font-size:13.5px;font-weight:700;color:#475569;">الإجمالي: <strong style="color:#0a0f1a;direction:ltr;unicode-bidi:isolate;display:inline-block;" id="pdSubtotal">${esc(formatMoney(activeUnitUSD * state.modalQty))}</strong></span>
          </div>

          <div class="pd-cta-row">
            <button type="button" class="btn btn-primary" id="pdAddCartBtn">أضف إلى السلة</button>
            <button type="button" class="btn btn-wa" id="pdWaOrderBtn">
              <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              <span>اطلب الآن عبر واتساب</span>
            </button>
          </div>
        </div>
      </div>

      ${Array.isArray(prod.specs) && prod.specs.length ? `
        <h4 style="margin-top:22px;font-size:15px;font-weight:800;">المواصفات الفنية</h4>
        <table class="specs-table">
          ${prod.specs.map((sp) => `<tr><td>${esc(sp.k)}</td><td>${esc(sp.v)}</td></tr>`).join('')}
        </table>
      ` : ''}

      ${Array.isArray(prod.reviews) && prod.reviews.length ? `
        <h4 style="margin-top:20px;font-size:15px;font-weight:800;">آراء العملاء</h4>
        ${prod.reviews.map((rv) => `
          <div class="review-card">
            <div class="review-head">
              <span>${esc(rv.author)}</span>
              <span class="stars">${renderStars(rv.rating)}</span>
            </div>
            <p>${esc(rv.text)}</p>
          </div>
        `).join('')}
      ` : ''}
    `;

    $$('[data-media-tab]', body).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.modalMediaTab = btn.dataset.mediaTab;
        renderProductModal(prod);
      });
    });
    $$('[data-tier-qty]', body).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.modalQty = Number(btn.dataset.tierQty);
        renderProductModal(prod);
      });
    });
    $$('[data-opt-var]', body).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.modalVariant = btn.dataset.optVar;
        renderProductModal(prod);
      });
    });
    $$('[data-opt-size]', body).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.modalSize = btn.dataset.optSize;
        renderProductModal(prod);
      });
    });
    $('#pdQtyMinus', body).addEventListener('click', () => {
      if (state.modalQty > 1) {
        state.modalQty -= 1;
        renderProductModal(prod);
      }
    });
    $('#pdQtyPlus', body).addEventListener('click', () => {
      state.modalQty += 1;
      renderProductModal(prod);
    });
    $('#pdAddCartBtn', body).addEventListener('click', () => {
      addToCart(prod.id, state.modalQty, state.modalVariant, state.modalSize, true);
    });
    $('#pdWaOrderBtn', body).addEventListener('click', () => {
      const unitUSD = getUnitPriceUSD(prod, state.modalQty);
      const msg = [
        `*طلب مباشر من ${state.config.brandName}*`,
        `━━━━━━━━━━━━━━━━━━`,
        `• المنتج: ${prod.name}`,
        `• الرمز: ${prod.sku}`,
        `• اللون/النسخة: ${state.modalVariant}`,
        `• المقاس/السعة: ${state.modalSize}`,
        `• الكمية: ${state.modalQty}`,
        `• سعر القطعة: ${formatMoney(unitUSD)}`,
        `• *الإجمالي التقديري: ${formatMoney(unitUSD * state.modalQty)}*`,
        `• مدينة التوصيل: ${state.city}`,
        `━━━━━━━━━━━━━━━━━━`,
        `أرجو تأكيد التوفر وطريقة الدفع والتوصيل.`
      ].join('\n');
      openWhatsApp(msg);
    });
  }

  // ==================== Orders History ====================
  function renderOrdersModal() {
    const body = $('#ordersModalBody');
    if (!state.orders.length) {
      body.innerHTML = `
        <div class="empty-state" style="border:none;">
          <h3>لا توجد طلبات مسجلة بعد</h3>
          <p>عند إرسال أي طلب عبر واتساب سيُحفظ هنا للرجوع إليه أو إعادة إرساله بسهولة.</p>
        </div>
      `;
      return;
    }
    body.innerHTML = state.orders.map((ord, idx) => `
      <div class="order-card">
        <div class="order-top">
          <span>#${esc(ord.id)}</span>
          <span style="color:#0b63f6;">${esc(formatMoney(ord.totalUSD))}</span>
        </div>
        <p>${esc(ord.date)} • ${Number(ord.itemsCount)} قطعة • ${esc(ord.city)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-wa btn-sm" data-resend-ord="${idx}">إعادة الإرسال لواتساب</button>
          <button type="button" class="btn btn-outline btn-sm" data-copy-ord="${idx}">نسخ التفاصيل</button>
        </div>
      </div>
    `).join('');

    $$('[data-resend-ord]', body).forEach((b) => {
      b.addEventListener('click', () => openWhatsApp(state.orders[Number(b.dataset.resendOrd)].message));
    });
    $$('[data-copy-ord]', body).forEach((b) => {
      b.addEventListener('click', () => copyText(state.orders[Number(b.dataset.copyOrd)].message, 'تم نسخ تفاصيل الطلب'));
    });
  }


  // ==================== Overlay Manager & Android Back Hook ====================
  function openOverlay(selector) {
    closeAllOverlays();
    $('#backdrop').classList.add('open');
    const target = $(selector);
    if (target) target.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAllOverlays() {
    $$('#productModal video').forEach((v) => { try { v.pause(); } catch {} });
    const pdIframe = $('#productModal iframe');
    if (pdIframe) pdIframe.remove();
    $('#backdrop').classList.remove('open');
    $$('.drawer.open, .modal.open').forEach((el) => el.classList.remove('open'));
    $('#searchSuggestions').classList.remove('open');
    document.body.style.overflow = '';
  }

  // Exposed for Android MainActivity hardware back button
  window.handleAppBack = function () {
    const anyOpen = $('.drawer.open, .modal.open');
    if (anyOpen) {
      closeAllOverlays();
      return true;
    }
    if (state.filters.category !== 'all' || state.filters.search) {
      resetAllFilters();
      return true;
    }
    return false;
  };

  // ==================== Event Bindings ====================
  function bindEvents() {
    $('#currencySelector').addEventListener('change', (e) => {
      state.currency = e.target.value;
      localStorage.setItem(STORAGE_KEYS.currency, state.currency);
      updateCounters();
      renderFlashDeals();
      renderProducts();
      renderCart();
      renderWishlist();
      if ($('#productModal').classList.contains('open') && state.activeProductId) {
        const prod = state.products.find((p) => p.id === state.activeProductId);
        if (prod) renderProductModal(prod);
      }
      showToast(`تم تغيير العملة إلى ${state.config.currencies[state.currency].label}`);
    });

    $('#citySelector').addEventListener('change', (e) => {
      state.city = e.target.value;
      localStorage.setItem(STORAGE_KEYS.city, state.city);
      showToast(`مدينة التوصيل: ${state.city}`);
    });

    $('#brandHomeBtn').addEventListener('click', () => {
      resetAllFilters();
    });

    // Search
    $('#searchInput').addEventListener('input', renderSuggestions);
    $('#searchCategory').addEventListener('change', () => {
      state.filters.category = $('#searchCategory').value;
      renderCategoryNav();
      renderCategoryTiles();
      renderProducts();
    });
    $('#searchClear').addEventListener('click', () => {
      $('#searchInput').value = '';
      state.filters.search = '';
      $('#searchClear').classList.remove('show');
      $('#searchSuggestions').classList.remove('open');
      renderProducts();
    });
    $('#searchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.filters.search = $('#searchInput').value.trim();
      state.filters.category = $('#searchCategory').value;
      $('#searchSuggestions').classList.remove('open');
      renderCategoryNav();
      renderCategoryTiles();
      renderProducts();
      $('#catalogSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrap')) $('#searchSuggestions').classList.remove('open');
    });

    // Hero controls
    $('#heroPrev').addEventListener('click', () => { showHeroSlide(state.heroIndex - 1); startHeroAuto(); });
    $('#heroNext').addEventListener('click', () => { showHeroSlide(state.heroIndex + 1); startHeroAuto(); });
    $$('.hero-dot').forEach((d, idx) => d.addEventListener('click', () => { showHeroSlide(idx); startHeroAuto(); }));
    $$('[data-filter-cat]').forEach((b) => b.addEventListener('click', () => selectCategory(b.dataset.filterCat, true)));

    // Quick WhatsApp buttons
    const generalWa = () => openWhatsApp(`مرحباً ${state.config.brandName}، أرغب في الاستفسار عن المنتجات وطرق الدفع والتوصيل إلى ${state.city}.`);
    $('#heroWaBtn').addEventListener('click', generalWa);
    $('#sideWaBtn').addEventListener('click', generalWa);
    $('#footerWaBtn').addEventListener('click', generalWa);
    $('#waFab').addEventListener('click', generalWa);
    $('#mNavWa').addEventListener('click', generalWa);
    $('#sideWholesaleBtn').addEventListener('click', () => selectCategory('wholesale', true));

    // Toolbar filters
    $('#filterFast').addEventListener('click', (e) => {
      state.filters.fast = !state.filters.fast;
      e.currentTarget.classList.toggle('active', state.filters.fast);
      renderProducts();
    });
    $('#filterDiscount').addEventListener('click', (e) => {
      state.filters.discount = !state.filters.discount;
      e.currentTarget.classList.toggle('active', state.filters.discount);
      renderProducts();
    });
    $('#filterBulk').addEventListener('click', (e) => {
      state.filters.bulk = !state.filters.bulk;
      e.currentTarget.classList.toggle('active', state.filters.bulk);
      renderProducts();
    });
    $('#resetFiltersBtn').addEventListener('click', resetAllFilters);
    $('#sortSelect').addEventListener('change', (e) => {
      state.filters.sort = e.target.value;
      renderProducts();
    });

    // RFQ wholesale form
    $('#rfqForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#rfqName').value.trim();
      const city = $('#rfqCity').value.trim();
      const product = $('#rfqProduct').value.trim();
      const qty = $('#rfqQty').value;
      const notes = $('#rfqNotes').value.trim();
      const msg = [
        `*طلب عرض سعر جملة — ${state.config.brandName}*`,
        `━━━━━━━━━━━━━━━━━━`,
        `• الاسم / المحل: ${name}`,
        `• المدينة: ${city}`,
        `• المنتج المطلوب: ${product}`,
        `• الكمية التقريبية: ${qty}`,
        notes ? `• ملاحظات: ${notes}` : '',
        `━━━━━━━━━━━━━━━━━━`,
        `يرجى تزويدي بأفضل سعر جملة وموعد الشحن.`
      ].filter(Boolean).join('\n');
      openWhatsApp(msg);
      showToast('تم تجهيز طلب التسعيرة لواتساب');
      e.target.reset();
      $('#rfqQty').value = '10';
    });

    // Header / Footer / Mobile drawers & modals
    const openCart = () => { renderCart(); openOverlay('#cartDrawer'); };
    const openWish = () => { renderWishlist(); openOverlay('#wishlistDrawer'); };
    const openOrders = () => { renderOrdersModal(); openOverlay('#ordersModal'); };

    $('#openCartBtn').addEventListener('click', openCart);
    $('#footerCartLink').addEventListener('click', openCart);
    $('#mNavCart').addEventListener('click', openCart);

    $('#openWishlistBtn').addEventListener('click', openWish);
    $('#footerWishLink').addEventListener('click', openWish);
    $('#mNavWish').addEventListener('click', openWish);

    $('#openOrdersBtn').addEventListener('click', openOrders);
    $('#footerOrdersLink').addEventListener('click', openOrders);


    $('#mNavHome').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    $('#mNavCatalog').addEventListener('click', () => $('#catalogSection').scrollIntoView({ behavior: 'smooth' }));

    $('#checkoutWaBtn').addEventListener('click', submitCartOrder);
    $('#copyOrderBtn').addEventListener('click', () => {
      if (!state.cart.length) return showToast('السلة فارغة');
      copyText(buildOrderMessage(`AB-${Date.now().toString().slice(-6)}`), 'تم نسخ نص الفاتورة');
    });

    // Overlays close
    $('#backdrop').addEventListener('click', closeAllOverlays);
    $$('[data-close-all]').forEach((b) => b.addEventListener('click', closeAllOverlays));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllOverlays();
    });


  }

  // ==================== Init ====================
  function init() {
    applyBranding();
    renderFlashDeals();
    renderProducts();
    updateCounters();
    renderCart();
    renderWishlist();
    bindEvents();
    startHeroAuto();
    initCountdown();

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
