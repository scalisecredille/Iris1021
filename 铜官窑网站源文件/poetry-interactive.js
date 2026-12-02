/* 诗词纹展厅：原生 JavaScript。纹饰图片由本机 Python 从照片提取。 */
// 两个展厅共用同一套交互；所有查询限定在各自展厅内。
document.querySelectorAll('.poetry-hall').forEach(hall => {

    const catalog = JSON.parse(hall.querySelector('.gallery-data').textContent);
    const photoPath = hall.dataset.photos;
    const storageKey = hall.dataset.collection;
    const layerPath = photoPath + 'extracted/';
    const refinedPath = hall.dataset.refined;
    const vesselDesign = hall.hasAttribute('data-vessel-design');
    const imagePath = path => window.tongguanImage ? window.tongguanImage(path) : path;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const status = hall.querySelector('.extraction__status');
    const scan = hall.querySelector('[data-pattern-scan]');
    const pattern = hall.querySelector('[data-extracted-pattern]');
    const saveButton = hall.querySelector('[data-save-pattern]');
    const download = hall.querySelector('[data-download]');
    const detailDialog = hall.querySelector('[data-detail-dialog]');
    const collectionDialog = hall.querySelector('[data-collection-dialog]');
    let selected = catalog[0];
    let hasExtracted = false;
    let mode = 'refined';
    let extractionRun = 0;
    let flyingInk = null;
    let saved = [];
    let storageAvailable = true;

    // 收藏仅存入当前浏览器，不上传服务器。
    try {
        const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(stored)) saved = [...new Set(stored)].filter(id => catalog.some(item => item.id === id));
    } catch {
        storageAvailable = false;
    }

    function setStep(step) {
        hall.querySelectorAll('[data-step]').forEach(item => {
            item.classList.toggle('is-current', item.dataset.step === step);
        });
    }

    function updateSaveButton() {
        const isSaved = saved.includes(selected.id);
        saveButton.querySelector('span').textContent = isSaved ? '✓ 已收藏 · 取消' : '＋ 收藏纹样';
        saveButton.setAttribute('aria-pressed', String(isSaved));
        hall.querySelectorAll('[data-collection-count]').forEach(count => count.textContent = saved.length);
    }

    function updatePattern() {
        scan.classList.toggle('is-refined', mode === 'refined');
        if (vesselDesign) {
            pattern.src = mode === 'ink' ? photoPath + selected.source : refinedPath + selected.id + '.webp';
            pattern.classList.toggle('is-gold', mode === 'gold');
            pattern.alt = selected.name + (mode === 'ink' ? '，原始照片对照' : '，AI 辅助清理的透明纹样设计版');
            download.href = pattern.src;
            download.download = selected.code + (mode === 'ink' ? '-original.webp' : '-' + mode + '.webp');
            download.querySelector('span').textContent = mode === 'ink' ? '↓ 下载原始照片' : '↓ 下载透明纹样';
            download.querySelector('small').textContent = mode === 'ink' ? 'ORIGINAL PHOTO' : 'TRANSPARENT WebP';
            return;
        }
        pattern.src = mode === 'refined' ? refinedPath + selected.id + '.webp' : window.tongguanImage(layerPath + selected.id + '-' + mode + '.webp');
        pattern.alt = selected.name + (mode === 'refined' ? '，AI 修饰设计版' : mode === 'gold' ? '，原纹饰蒙版的金色展示' : '，原照片像素纹饰');
        download.href = pattern.src;
        download.download = selected.code + '-' + mode + (mode === 'refined' ? '.webp' : '.webp');
        download.querySelector('small').textContent = mode === 'refined' ? 'TRANSPARENT WebP · 设计版' : 'ORIGINAL WebP · 原提取';
    }

    function showObject(item) {
        selected = item;
        hall.querySelector('[data-selected-code]').textContent = item.code;
        hall.querySelector('[data-selected-name]').textContent = item.name;
        const vessel = hall.querySelector('[data-selected-vessel]');
        vessel.src = imagePath(item.vessel || layerPath + item.id + '-vessel.webp');
        vessel.alt = item.name + (vesselDesign ? '，背景与托架清理展示图' : '，原照片去背景');
        const credit = hall.querySelector('[data-photo-credit]');
        if (credit) credit.textContent = item.credit ? '照片来源：' + item.credit : '';
        hall.querySelector('[data-source-link]').href = window.tongguanImage(photoPath + item.source);
        const detail = hall.querySelector('[data-detail-photo]');
        detail.src = imagePath(item.detail || layerPath + item.id + '-detail.webp');
        detail.alt = item.name + '的原始纹饰局部';
        const swatches = hall.querySelector('[data-color-swatches]');
        swatches.replaceChildren();
        item.colors.forEach(color => {
            const swatch = document.createElement('span');
            swatch.style.backgroundColor = color;
            swatch.title = '照片取色 ' + color;
            swatch.setAttribute('aria-label', '照片取色 ' + color);
            swatches.append(swatch);
        });
        updatePattern();
        updateSaveButton();
    }

    async function extract(item, button) {
        const run = ++extractionRun;
        if (flyingInk) flyingInk.remove();
        hall.querySelectorAll('[data-artifact]').forEach(card => {
            const active = card.dataset.artifact === item.id;
            card.classList.toggle('is-selected', active);
            card.classList.remove('is-extracting');
            card.setAttribute('aria-pressed', String(active));
        });
        showObject(item);
        hasExtracted = false;
        saveButton.disabled = true;
        download.hidden = true;
        pattern.hidden = true;
        scan.querySelector('.pattern-scan__empty').hidden = true;
        scan.classList.remove('is-revealing');
        scan.setAttribute('aria-busy', 'true');
        setStep('extract');
        status.textContent = '正在从' + item.name + '中分离原始纹饰…';
        button.classList.add('is-extracting');

        // 独立 WebP 纹饰层从原器位置移动到档案区；不是重新输入的文字。
        if (!reducedMotion.matches) {
            const from = button.querySelector('.artifact__stage').getBoundingClientRect();
            const to = scan.getBoundingClientRect();
            const flight = document.createElement('img');
            flight.className = 'ink-flight';
            flight.src = imagePath(vesselDesign ? refinedPath + item.id + '.webp' : layerPath + item.id + '-gold-aligned.webp');
            if (vesselDesign) flight.style.filter = 'brightness(0) saturate(100%) invert(78%) sepia(36%) saturate(558%) hue-rotate(354deg) brightness(98%)';
            flight.alt = '';
            flight.setAttribute('aria-hidden', 'true');
            Object.assign(flight.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
            document.body.append(flight);
            flyingInk = flight;
            const dx = to.left + to.width / 2 - from.left - from.width / 2;
            const dy = to.top + to.height / 2 - from.top - from.height / 2;
            const animation = flight.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 0 },
                { transform: 'translate(15px, -50px) scale(1.12)', opacity: 1, offset: .3 },
                { transform: `translate(${dx}px, ${dy}px) scale(.85)`, opacity: .15 }
            ], { duration: 1050, easing: 'cubic-bezier(.22,.65,.22,1)' });
            await animation.finished.catch(() => {});
            flight.remove();
            if (flyingInk === flight) flyingInk = null;
        }
        if (run !== extractionRun) return;
        button.classList.remove('is-extracting');
        pattern.hidden = false;
        scan.classList.add('is-revealing');
        scan.setAttribute('aria-busy', 'false');
        hasExtracted = true;
        saveButton.disabled = false;
        download.hidden = false;
        status.textContent = '已载入 ' + item.code + (vesselDesign ? '。可切换金色显纹或原照对照，收藏并下载透明纹样。' : '。修饰版可下载用于设计，也可切换原提取对照。');
        const panel = hall.querySelector('.extraction');
        if (panel.getBoundingClientRect().top > innerHeight * .55) {
            panel.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
        }
    }

    hall.querySelectorAll('[data-artifact]').forEach(button => {
        const item = catalog.find(entry => entry.id === button.dataset.artifact);
        button.addEventListener('pointermove', event => {
            const stage = button.querySelector('.artifact__stage');
            const rect = stage.getBoundingClientRect();
            stage.style.setProperty('--light-x', (event.clientX - rect.left) + 'px');
            stage.style.setProperty('--light-y', (event.clientY - rect.top) + 'px');
        });
        function discover() {
            if (!hasExtracted && scan.getAttribute('aria-busy') !== 'true') {
                setStep('discover');
                status.textContent = '发现' + item.name + '上的纹饰，点击器物提取。';
            }
        }
        button.addEventListener('pointerenter', discover);
        button.addEventListener('focus', discover);
        button.addEventListener('click', () => extract(item, button));
    });

    hall.querySelectorAll('[data-pattern-mode]').forEach(button => {
        button.addEventListener('click', () => {
            mode = button.dataset.patternMode;
            hall.querySelectorAll('[data-pattern-mode]').forEach(tab => {
                tab.setAttribute('aria-pressed', String(tab === button));
            });
            updatePattern();
        });
    });

    saveButton.addEventListener('click', () => {
        if (!hasExtracted) return;
        if (saved.includes(selected.id)) saved = saved.filter(id => id !== selected.id);
        else saved.push(selected.id);
        try {
            localStorage.setItem(storageKey, JSON.stringify(saved));
            storageAvailable = true;
        } catch {
            storageAvailable = false;
        }
        updateSaveButton();
        setStep('save');
        status.textContent = saved.includes(selected.id)
            ? (storageAvailable ? '已存入本机纹样档案，可从顶部“收藏”查看。' : '已加入本次浏览的收藏；浏览器禁止持久保存，请下载 WebP 留存。')
            : '已取消此纹样的收藏。';
    });

    function showCollection() {
        const list = hall.querySelector('[data-collection-list]');
        list.replaceChildren();
        if (!saved.length) {
            const empty = document.createElement('p');
            empty.className = 'collection-empty';
            empty.textContent = '档案尚空。探索一件器物，提取并收藏它的纹饰。';
            list.append(empty);
        }
        saved.forEach(id => {
            const item = catalog.find(entry => entry.id === id);
            const row = document.createElement('article');
            row.className = 'collection-item';
            const image = document.createElement('img');
            image.src = refinedPath + id + '.webp';
            image.alt = item.name + '纹饰';
            const copy = document.createElement('div');
            const title = document.createElement('h4');
            title.textContent = item.name;
            const code = document.createElement('p');
            code.textContent = item.code + ' · AI 修饰设计版';
            const link = document.createElement('a');
            link.href = refinedPath + id + '.webp';
            link.download = item.code + '-refined.webp';
            link.textContent = vesselDesign ? '下载透明纹样 WebP ↓' : '下载修饰版透明 WebP ↓';
            copy.append(title, code, link);
            row.append(image, copy);
            list.append(row);
        });
        collectionDialog.showModal();
    }

    hall.querySelectorAll('[data-open-collection]').forEach(button => button.addEventListener('click', showCollection));
    // 金色是同一透明纹样的显示色；导出时保留透明度并匹配显示色。
    if (vesselDesign) download.addEventListener('click', async event => {
        if (mode !== 'gold') return;
        event.preventDefault();
        const name = selected.code + '-gold.webp';
        const source = pattern.src;
        try {
            const image = new Image();
            image.crossOrigin = 'anonymous';
            image.src = source;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const context = canvas.getContext('2d');
            context.drawImage(image, 0, 0);
            context.globalCompositeOperation = 'source-in';
            context.fillStyle = '#d3b583';
            context.fillRect(0, 0, canvas.width, canvas.height);
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 1));
            if (!blob || blob.type !== 'image/webp') throw new Error('WebP export failed');
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url; link.download = name;
            document.body.append(link); link.click(); link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 30000);
        } catch {
            status.textContent = '金色导出未完成，请切换“纹样提取”下载透明 WebP。';
        }
    });
    hall.querySelector('[data-open-detail]').addEventListener('click', () => {
        setStep('detail');
        const image = hall.querySelector('[data-zoom-image]');
        image.src = imagePath(selected.detail || layerPath + selected.id + '-detail.webp');
        image.style.width = '100%';
        image.alt = selected.name + '的原始照片纹饰区域';
        hall.querySelector('[data-zoom]').value = '1';
        hall.querySelector('[data-zoom-value]').value = '1×';
        detailDialog.showModal();
        const view = hall.querySelector('.microscope-view');
        view.scrollTop = 0;
        view.scrollLeft = 0;
    });

    hall.querySelector('[data-zoom]').addEventListener('input', event => {
        const value = Number(event.target.value);
        hall.querySelector('[data-zoom-image]').style.width = (value * 100) + '%';
        hall.querySelector('[data-zoom-value]').value = value + '×';
    });

    hall.querySelectorAll('.hall-dialog').forEach(dialog => {
        dialog.querySelector('[data-close-dialog]').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', event => {
            const rect = dialog.getBoundingClientRect();
            if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
        });
    });

    showObject(selected);
});
