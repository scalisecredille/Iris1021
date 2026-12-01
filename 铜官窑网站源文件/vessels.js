/* 滑动不触发纹样提取；键盘和触控仍保留浏览器的原生操作。 */
document.querySelectorAll('[data-vessel-browse]').forEach(controls => {
    const hall = controls.closest('.poetry-hall');
    const rail = hall.querySelector('.hall-artifacts');
    const cards = [...rail.querySelectorAll('[data-artifact]')];
    const previous = controls.querySelector('[data-vessel-scroll="-1"]');
    const next = controls.querySelector('[data-vessel-scroll="1"]');
    const range = controls.querySelector('[data-vessel-range]');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let drag = null;
    let suppressClick = false;
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    function update() {
        const max = rail.scrollWidth - rail.clientWidth;
        previous.disabled = rail.scrollLeft < 2;
        next.disabled = rail.scrollLeft >= max - 2;
        const bounds = rail.getBoundingClientRect();
        const visible = cards.filter(card => {
            const rect = card.getBoundingClientRect();
            return rect.left < bounds.right - 4 && rect.right > bounds.left + 4;
        });
        if (visible.length) range.textContent = `${cards.indexOf(visible[0]) + 1}–${cards.indexOf(visible.at(-1)) + 1} / 共 ${cards.length} 件`;
    }
    controls.querySelectorAll('[data-vessel-scroll]').forEach(button => button.addEventListener('click', () => {
        rail.scrollBy({ left: Number(button.dataset.vesselScroll) * step(), behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    }));
    rail.addEventListener('keydown', event => {
        const index = cards.indexOf(document.activeElement);
        let target;
        if (event.key === 'ArrowRight') target = Math.min(cards.length - 1, index + 1);
        if (event.key === 'ArrowLeft') target = Math.max(0, index - 1);
        if (event.key === 'Home') target = 0;
        if (event.key === 'End') target = cards.length - 1;
        if (target === undefined) return;
        event.preventDefault();
        cards[target].focus({ preventScroll: true });
        rail.scrollTo({ left: target * step(), behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    });
    rail.addEventListener('pointerdown', event => {
        suppressClick = false;
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: rail.scrollLeft, moved: false };
    });
    rail.addEventListener('pointermove', event => {
        if (!drag || event.pointerId !== drag.id) return;
        const dx = event.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(event.clientY - drag.y)) {
            drag.moved = true;
            rail.setPointerCapture(event.pointerId);
            rail.classList.add('is-dragging');
        }
        if (drag.moved) { event.preventDefault(); rail.scrollLeft = drag.left - dx; }
    });
    function endDrag(event) {
        if (!drag || event.pointerId !== drag.id) return;
        suppressClick = drag.moved;
        drag = null;
        rail.classList.remove('is-dragging');
        if (rail.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
    }
    rail.addEventListener('pointerup', endDrag);
    rail.addEventListener('pointercancel', endDrag);
    rail.addEventListener('lostpointercapture', endDrag);
    rail.addEventListener('pointerleave', event => { if (drag && !drag.moved) endDrag(event); });
    rail.addEventListener('click', event => {
        if (!suppressClick || event.detail === 0) return;
        event.preventDefault(); event.stopImmediatePropagation(); suppressClick = false;
    }, true);
    rail.addEventListener('dragstart', event => event.preventDefault());
    rail.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(rail);
    update();
});
