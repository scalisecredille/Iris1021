/* Original pentatonic ambient composition, synthesized locally without external recordings. */
(() => {
  let context, master, timer, playing = false, volume = .18, step = 0, next = 0;
  const notes = [62,69,74,76,81,76,74,69, 64,71,76,78,83,78,76,71,
    67,74,79,81,86,81,79,74, 62,69,74,76,81,78,76,69];
  try { const saved = localStorage.getItem('tongguan-music-volume'); if(saved !== null && Number.isFinite(+saved)) volume = Math.max(0,Math.min(.5,+saved)); } catch {}
  const panel = document.createElement('aside'); panel.className = 'music-player';
  panel.setAttribute('aria-label','古风背景音乐 / Ambient music');
  panel.innerHTML = '<button type="button" aria-pressed="false"><span class="music-player__disc" aria-hidden="true">♪</span><span class="music-player__title">播放古韵<small lang="en">PLAY MUSIC</small></span></button><label><span>音量<small lang="en">VOLUME</small></span><input type="range" min="0" max="50" aria-label="背景音乐音量 / Music volume"></label>';
  document.body.append(panel);
  const button = panel.querySelector('button'), title = panel.querySelector('.music-player__title'), slider = panel.querySelector('input');
  slider.value = String(volume * 100);
  function update() {
    button.setAttribute('aria-pressed',String(playing));
    title.innerHTML = playing ? '暂停古韵<small lang="en">PAUSE MUSIC</small>' : '播放古韵<small lang="en">PLAY MUSIC</small>';
  }
  function pluck(midi,time,length,gain) {
    [1,2,3,4].forEach((harmonic,i) => {
      const oscillator=context.createOscillator(), envelope=context.createGain();
      oscillator.type='sine'; oscillator.frequency.value=440*2**((midi-69)/12)*harmonic;
      envelope.gain.setValueAtTime(0,time);
      envelope.gain.linearRampToValueAtTime(gain/(harmonic*harmonic),time+.016);
      envelope.gain.exponentialRampToValueAtTime(.0001,time+length-i*.15);
      oscillator.connect(envelope); envelope.connect(master);
      oscillator.start(time); oscillator.stop(time+length);
      oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();};
    });
  }
  function schedule() {
    if(!playing || document.hidden || context.state!=='running') return;
    while(next < context.currentTime+.3) {
      pluck(notes[step%notes.length],next,3.4,.42);
      if(step%8===0) pluck([38,40,43,38][Math.floor(step/8)%4],next,5,.25);
      if(step%4===2) pluck(notes[step%notes.length]-12,next+.42,2.8,.15);
      next += [ .84,.84,1.12,.56 ][step%4]; step++;
    }
  }
  async function pause() {
    playing=false; clearInterval(timer); update();
    if(context?.state==='running') await context.suspend();
  }
  button.addEventListener('click',async()=>{
    button.disabled=true;
    try {
      if(playing) { await pause(); return; }
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) throw new Error('Audio unavailable');
      if(!context) { context=new Audio(); master=context.createGain(); master.gain.value=volume; master.connect(context.destination); }
      await context.resume(); playing=true; next=context.currentTime+.08; update(); schedule(); timer=setInterval(schedule,100);
    } catch { playing=false; update(); title.innerHTML='音乐暂不可用<small lang="en">AUDIO UNAVAILABLE</small>'; }
    finally { button.disabled=false; }
  });
  slider.addEventListener('input',()=>{ volume=+slider.value/100; if(master) master.gain.setTargetAtTime(volume,context.currentTime,.08); try{localStorage.setItem('tongguan-music-volume',String(volume));}catch{} });
  document.addEventListener('visibilitychange',()=>{if(document.hidden) pause().catch(()=>{});});
  window.addEventListener('pagehide',()=>pause().catch(()=>{}));
})();
