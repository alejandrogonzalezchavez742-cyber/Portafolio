"use strict";
(() => {
    function isString(value) {
        return typeof value === 'string';
    }
    function isPlaylist(value) {
        return typeof value === 'object'
            && value !== null
            && 'name' in value
            && 'tracks' in value
            && typeof value.name === 'string'
            && Array.isArray(value.tracks)
            && value.tracks.every(isString);
    }
    function readStoredArray(key, isItem) {
        const stored = localStorage.getItem(key);
        if (stored === null)
            return [];
        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed))
            throw new TypeError(`Expected an array in localStorage key "${key}".`);
        const result = [];
        for (const item of parsed) {
            if (!isItem(item))
                throw new TypeError(`Invalid item in localStorage key "${key}".`);
            result.push(item);
        }
        return result;
    }
    function requireElement(selector, root = document) {
        const element = root.querySelector(selector);
        if (!element)
            throw new Error(`Required element not found: ${selector}`);
        return element;
    }
    const cards = Array.from(document.querySelectorAll('.seccion__tarjetas > li'));
    const storageKey = 'fake-music-library-v1';
    const playlistsKey = 'fake-music-playlists-v1';
    const saved = new Set(readStoredArray(storageKey, isString));
    const playlists = readStoredArray(playlistsKey, isPlaylist);
    let activeCard = null;
    let pendingTrack = null;
    let libraryOnly = false;
    let activePlaylist = playlists[0] || null;
    let playing = false;
    let seconds = 0;
    let timer;
    const scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const player = document.createElement('section');
    player.className = 'demo-player';
    player.id = 'reproductor';
    player.setAttribute('aria-label', 'Reproductor de demostración');
    player.innerHTML = `
    <img class="demo-player__cover" id="demo-track-cover" src="" alt="">
    <div class="demo-player__track"><strong id="demo-track-title">Elige un podcast</strong><span id="demo-track-status">Vista de demostración · sin audio</span></div>
    <div class="demo-player__controls">
      <button type="button" data-player="previous" aria-label="Podcast anterior">‹</button>
      <button type="button" class="demo-player__toggle" data-player="toggle" aria-label="Reproducir o pausar">▶</button>
      <button type="button" data-player="next" aria-label="Siguiente podcast">›</button>
    </div>
    <div class="demo-player__timeline"><span id="demo-time">0:00</span><input id="demo-seek" type="range" min="0" max="1800" value="0" aria-label="Avance de demostración"><span>30:00</span></div>`;
    document.body.append(player);
    const seekInput = requireElement('#demo-seek', player);
    const searchPanel = document.createElement('form');
    searchPanel.className = 'music-search';
    searchPanel.setAttribute('role', 'search');
    searchPanel.innerHTML = '<label for="music-search-input">Buscar en Fake Music</label><input id="music-search-input" type="search" placeholder="Podcast o episodio" autocomplete="off"><button type="button" data-action="close-search" aria-label="Cerrar búsqueda">×</button>';
    requireElement('.principal').prepend(searchPanel);
    searchPanel.hidden = true;
    const playlistDialog = document.createElement('dialog');
    playlistDialog.className = 'playlist-dialog';
    playlistDialog.innerHTML = `<form id="playlist-form"><h2>Nueva playlist</h2><p id="playlist-name-help">Ponle un nombre y agrega episodios desde las tarjetas.</p><label for="playlist-name">Nombre de la playlist</label><input id="playlist-name" name="name" aria-describedby="playlist-name-help" maxlength="40" required placeholder="Por ejemplo: Para el camino"><div class="playlist-dialog__actions"><button type="button" data-action="cancel-playlist">Cancelar</button><button type="submit">Crear playlist</button></div></form>`;
    document.body.append(playlistDialog);
    const playlistPicker = document.createElement('dialog');
    playlistPicker.className = 'playlist-dialog playlist-picker';
    playlistPicker.setAttribute('aria-labelledby', 'playlist-picker-title');
    playlistPicker.innerHTML = `<form id="playlist-picker-form"><h2 id="playlist-picker-title">Guardar en una playlist</h2><p id="playlist-picker-track"></p><div class="playlist-picker__options" id="playlist-picker-options"></div><div class="playlist-dialog__actions"><button type="button" data-action="cancel-picker">Cancelar</button><button type="button" data-action="create-from-picker">＋ Nueva playlist</button><button type="submit" id="playlist-picker-submit">Agregar episodio</button></div></form>`;
    document.body.append(playlistPicker);
    const deletePlaylistDialog = document.createElement('dialog');
    deletePlaylistDialog.className = 'playlist-dialog';
    deletePlaylistDialog.setAttribute('aria-labelledby', 'delete-playlist-title');
    deletePlaylistDialog.setAttribute('aria-describedby', 'delete-playlist-copy');
    deletePlaylistDialog.innerHTML = '<form method="dialog"><h2 id="delete-playlist-title">Eliminar playlist</h2><p id="delete-playlist-copy"></p><div class="playlist-dialog__actions"><button type="submit" value="cancel">Cancelar</button><button type="submit" class="playlist-dialog__confirm-delete" value="confirm">Eliminar playlist</button></div></form>';
    document.body.append(deletePlaylistDialog);
    let pendingPlaylistDeletion = null;
    const emptyState = document.createElement('section');
    emptyState.className = 'music-empty-state';
    emptyState.setAttribute('role', 'status');
    emptyState.setAttribute('aria-live', 'polite');
    emptyState.hidden = true;
    emptyState.innerHTML = '<h2 id="music-empty-title"></h2><p id="music-empty-copy"></p><button type="button" id="music-empty-action" data-action="clear-filters">Limpiar filtros</button>';
    requireElement('.home-intro').after(emptyState);
    const playlistView = document.createElement('section');
    playlistView.className = 'playlist-view';
    playlistView.hidden = true;
    playlistView.setAttribute('aria-labelledby', 'playlist-view-title');
    playlistView.innerHTML = '<header class="playlist-view__header"><div><p class="home-intro__eyebrow">TU COLECCIÓN</p><h1 id="playlist-view-title">Mis playlists</h1><p>Todo lo que guardaste, reunido en un mismo lugar.</p></div><button type="button" class="main_crear_playlist" data-action="playlist">＋ Crear playlist</button></header><div class="playlist-view__grid"><nav class="playlist-collection" aria-label="Tus playlists"><ul></ul></nav><section class="playlist-detail" aria-live="polite"><div class="playlist-detail__content"></div></section></div>';
    emptyState.after(playlistView);
    const toast = document.createElement('div');
    toast.className = 'music-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.append(toast);
    let toastTimer;
    function announce(message) {
        toast.textContent = message;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
    }
    function titleOf(card) {
        return card.querySelector('.tarjeta__titulo')?.textContent?.trim() || 'Podcast';
    }
    function filterCards() {
        const query = requireElement('input', searchPanel).value.trim().toLocaleLowerCase('es');
        let shown = 0;
        cards.forEach(card => {
            const searchableText = [...card.querySelectorAll('.tarjeta__titulo, .tarjeta__subtitulo')]
                .map(element => element.textContent?.trim() || '').join(' ').toLocaleLowerCase('es');
            const matchesQuery = searchableText.includes(query);
            const matchesCollection = !libraryOnly || saved.has(titleOf(card));
            card.hidden = !(matchesQuery && matchesCollection);
            if (!card.hidden)
                shown += 1;
        });
        document.querySelectorAll('.principal > .seccion').forEach(section => {
            section.hidden = ![...section.querySelectorAll('.seccion__tarjetas > li')].some(card => !card.hidden);
        });
        updateShelfControls();
        emptyState.hidden = shown > 0;
        if (shown === 0) {
            requireElement('#music-empty-title').textContent = libraryOnly ? 'Tu biblioteca está vacía' : 'No encontramos episodios';
            requireElement('#music-empty-copy').textContent = libraryOnly
                ? 'Guarda un episodio con “＋ Biblioteca” y aparecerá aquí.'
                : 'Prueba con otro título o limpia los filtros para volver a explorar.';
            requireElement('#music-empty-action').textContent = libraryOnly ? 'Explorar episodios' : 'Limpiar búsqueda';
        }
    }
    function updateShelfControls() {
        requestAnimationFrame(() => {
            document.querySelectorAll('.seccion-vertical').forEach(section => {
                const shelf = section.querySelector('.seccion__tarjetas');
                const button = section.querySelector('[data-action="scroll-shelf"]');
                if (!shelf || !button)
                    return;
                button.hidden = shelf.scrollWidth <= shelf.clientWidth + 2;
                const updateLabel = () => {
                    const atEnd = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 4;
                    const title = section.querySelector('.seccion__titulo')?.textContent?.trim() || 'esta sección';
                    button.textContent = atEnd ? 'Volver al inicio' : 'Ver más';
                    button.setAttribute('aria-label', atEnd ? `Volver al inicio de ${title}` : `Ver más episodios de ${title}`);
                };
                if (!button.dataset.listening) {
                    shelf.addEventListener('scroll', updateLabel, { passive: true });
                    button.dataset.listening = 'true';
                }
                updateLabel();
            });
        });
    }
    function setCurrentNavigation(action) {
        document.querySelectorAll('.menu-lateral [data-action], .navbar [data-action]').forEach(button => {
            const current = button.dataset.action === action;
            if (current)
                button.setAttribute('aria-current', 'page');
            else
                button.removeAttribute('aria-current');
            button.closest('.menu-lateral__link, .navbar__item')?.classList.toggle('ativo', current);
        });
    }
    function setPageView(view) {
        const showingPlaylists = view === 'playlists';
        playlistView.hidden = !showingPlaylists;
        requireElement('.principal').classList.toggle('principal--playlists', showingPlaylists);
    }
    function saveLibrary() { localStorage.setItem(storageKey, JSON.stringify([...saved])); }
    function savePlaylists() { localStorage.setItem(playlistsKey, JSON.stringify(playlists)); }
    function renderPlaylistView() {
        const list = requireElement('.playlist-collection ul', playlistView);
        const detail = requireElement('.playlist-detail__content', playlistView);
        list.replaceChildren();
        detail.replaceChildren();
        playlists.forEach(playlist => {
            const item = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'playlist-collection__card';
            button.dataset.action = 'view-playlist';
            button.dataset.playlist = playlist.name;
            button.setAttribute('aria-pressed', String(activePlaylist === playlist));
            const icon = document.createElement('span');
            icon.className = 'playlist-collection__icon';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = '♫';
            const copy = document.createElement('span');
            copy.className = 'playlist-collection__copy';
            const name = document.createElement('strong');
            name.textContent = playlist.name;
            const count = document.createElement('small');
            count.textContent = `${playlist.tracks.length} ${playlist.tracks.length === 1 ? 'episodio' : 'episodios'}`;
            copy.append(name, count);
            const arrow = document.createElement('span');
            arrow.className = 'playlist-collection__arrow';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '›';
            button.append(icon, copy, arrow);
            item.append(button);
            list.append(item);
        });
        const selected = activePlaylist && playlists.includes(activePlaylist) ? activePlaylist : playlists[0];
        if (!selected) {
            const empty = document.createElement('div');
            empty.className = 'playlist-detail__empty';
            const title = document.createElement('h2');
            title.textContent = 'Todavía no tienes playlists';
            const copy = document.createElement('p');
            copy.textContent = 'Crea una playlist y guarda ahí los episodios que quieras volver a escuchar.';
            const create = document.createElement('button');
            create.type = 'button';
            create.className = 'main_crear_playlist';
            create.dataset.action = 'playlist';
            create.textContent = '＋ Crear playlist';
            empty.append(title, copy, create);
            detail.append(empty);
            return;
        }
        activePlaylist = selected;
        const heading = document.createElement('div');
        heading.className = 'playlist-detail__heading';
        const title = document.createElement('h2');
        title.textContent = selected.name;
        const count = document.createElement('p');
        count.textContent = `${selected.tracks.length} ${selected.tracks.length === 1 ? 'episodio guardado' : 'episodios guardados'}`;
        const actions = document.createElement('div');
        actions.className = 'playlist-detail__actions';
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'playlist-detail__delete';
        remove.dataset.action = 'delete-playlist';
        remove.dataset.playlist = selected.name;
        remove.setAttribute('aria-label', `Eliminar playlist ${selected.name}`);
        remove.textContent = 'Eliminar playlist';
        actions.append(count, remove);
        heading.append(title, actions);
        detail.append(heading);
        if (!selected.tracks.length) {
            const empty = document.createElement('div');
            empty.className = 'playlist-detail__empty';
            const copy = document.createElement('p');
            copy.textContent = 'Esta playlist está vacía. Explora los episodios y usa “＋ Playlist” para agregar uno.';
            const explore = document.createElement('button');
            explore.type = 'button';
            explore.className = 'playlist-detail__explore';
            explore.dataset.action = 'home';
            explore.textContent = 'Explorar episodios';
            empty.append(copy, explore);
            detail.append(empty);
            return;
        }
        const tracks = document.createElement('ul');
        tracks.className = 'playlist-detail__tracks';
        selected.tracks.forEach(trackName => {
            const source = cards.find(card => titleOf(card) === trackName);
            if (!source)
                return;
            const item = document.createElement('li');
            const cover = source.querySelector('.tarjeta__imagen');
            const image = document.createElement('img');
            image.src = cover?.currentSrc || cover?.src || '';
            image.alt = '';
            const copy = document.createElement('span');
            copy.className = 'playlist-detail__track-copy';
            const name = document.createElement('strong');
            name.textContent = trackName;
            const author = document.createElement('small');
            author.textContent = source.querySelector('.tarjeta__subtitulo')?.textContent?.trim() || 'Podcast';
            copy.append(name, author);
            const play = document.createElement('button');
            play.type = 'button';
            play.className = 'playlist-detail__play';
            play.dataset.action = 'play-playlist-track';
            play.dataset.track = trackName;
            play.setAttribute('aria-label', `Reproducir ${trackName}`);
            const playIcon = document.createElement('span');
            playIcon.setAttribute('aria-hidden', 'true');
            playIcon.textContent = '▶';
            play.append(playIcon);
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'playlist-detail__remove';
            remove.dataset.action = 'remove-playlist-track';
            remove.dataset.track = trackName;
            remove.setAttribute('aria-label', `Quitar ${trackName} de ${selected.name}`);
            remove.textContent = 'Quitar';
            item.append(image, copy, play, remove);
            tracks.append(item);
        });
        detail.append(tracks);
    }
    function renderPlaylistPicker(trackName) {
        const options = requireElement('#playlist-picker-options', playlistPicker);
        const submit = requireElement('#playlist-picker-submit', playlistPicker);
        options.replaceChildren();
        requireElement('#playlist-picker-track', playlistPicker).textContent = `Elige dónde guardar “${trackName}”.`;
        if (!playlists.length) {
            const empty = document.createElement('p');
            empty.className = 'playlist-picker__empty';
            empty.textContent = 'Todavía no tienes playlists. Crea una para guardar este episodio.';
            options.append(empty);
            submit.disabled = true;
            return;
        }
        playlists.forEach(playlist => {
            const label = document.createElement('label');
            label.className = 'playlist-picker__option';
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'playlist-choice';
            radio.value = playlist.name;
            const detail = document.createElement('span');
            const name = document.createElement('strong');
            const count = document.createElement('small');
            name.textContent = playlist.name;
            count.textContent = `${playlist.tracks.length} episodios${playlist.tracks.includes(trackName) ? ' · ya está guardado' : ''}`;
            detail.append(name, count);
            label.append(radio, detail);
            options.append(label);
            radio.addEventListener('change', updatePickerSubmit);
        });
        updatePickerSubmit();
    }
    function updatePickerSubmit() {
        const selectedName = playlistPicker.querySelector('input[name="playlist-choice"]:checked')?.value;
        const selected = playlists.find(playlist => playlist.name === selectedName);
        const submit = requireElement('#playlist-picker-submit', playlistPicker);
        submit.disabled = !selected;
        if (!selected) {
            submit.textContent = 'Elige una playlist';
            return;
        }
        const alreadyAdded = pendingTrack !== null && selected.tracks.includes(pendingTrack);
        submit.textContent = alreadyAdded ? 'Quitar episodio' : 'Agregar episodio';
    }
    function updateCardActions() {
        cards.forEach(card => {
            const name = titleOf(card);
            const save = requireElement('[data-action="save"]', card);
            const add = requireElement('[data-action="add-playlist"]', card);
            const inPlaylist = Boolean(activePlaylist?.tracks.includes(name));
            save.textContent = saved.has(name) ? '✓ En biblioteca' : '＋ Biblioteca';
            save.setAttribute('aria-pressed', String(saved.has(name)));
            save.setAttribute('aria-label', `${saved.has(name) ? 'Quitar de' : 'Guardar en'} mi biblioteca: ${name}`);
            add.textContent = '＋ Playlist';
            add.removeAttribute('aria-pressed');
            add.setAttribute('aria-label', `Elegir playlist para ${name}`);
            add.setAttribute('aria-haspopup', 'dialog');
        });
    }
    function renderPlaylists() {
        updateCardActions();
        renderPlaylistView();
    }
    function selectCard(card) {
        activeCard = card;
        seconds = 0;
        const cover = card.querySelector('.tarjeta__imagen');
        const playerCover = requireElement('#demo-track-cover');
        playerCover.src = cover?.currentSrc || cover?.src || '';
        playerCover.alt = cover?.alt ? `Portada: ${cover.alt}` : `Portada de ${titleOf(card)}`;
        requireElement('#demo-track-title').textContent = titleOf(card);
        requireElement('#demo-track-status').textContent = 'Vista de demostración · sin audio';
        requireElement('#demo-seek').value = '0';
        requireElement('#demo-time').textContent = '0:00';
        player.classList.add('has-track');
        document.body.classList.add('has-player');
    }
    function setPlaying(next) {
        if (!activeCard)
            selectCard(cards[0]);
        playing = next;
        const toggle = requireElement('.demo-player__toggle', player);
        toggle.textContent = playing ? 'Ⅱ' : '▶';
        toggle.setAttribute('aria-label', playing ? 'Pausar demostración' : 'Reanudar demostración');
        requireElement('#demo-track-status').textContent = playing ? 'Demo · progreso visual, sin audio' : 'Vista de demostración · sin audio';
        clearInterval(timer);
        if (playing)
            timer = window.setInterval(() => {
                seconds = (seconds + 1) % 1801;
                requireElement('#demo-seek').value = String(seconds);
                requireElement('#demo-time').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
            }, 1000);
    }
    cards.forEach(card => {
        const name = titleOf(card);
        if (!card.closest('.seccion-horizontal')) {
            card.querySelectorAll('img').forEach(image => {
                image.loading = 'lazy';
                image.decoding = 'async';
            });
        }
        const actions = document.createElement('div');
        actions.className = 'card-actions';
        const save = document.createElement('button');
        save.type = 'button';
        save.className = 'tarjeta__guardar';
        save.dataset.action = 'save';
        save.setAttribute('aria-label', `${saved.has(name) ? 'Quitar de' : 'Guardar en'} mi biblioteca: ${name}`);
        save.setAttribute('aria-pressed', String(saved.has(name)));
        save.textContent = saved.has(name) ? '✓ En biblioteca' : '＋ Biblioteca';
        const addToPlaylist = document.createElement('button');
        addToPlaylist.type = 'button';
        addToPlaylist.className = 'tarjeta__playlist';
        addToPlaylist.dataset.action = 'add-playlist';
        addToPlaylist.setAttribute('aria-label', `Elegir playlist para ${name}`);
        addToPlaylist.setAttribute('aria-haspopup', 'dialog');
        addToPlaylist.textContent = '＋ Playlist';
        actions.append(save, addToPlaylist);
        card.append(actions);
    });
    renderPlaylists();
    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element))
            return;
        const clicked = event.target;
        const actionButton = clicked.closest('[data-action]');
        if (actionButton) {
            const action = actionButton.dataset.action;
            if (action === 'home') {
                setPageView('home');
                libraryOnly = false;
                searchPanel.hidden = true;
                requireElement('input', searchPanel).value = '';
                renderPlaylists();
                filterCards();
                setCurrentNavigation('home');
                window.scrollTo({ top: 0, behavior: scrollBehavior });
            }
            else if (action === 'search') {
                setPageView('search');
                libraryOnly = false;
                renderPlaylists();
                filterCards();
                searchPanel.hidden = false;
                requireElement('input', searchPanel).focus();
                setCurrentNavigation('search');
                searchPanel.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
            }
            else if (action === 'close-search') {
                searchPanel.hidden = true;
                requireElement('input', searchPanel).value = '';
                filterCards();
            }
            else if (action === 'clear-filters') {
                setPageView('search');
                libraryOnly = false;
                searchPanel.hidden = false;
                requireElement('input', searchPanel).value = '';
                filterCards();
                setCurrentNavigation('search');
                requireElement('input', searchPanel).focus();
            }
            else if (action === 'scroll-shelf') {
                const shelf = actionButton.closest('.seccion-vertical')?.querySelector('.seccion__tarjetas');
                if (!shelf)
                    return;
                const atEnd = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 4;
                shelf.scrollBy({ left: atEnd ? -shelf.scrollLeft : shelf.clientWidth * .82, behavior: scrollBehavior });
            }
            else if (action === 'library') {
                setPageView('library');
                libraryOnly = true;
                searchPanel.hidden = true;
                requireElement('input', searchPanel).value = '';
                renderPlaylists();
                filterCards();
                requireElement('.principal').scrollIntoView({ behavior: scrollBehavior });
                setCurrentNavigation('library');
            }
            else if (action === 'my-playlists') {
                setPageView('playlists');
                libraryOnly = false;
                searchPanel.hidden = true;
                requireElement('input', searchPanel).value = '';
                renderPlaylists();
                setCurrentNavigation('my-playlists');
                window.scrollTo({ top: 0, behavior: scrollBehavior });
            }
            else if (action === 'playlist') {
                playlistDialog.showModal();
                requireElement('input', playlistDialog).focus();
            }
            else if (action === 'cancel-playlist') {
                playlistDialog.close();
                pendingTrack = null;
            }
            else if (action === 'cancel-picker') {
                playlistPicker.close();
                pendingTrack = null;
            }
            else if (action === 'create-from-picker') {
                playlistPicker.close();
                playlistDialog.showModal();
                requireElement('input', playlistDialog).focus();
            }
            else if (action === 'view-playlist') {
                activePlaylist = playlists.find(playlist => playlist.name === actionButton.dataset.playlist) || playlists[0] || null;
                renderPlaylists();
                if (window.matchMedia('(max-width: 1023px)').matches) {
                    requireElement('.playlist-detail', playlistView).scrollIntoView({ behavior: scrollBehavior, block: 'start' });
                }
            }
            else if (action === 'delete-playlist') {
                pendingPlaylistDeletion = playlists.find(playlist => playlist.name === actionButton.dataset.playlist) || null;
                if (!pendingPlaylistDeletion)
                    return;
                requireElement('#delete-playlist-copy', deletePlaylistDialog).textContent = `¿Eliminar la playlist “${pendingPlaylistDeletion.name}”? Esta acción no se puede deshacer.`;
                deletePlaylistDialog.showModal();
                requireElement('button[value="cancel"]', deletePlaylistDialog).focus();
            }
            else if (action === 'play-playlist-track') {
                const track = cards.find(card => titleOf(card) === actionButton.dataset.track);
                if (track) {
                    selectCard(track);
                    setPlaying(true);
                }
            }
            else if (action === 'remove-playlist-track') {
                const trackName = actionButton.dataset.track;
                if (!activePlaylist || !trackName)
                    return;
                const trackIndex = activePlaylist.tracks.indexOf(trackName);
                if (trackIndex !== -1) {
                    const [removed] = activePlaylist.tracks.splice(trackIndex, 1);
                    savePlaylists();
                    renderPlaylists();
                    announce(`${removed} quitado de “${activePlaylist.name}”.`);
                }
            }
            else if (action === 'add-playlist') {
                event.preventDefault();
                event.stopPropagation();
                const card = actionButton.closest('li');
                if (!card)
                    return;
                pendingTrack = titleOf(card);
                renderPlaylistPicker(pendingTrack);
                playlistPicker.showModal();
                (playlistPicker.querySelector('input[type="radio"]')
                    || requireElement('[data-action="create-from-picker"]', playlistPicker)).focus();
            }
            else if (action === 'save') {
                event.preventDefault();
                event.stopPropagation();
                const card = actionButton.closest('li');
                if (!card)
                    return;
                const name = titleOf(card);
                if (saved.has(name))
                    saved.delete(name);
                else
                    saved.add(name);
                saveLibrary();
                actionButton.textContent = saved.has(name) ? '✓ En biblioteca' : '＋ Biblioteca';
                actionButton.setAttribute('aria-pressed', String(saved.has(name)));
                actionButton.setAttribute('aria-label', `${saved.has(name) ? 'Quitar de' : 'Guardar en'} mi biblioteca: ${name}`);
                announce(saved.has(name) ? 'Guardado en tu biblioteca' : 'Quitado de tu biblioteca');
                if (libraryOnly)
                    filterCards();
            }
            return;
        }
        const playButton = clicked.closest('.tarjeta__boton');
        const card = clicked.closest('.seccion__tarjetas > li');
        if (playButton || (card && clicked.closest('a'))) {
            event.preventDefault();
            const targetCard = card || playButton?.closest('li');
            if (!targetCard)
                return;
            if (activeCard === targetCard && playing)
                setPlaying(false);
            else {
                selectCard(targetCard);
                setPlaying(true);
            }
        }
    });
    searchPanel.addEventListener('submit', event => event.preventDefault());
    requireElement('form', playlistDialog).addEventListener('submit', event => {
        event.preventDefault();
        const name = requireElement('input', playlistDialog).value.trim();
        if (!name)
            return;
        const existing = playlists.find(playlist => playlist.name.toLocaleLowerCase('es') === name.toLocaleLowerCase('es'));
        if (existing) {
            announce('Ya existe una playlist con ese nombre.');
            return;
        }
        const playlist = { name, tracks: [] };
        if (pendingTrack)
            playlist.tracks.push(pendingTrack);
        playlists.push(playlist);
        activePlaylist = playlist;
        libraryOnly = false;
        savePlaylists();
        renderPlaylists();
        filterCards();
        playlistDialog.close();
        requireElement('form', playlistDialog).reset();
        announce(pendingTrack ? `Playlist “${name}” creada y episodio agregado.` : `Playlist “${name}” creada.`);
        pendingTrack = null;
    });
    requireElement('form', playlistPicker).addEventListener('submit', event => {
        event.preventDefault();
        const selectedName = playlistPicker.querySelector('input[name="playlist-choice"]:checked')?.value;
        const playlist = playlists.find(item => item.name === selectedName);
        if (!playlist || !pendingTrack)
            return;
        const trackIndex = playlist.tracks.indexOf(pendingTrack);
        if (trackIndex === -1) {
            playlist.tracks.push(pendingTrack);
            announce(`Episodio agregado a “${playlist.name}”.`);
        }
        else {
            playlist.tracks.splice(trackIndex, 1);
            announce(`Episodio quitado de “${playlist.name}”.`);
        }
        activePlaylist = playlist;
        libraryOnly = false;
        savePlaylists();
        renderPlaylists();
        filterCards();
        playlistPicker.close();
        pendingTrack = null;
    });
    requireElement('form', deletePlaylistDialog).addEventListener('submit', event => {
        event.preventDefault();
        const playlist = pendingPlaylistDeletion;
        if (event.submitter instanceof HTMLButtonElement && event.submitter.value === 'confirm' && playlist) {
            const playlistIndex = playlists.indexOf(playlist);
            if (playlistIndex !== -1) {
                playlists.splice(playlistIndex, 1);
                if (activePlaylist === playlist) {
                    activePlaylist = playlists[playlistIndex] || playlists[playlistIndex - 1] || null;
                }
                savePlaylists();
                renderPlaylists();
                announce(`Playlist “${playlist.name}” eliminada.`);
            }
        }
        pendingPlaylistDeletion = null;
        deletePlaylistDialog.close();
    });
    deletePlaylistDialog.addEventListener('cancel', () => { pendingPlaylistDeletion = null; });
    requireElement('input', searchPanel).addEventListener('input', () => { libraryOnly = false; filterCards(); });
    window.addEventListener('resize', updateShelfControls);
    updateShelfControls();
    player.addEventListener('click', (event) => {
        if (!(event.target instanceof Element))
            return;
        const control = event.target.closest('[data-player]');
        if (!control)
            return;
        if (control.dataset.player === 'toggle')
            setPlaying(!playing);
        if (control.dataset.player === 'next' || control.dataset.player === 'previous') {
            const current = activeCard ? cards.indexOf(activeCard) : -1;
            const delta = control.dataset.player === 'next' ? 1 : -1;
            selectCard(cards[(current + delta + cards.length) % cards.length]);
            setPlaying(true);
        }
    });
    seekInput.addEventListener('input', () => {
        seconds = Number(seekInput.value);
        requireElement('#demo-time').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    });
})();
