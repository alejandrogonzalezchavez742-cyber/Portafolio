(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const categories = ['Shows', 'Teatro', 'Festivales', 'Cine', 'Arte', 'Fotografía', 'Tecnología', 'Diseño', 'Deportes'];
  const events = [
    ['linternas','Festival de las Linternas','Festivales','2026-12-08','20:30','Parque Ibirapuera','evento-1.png','Faroles iluminan el parque en una noche de música, tradición y cultura.'],
    ['fiesta-latina','Fiesta Latina','Shows','2026-12-12','21:00','Casa de la Música','evento-2.png','Música en vivo y baile para disfrutar toda la noche.'],
    ['cine-aire-libre','Cine al aire libre','Cine','2026-12-08','20:30','Cinemateca de São Paulo','evento-3.png','Una función especial bajo las estrellas para compartir el cine.'],
    ['dia-globo','Día de vuelo en globo','Festivales','2026-12-18','06:00','Campo de Marte','evento-4.png','Una experiencia al amanecer para descubrir la ciudad desde el cielo.'],
    ['hard-rockers','Hard Rockers','Shows','2026-12-19','20:00','Audio Club','evento-5.png','Una noche de guitarras, energía y rock en vivo.'],
    ['ballet-municipal','Ballet Municipal','Arte','2026-12-20','19:30','Theatro Municipal','evento-6.png','Una puesta clásica interpretada por el Ballet Municipal.'],
    ['festival-multicolores','Festival Multicolores','Festivales','2026-12-21','16:00','Parque Villa-Lobos','evento-7.png','Un festival al aire libre con música, arte y propuestas para toda la familia.'],
    ['muestra-fotografia','Muestra de fotografía','Fotografía','2026-12-22','17:00','Centro Cultural São Paulo','evento-8.png','Imágenes y miradas contemporáneas de la ciudad.'],
    ['teatro-estrellas','Teatro bajo las estrellas','Teatro','2026-12-26','19:00','Praça Roosevelt','evento-1.png','Una obra en vivo en un escenario abierto y cercano.'],
    ['arte-vivo','Arte en movimiento','Arte','2026-12-27','15:00','Museu da Imagem e do Som','evento-2.png','Instalaciones y performances para recorrer a tu ritmo.'],
    ['ciencia-creativa','Laboratorio creativo','Tecnología','2027-01-03','14:00','Centro Cultural São Paulo','evento-3.png','Taller participativo donde se cruzan creatividad y tecnología.'],
    ['carrera-ciudad','Carrera por la ciudad','Deportes','2027-01-05','07:00','Parque Ibirapuera','evento-4.png','Una carrera recreativa para moverse y conocer nuevos rincones.'],
    ['noche-jazz','Noche de Jazz','Shows','2027-01-10','20:30','Blue Note São Paulo','evento-5.png','Una sesión íntima de jazz en vivo.'],
    ['foto-urbana','Taller de Fotografía Urbana','Fotografía','2027-01-12','10:00','Centro Cultural São Paulo','evento-8.png','Aprende a contar historias con tu cámara mientras recorres la ciudad.'],
    ['teatro-plaza','Festival de Teatro al Aire Libre','Teatro','2027-01-17','18:00','Praça Roosevelt','evento-6.png','Piezas breves y propuestas escénicas para disfrutar en comunidad.'],
    ['diseno-lab','Laboratorio de Diseño','Diseño','2027-01-24','11:00','Japan House São Paulo','evento-7.png','Un encuentro para explorar ideas, objetos y procesos de diseño.']
  ].map(([id,title,category,date,time,place,image,description]) => ({id,title,category,date,time,place,image,description}));
  const featuredIds = ['linternas','fiesta-latina','cine-aire-libre'];
  const search = $('#event-search');
  const list = $('#event-list');
  const dialog = $('#event-dialog');
  const storageKey = 'culturama-agenda-v2';
  let activeCategory = '';
  let query = '';
  let pageSize = 8;
  let highlightIndex = 0;
  let activeEvent = null;
  let toastTimer;
  let clearSearchScrollPosition = null;
  let searchScrollFrame = 0;
  let searchScrollTimer = 0;

  const imagePath = name => `./assets/img/${name}`;
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u200B-\u200D\uFEFF]/g, '').toLocaleLowerCase('es').replace(/\s+/g, ' ').trim();
  const formatDate = date => new Date(`${date}T12:00:00`).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });
  const savedEvents = () => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch { return []; }
  };
  const saveEvents = ids => localStorage.setItem(storageKey, JSON.stringify(ids));

  function notify(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function renderCategories() {
    const entries = [['', 'Todas'], ...categories.map(category => [category, category])];
    $('#category-list').innerHTML = entries.map(([value,label]) => `<button class="category-chip" type="button" data-category="${value}" aria-pressed="${value === activeCategory}">${label}</button>`).join('');
  }

  function matches(event) {
    const categoryMatch = !activeCategory || event.category === activeCategory;
    const haystack = normalize(`${event.title} ${event.category} ${event.date} ${formatDate(event.date)} ${event.place} ${event.description}`);
    const terms = query.split(' ').filter(Boolean);
    return categoryMatch && terms.every(term => haystack.includes(term));
  }

  function eventCard(event) {
    const item = document.createElement('li');
    item.className = 'event-card';
    const image = document.createElement('img');
    image.src = imagePath(event.image);
    image.alt = `${event.title}: imagen del evento`;
    image.loading = 'lazy';
    const body = document.createElement('div');
    body.className = 'event-card__body';
    const tag = document.createElement('span');
    tag.className = 'event-card__category';
    tag.textContent = event.category;
    const title = document.createElement('h3');
    title.textContent = event.title;
    const meta = document.createElement('p');
    meta.className = 'event-card__meta';
    meta.textContent = `${formatDate(event.date)} · ${event.time} · ${event.place}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'text-link';
    button.textContent = 'Ver detalles →';
    button.addEventListener('click', () => openEvent(event));
    body.append(tag, title, meta, button);
    item.append(image, body);
    return item;
  }

  function renderEvents() {
    const filtered = events.filter(matches);
    const filtering = Boolean(activeCategory || query);
    const visible = filtering ? filtered : filtered.slice(0, pageSize);
    list.replaceChildren(...visible.map(eventCard));
    $('#events-count').textContent = filtering
      ? `${filtered.length} ${filtered.length === 1 ? 'evento encontrado' : 'eventos encontrados'}`
      : `Mostrando ${visible.length} de ${events.length} eventos`;
    $('#empty-state').hidden = filtered.length > 0;
    $('#load-more-events').hidden = filtering || pageSize >= events.length;
    $('#filter-status').hidden = !filtering;
    $('#filter-status').textContent = filtering
      ? `${filtered.length} ${filtered.length === 1 ? 'evento encontrado' : 'eventos encontrados'}${activeCategory ? ` en ${activeCategory}` : ''}`
      : '';
    $('#clear-filters').hidden = !filtering;
    $('#clear-search').hidden = !search.value;
  }

  function showHighlight() {
    const event = events.find(item => item.id === featuredIds[highlightIndex]);
    $('#highlight-image').src = imagePath(event.image);
    $('#highlight-image').alt = `${event.title}: imagen del evento`;
    $('#highlight-category').textContent = event.category;
    $('#highlight-title').textContent = event.title;
    $('#highlight-description').textContent = event.description;
    $('#highlight-count').textContent = `${String(highlightIndex + 1).padStart(2,'0')} / ${String(featuredIds.length).padStart(2,'0')}`;
  }

  function renderAgenda() {
    const ids = savedEvents();
    const saved = ids.map(id => events.find(event => event.id === id)).filter(Boolean);
    $('#agenda-count').textContent = `${saved.length} ${saved.length === 1 ? 'evento guardado' : 'eventos guardados'}`;
    $('#agenda-empty').hidden = saved.length > 0;
    const agenda = $('#agenda-list');
    agenda.replaceChildren(...saved.map(event => {
      const item = eventCard(event);
      item.classList.add('event-card--agenda');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'text-link text-link--remove';
      button.textContent = 'Quitar de mi agenda';
      button.addEventListener('click', () => {
        saveEvents(savedEvents().filter(id => id !== event.id));
        renderAgenda();
        if (activeEvent?.id === event.id) updateSaveButton();
        notify('Evento quitado de tu agenda');
      });
      item.querySelector('.event-card__body').append(button);
      return item;
    }));
  }

  function updateSaveButton() {
    const isSaved = activeEvent && savedEvents().includes(activeEvent.id);
    $('#dialog-save').textContent = isSaved ? 'Quitar de mi agenda' : 'Guardar en mi agenda';
    $('#dialog-save').classList.toggle('button--saved', Boolean(isSaved));
    $('#dialog-save').setAttribute('aria-pressed', String(Boolean(isSaved)));
  }

  function openEvent(event) {
    activeEvent = event;
    $('#dialog-image').src = imagePath(event.image);
    $('#dialog-image').alt = `${event.title}: imagen del evento`;
    $('#dialog-category').textContent = event.category;
    $('#dialog-title').textContent = event.title;
    $('#dialog-meta').textContent = `${formatDate(event.date)} · ${event.time} · ${event.place}`;
    $('#dialog-description').textContent = event.description;
    updateSaveButton();
    dialog.showModal();
  }

  function clearFilters() {
    activeCategory = '';
    search.value = '';
    pageSize = 8;
    renderCategories();
    renderEvents();
  }

  function scrollToEvents() {
    const headerHeight = $('#inicio').getBoundingClientRect().height;
    const targetTop = window.scrollY + $('#eventos').getBoundingClientRect().top - headerHeight - 12;
    window.scrollTo({ top: targetTop, behavior: 'instant' });
  }

  function restoreSearchScroll(scrollPosition) {
    if (searchScrollFrame) cancelAnimationFrame(searchScrollFrame);
    searchScrollFrame = requestAnimationFrame(() => {
      window.scrollTo({ top: scrollPosition, behavior: 'instant' });
      searchScrollFrame = 0;
    });
  }

  function renderSearchResults() {
    if (searchScrollTimer) {
      clearTimeout(searchScrollTimer);
      searchScrollTimer = 0;
    }
    const nextQuery = normalize(search.value.trim());
    if (!nextQuery && search.value) search.value = '';
    $('#clear-search').hidden = !search.value;
    if (nextQuery === query) return;
    const hadQuery = Boolean(query);
    const scrollPosition = window.scrollY;
    query = nextQuery;
    pageSize = 8;
    renderEvents();
    if (query && !hadQuery) {
      searchScrollTimer = setTimeout(() => {
        searchScrollTimer = 0;
        scrollToEvents();
      }, 220);
    } else {
      restoreSearchScroll(scrollPosition);
    }
  }

  renderCategories();
  showHighlight();
  renderEvents();
  renderAgenda();

  window.addEventListener('pageshow', () => {
    if (!query && search.value) {
      search.value = '';
      $('#clear-search').hidden = true;
    }
  });

  $('#event-search-form').addEventListener('submit', event => event.preventDefault());
  search.addEventListener('input', renderSearchResults);
  document.addEventListener('keydown', event => {
    const isSpace = event.key === ' ' || event.code === 'Space' || event.key === 'Spacebar';
    if (isSpace && event.target === search && !event.isComposing) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const start = search.selectionStart;
      const end = search.selectionEnd;
      search.setRangeText(' ', start, end, 'end');
      search.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    const isDelete = event.key === 'Delete' || event.key === 'Backspace';
    if (isDelete && event.target === search && !search.value) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape' && search.value) {
      search.value = '';
      query = '';
      renderEvents();
    }
  });
  const clearSearch = $('#clear-search');
  clearSearch.addEventListener('pointerdown', event => {
    clearSearchScrollPosition = window.scrollY;
    event.preventDefault();
  });
  clearSearch.addEventListener('pointercancel', () => {
    clearSearchScrollPosition = null;
  });
  clearSearch.addEventListener('click', () => {
    const scrollPosition = clearSearchScrollPosition ?? window.scrollY;
    clearSearchScrollPosition = null;
    search.value = '';
    query = '';
    renderEvents();
    requestAnimationFrame(() => window.scrollTo({ top: scrollPosition, behavior: 'instant' }));
    search.focus();
  });
  $('#clear-filters').addEventListener('click', clearFilters);
  $('#empty-state [data-clear-filters]').addEventListener('click', clearFilters);
  $('#category-list').addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    activeCategory = button.dataset.category;
    pageSize = 8;
    renderCategories();
    renderEvents();
  });
  $('#load-more-events').addEventListener('click', () => { pageSize += 8; renderEvents(); });
  $$('[data-highlight-step]').forEach(button => button.addEventListener('click', () => {
    highlightIndex = (highlightIndex + Number(button.dataset.highlightStep) + featuredIds.length) % featuredIds.length;
    showHighlight();
  }));
  $('#highlight-view').addEventListener('click', () => openEvent(events.find(event => event.id === featuredIds[highlightIndex])));
  $('#dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  $('#dialog-save').addEventListener('click', () => {
    if (!activeEvent) return;
    const ids = savedEvents();
    if (ids.includes(activeEvent.id)) {
      saveEvents(ids.filter(id => id !== activeEvent.id));
      notify('Evento quitado de tu agenda');
    } else {
      saveEvents([...ids, activeEvent.id]);
      notify('Evento guardado en tu agenda');
    }
    updateSaveButton();
    renderAgenda();
  });
})();
