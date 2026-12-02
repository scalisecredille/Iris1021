/* A quiet, synthesized pentatonic pluck, activated only by user gestures. */
(() => {
    let enabled = true, volume = .22, context, master;
    const controls = [];
    try {
        enabled = localStorage.getItem('tongguan-sound') !== 'off';
        const stored = localStorage.getItem('tongguan-volume');
        if (stored !== null && Number.isFinite(Number(stored))) volume = Math.max(0, Math.min(.5, Number(stored)));
    } catch {}
    function sync() {
        controls.forEach(({toggle, slider}) => {
            toggle.setAttribute('aria-pressed', String(enabled));
            toggle.innerHTML = `<span>音效${enabled ? '开' : '关'}</span><small>SOUND ${enabled ? 'ON' : 'OFF'}</small>`;
            slider.value = String(Math.round(volume * 100));
        });
        if (master && context) master.gain.setTargetAtTime(enabled ? volume : 0, context.currentTime, .025);
    }
    window.tongguanChime = async function(index = 0) {
        if (!enabled || volume === 0) return;
        try {
            const Audio = window.AudioContext || window.webkitAudioContext;
            if (!Audio) return;
            if (!context) {
                context = new Audio();
                master = context.createGain();
                master.gain.value = volume;
                master.connect(context.destination);
            }
            if (context.state === 'suspended') await context.resume();
            if (!enabled || document.hidden || context.state !== 'running') return;
            const frequency = [261.63, 293.66, 329.63, 392, 440][index % 5];
            const now = context.currentTime;
            // Decaying harmonics suggest a softly plucked string, not a recording.
            [1, 2, 3, 4].forEach((harmonic, i) => {
                const oscillator = context.createOscillator(), envelope = context.createGain();
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(frequency * harmonic, now);
                envelope.gain.setValueAtTime(0, now);
                envelope.gain.linearRampToValueAtTime(.24 / (harmonic * harmonic), now + .008);
                envelope.gain.exponentialRampToValueAtTime(.0001, now + 1.3 - i * .15);
                oscillator.connect(envelope); envelope.connect(master);
                oscillator.start(now); oscillator.stop(now + 1.4);
                oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
            });
        } catch { /* Audio failure must never interrupt the gallery. */ }
    };
    document.querySelectorAll('.poetry-hall .hall-nav').forEach(nav => {
        const group = document.createElement('div'); group.className = 'gallery-sound';
        const toggle = document.createElement('button'); toggle.type = 'button';
        const label = document.createElement('label');
        label.innerHTML = '<span>音量<small>VOLUME</small></span>';
        const slider = document.createElement('input'); slider.type = 'range'; slider.min = '0'; slider.max = '50';
        slider.setAttribute('aria-label', '音效音量 / Sound volume'); label.append(slider);
        group.append(toggle, label); nav.append(group); controls.push({toggle, slider});
        toggle.addEventListener('click', () => {
            enabled = !enabled;
            try { localStorage.setItem('tongguan-sound', enabled ? 'on' : 'off'); } catch {}
            sync(); if (enabled) window.tongguanChime();
        });
        slider.addEventListener('input', () => {
            volume = Number(slider.value) / 100;
            try { localStorage.setItem('tongguan-volume', String(volume)); } catch {}
            sync();
        });
        slider.addEventListener('change', () => window.tongguanChime());
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && context?.state === 'running') context.suspend().catch(() => {});
    });
    sync();
})();
