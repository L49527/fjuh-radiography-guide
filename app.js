// Offline image review workbench. Exam data and projections live in exams/.
(function () {
  const el = (id) => document.getElementById(id);
  const App = window.XrayApp;
  const viewLabels = new Map(Array.from(el('viewSelect').options, opt => [opt.value, opt.text]));
  const defaultLayers = ['白模', '肌肉', '骨肺'];
  let W = 1, H = 1;
  const EACH_MS = 10_000;

  const film = el('filmImg');
  let shown = film; // decoded film behind the overlay: the main film, or the companion in far-joint chapters
  const overlay = el('overlayCanvas');
  const ink = overlay.getContext('2d', { willReadFrequently: true });
  const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const copy = makeCanvas(W, H);
  const full = copy.getContext('2d');
  const noise = makeCanvas(W, H);
  const grain = noise.getContext('2d');
  const lens = el('detailCanvas').getContext('2d');
  const zoom = el('zoomCanvas').getContext('2d');

  // High-contrast diagnostic overlay palette on dark PACS film
  const mint = '#72f8e0';
  const amber = '#ffbf59';
  const red = '#ff795f';
  const navy = '#061924';
  const white = '#f3fbff';
  const state = {
    examId: null,
    index: 0,
    value: 0,
    layer: 0,
    rib: 1,
    choice: 0,
    pristine: false,
    raw: false,
    playing: false,
    mode: '',
    ms: 0,
    lastIndex: -1,
    visited: new Set(),
  };

  const PROGRESS_KEY = 'xray-progress-v1';
  const TTS_KEY = 'xray-tts';
  const CC_KEY = 'xray-cc';
  const VOL_KEY = 'xray-vol';
  const MUTED_KEY = 'xray-muted';
  const SPEED_LIST = [0.75, 1.0, 1.25, 1.5];
  let guided = true;
  let guidedSpeed = 1.0;
  let ccEnabled = (() => {
    try { return localStorage.getItem(CC_KEY) !== '0'; } catch (e) { return true; }
  })();
  let ttsEnabled = (() => {
    try { return localStorage.getItem(TTS_KEY) !== '0'; } catch (e) { return true; }
  })();
  let volume = (() => {
    try {
      const v = parseFloat(localStorage.getItem(VOL_KEY));
      return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1;
    } catch (e) { return 1; }
  })();
  let muted = (() => {
    try { return localStorage.getItem(MUTED_KEY) === '1'; } catch (e) { return false; }
  })();
  let speechDone = true;
  let speechToken = 0;
  let spokenTopicKey = '';
  let finishTimer = 0;

  // Shared HTMLAudioElement for offline pre-generated neural TTS MP3s
  const playerAudio = el('chapterAudio');
  playerAudio.volume = volume;
  playerAudio.muted = muted;
  let loadedAudioSrc = '';
  let chapterSec = 0;
  let idleTimer = 0;
  let flashTimer = 0;
  let isScrubbing = false;
  let chapterMetas = [];
  let totalDuration = 0;
  let chapterOffsets = [];
  let comparisonReady = false;
  let audioRequest = 0;
  // Time the audio clock has stood still while the lesson is playing.
  const stall = { sec: -1, ms: 0, at: 0, retried: '' };
  let drawerOpener = null;
  let scrubWasPlaying = false;

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function hasExamVoice(examId) {
    const entry = window.XraySubtitles?.[examId];
    return !!entry && App.exams[examId]?.topics.every(t => entry[t.id]?.audio && entry[t.id]?.cues?.length);
  }

  function buildFallbackCues(t, dur) {
    const parts = t.lines ? t.lines.flatMap((beat,i)=>[].concat(beat).map(text=>({text,phase:['bad','fix','pass'][i]}))) : [
      { phase: 'bad', text: (t.question || '').trim() },
      { phase: 'fix', text: (t.action || '').trim() },
      { phase: 'pass', text: (t.check || '').trim() },
    ].filter(p => p.text);
    if (!parts.length) return [];
    const totalLen = parts.reduce((sum, p) => sum + p.text.length, 0) || 1;
    let cursor = 0.1;
    const usable = Math.max(1, dur - 0.35);
    return parts.map(p => {
      const span = usable * (p.text.length / totalLen);
      const cue = { start: +cursor.toFixed(3), end: +(cursor + span).toFixed(3), phase: p.phase, text: p.text };
      cursor += span;
      return cue;
    });
  }

  function getChapterMeta(examId, t) {
    const sub = window.XraySubtitles?.[examId]?.[t.id];
    if (t.pairRoi && !comparisonReady) {
      const duration = sub?.duration || EACH_MS / 1000;
      const lines = t.roi.map((area,i) => ({
        phase:['bad','fix','pass'][i],
        start:i * duration / 3,
        end:(i+1) * duration / 3,
        text:(i === 0 ? '配對片未載入。先看本片的' : i === 1 ? '接著觀察' : '最後回看') + area[3] + '。',
      }));
      return {hasAudio:false,unavailable:true,missingPair:true,audio:'',duration,cues:lines};
    }
    if (sub && sub.audio && Array.isArray(sub.cues) && sub.cues.length && sub.duration > 0) {
      return {
        hasAudio: true,
        audio: sub.audio,
        duration: sub.duration,
        cues: sub.cues,
      };
    }
    const dur = t.draftSeconds || EACH_MS / 1000;
    return {
      hasAudio: false,
      audio: '',
      duration: dur,
      cues: buildFallbackCues(t, dur),
    };
  }

  function rebuildChapterSchedule() {
    chapterMetas = topics.map(t => getChapterMeta(state.examId, t));
    chapterOffsets = [];
    let acc = 0;
    for (const m of chapterMetas) {
      chapterOffsets.push(acc);
      acc += m.duration;
    }
    totalDuration = acc;
    buildTimeline();
    buildDrawer();
  }

  function setControlsActive() {
    document.body.dataset.controlsIdle = 'false';
    clearTimeout(idleTimer);
    if (guided && state.playing && !isScrubbing && el('chaptersDrawer')?.hidden) {
      idleTimer = setTimeout(() => {
        if (guided && state.playing && !isScrubbing && el('chaptersDrawer')?.hidden) {
          document.body.dataset.controlsIdle = 'true';
        }
      }, 3000);
    }
  }

  function flashIcon(kind) {
    const box = el('playerFlash');
    if (!box) return;
    box.innerHTML = kind === 'play'
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z" fill="currentColor"/></svg>';
    box.classList.remove('is-show');
    void box.offsetWidth;
    box.classList.add('is-show');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => box.classList.remove('is-show'), 520);
  }

  function pauseAudio() {
    audioRequest++;
    try { playerAudio.pause(); } catch (e) {}
  }

  // A missing offline file must leave the same timed lesson and captions
  // available, without slowing down the next chapter or leaking old audio.
  function markAudioUnavailable(meta) {
    if (!meta?.hasAudio || meta !== chapterMetas[state.index] || meta.audio !== loadedAudioSrc) return;
    meta.hasAudio = false;
    meta.unavailable = true;
    pauseAudio();
    loadedAudioSrc = '';
    start = performance.now() - chapterSec * 1000 / guidedSpeed;
    syncGuidedUi();
  }
  playerAudio.addEventListener('error', () => {
    if (playerAudio.error && playerAudio.getAttribute('src') === loadedAudioSrc) {
      markAudioUnavailable(chapterMetas[state.index]);
    }
  });
  // Headphones, media keys or system sleep can pause the audio outside the
  // player. The lesson stops and resumes with it, never running on in silence.
  playerAudio.addEventListener('pause', () => {
    if (!guided || !state.playing || state.mode !== 'all') return;
    if (!playerAudio.paused || playerAudio.ended || !chapterMetas[state.index]?.hasAudio) return;
    pause();
  });
  playerAudio.addEventListener('play', () => {
    if (!guided || state.playing || playerAudio.paused) return;
    if (document.querySelector('dialog[open]')) pauseAudio();
    else play('all');
  });

  // The audio clock drives the lesson, so a silent stall would hold it forever.
  // Reload the chapter once where it stopped, then continue with captions.
  function recoverStalledAudio(meta, sec, now) {
    // Capped frames keep a slow render or a hidden tab from counting as a stall.
    const step = Math.min(250, Math.max(0, now - stall.at));
    stall.at = now;
    if (sec !== stall.sec) {
      stall.sec = sec;
      stall.ms = 0;
      return;
    }
    stall.ms += step;
    // Give a file that is still downloading longer than one ready to play.
    if (stall.ms < (playerAudio.readyState >= 3 ? 3000 : 10000)) return;
    stall.ms = 0;
    const again = stall.retried !== meta.audio;
    console.warn('Narration stalled: ' + meta.audio + ' at ' + sec.toFixed(2) + (again ? ', reloading' : ', captions only'));
    if (!again) {
      markAudioUnavailable(meta);
      return;
    }
    stall.retried = meta.audio;
    loadedAudioSrc = '';
    loadChapterAudio(state.index, sec);
    playChapterAudio();
  }

  function playChapterAudio() {
    stall.ms = 0;
    const meta = chapterMetas[state.index];
    const token = ++audioRequest;
    // Paint the first line with the opening frame. The exported tracks have
    // a 120 ms lead-in, shorter than the first render on a software GPU.
    updateSubtitleDisplay(state.index,chapterSec);
    playerAudio.play().catch(error => {
      if (token !== audioRequest || !state.playing || !guided) return;
      if (error.name === 'NotAllowedError') {
        pause();
        el('playerBigPlay').querySelector('span').textContent = '點擊繼續';
      } else {
        markAudioUnavailable(meta);
      }
    });
  }

  function loadChapterAudio(idx, startSec = 0) {
    const meta = chapterMetas[idx];
    if (!meta || !meta.hasAudio) {
      pauseAudio();
      loadedAudioSrc = '';
      if (playerAudio.hasAttribute('src')) {
        playerAudio.removeAttribute('src');
        playerAudio.load();
      }
      return false;
    }
    if (loadedAudioSrc !== meta.audio) {
      audioRequest++;
      if (stall.retried !== meta.audio) stall.retried = '';
      playerAudio.src = meta.audio;
      loadedAudioSrc = meta.audio;
      playerAudio.load();
    }
    playerAudio.playbackRate = guidedSpeed;
    playerAudio.volume = volume;
    playerAudio.muted = muted;
    try {
      playerAudio.currentTime = Math.max(0, Math.min(meta.duration - 0.05, startSec));
    } catch (e) {
      playerAudio.addEventListener('loadedmetadata', () => {
        if (meta !== chapterMetas[state.index] || meta.audio !== loadedAudioSrc) return;
        try {
          playerAudio.currentTime = Math.max(0, Math.min(playerAudio.duration || meta.duration, startSec));
        } catch (err) {}
      }, { once: true });
    }
    return true;
  }

  function cueIndex(meta, sec) {
    let i = 0;
    while (i + 1 < meta.cues.length && sec >= meta.cues[i+1].start - .05) i++;
    return i;
  }

  function updateSubtitleDisplay(idx, sec) {
    const wrap = el('subtitleOverlay');
    const txt = el('subtitleText');
    if (!wrap || !txt) return;
    if (!guided || !ready) {
      wrap.hidden = true;
      return;
    }
    const meta = chapterMetas[idx];
    if (!meta || !meta.cues.length) {
      wrap.hidden = true;
      return;
    }
    const index = cueIndex(meta,sec);
    const cue = meta.cues[index];
    if (!cue) { wrap.hidden = true; return; }
    setBeatHighlight(cue.phase);
    const opening = index === 0 && state.playing && cue.start <= .2;
    if (ccEnabled && cue.text && (opening || sec >= cue.start - .05) && sec <= cue.end + .14) {
      if (txt.textContent !== cue.text) txt.textContent = cue.text;
      wrap.hidden = false;
    } else {
      wrap.hidden = true;
    }
  }

  function buildTimeline() {
    const segWrap = el('timelineSegments');
    if (!segWrap) return;
    segWrap.replaceChildren();
    chapterMetas.forEach((m, i) => {
      const seg = document.createElement('div');
      seg.className = 'tl-seg';
      seg.style.flex = String(m.duration) + ' 1 0';
      seg.dataset.index = String(i);
      const fill = document.createElement('div');
      fill.className = 'tl-seg-fill';
      seg.append(fill);
      segWrap.append(seg);
    });
    updateTimelineUi(state.index, chapterSec);
  }

  function updateTimelineUi(idx, sec) {
    const segWrap = el('timelineSegments');
    const thumb = el('timelineThumb');
    const timeEl = el('timecode');
    if (!segWrap || !chapterMetas.length) return;
    const clampedSec = Math.max(0, Math.min(chapterMetas[idx]?.duration || 0, sec));
    const fills = segWrap.querySelectorAll('.tl-seg-fill');
    fills.forEach((f, i) => {
      if (i < idx) f.style.width = '100%';
      else if (i > idx) f.style.width = '0%';
      else {
        const d = chapterMetas[i].duration || 1;
        f.style.width = Math.min(100, Math.max(0, (clampedSec / d) * 100)) + '%';
      }
    });
    const absSec = (chapterOffsets[idx] || 0) + clampedSec;
    const pct = totalDuration > 0 ? Math.min(100, Math.max(0, (absSec / totalDuration) * 100)) : 0;
    if (thumb) thumb.style.left = pct + '%';
    if (timeEl) timeEl.textContent = fmtTime(absSec) + ' / ' + fmtTime(totalDuration);
    const tl = el('chapterTimeline');
    if (tl) {
      tl.setAttribute('aria-valuenow', String(Math.round(pct)));
      tl.setAttribute('aria-valuetext', fmtTime(absSec) + ' / ' + fmtTime(totalDuration) + '　' + topics[idx].name);
    }
  }

  function resolveTimelinePoint(clientX) {
    const tl = el('chapterTimeline');
    if (!tl || !totalDuration) return { idx: 0, sec: 0, pct: 0 };
    const r = tl.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
    return { ...locateTime(pct * totalDuration), pct };
  }

  function locateTime(target) {
    let idx = 0;
    for (let i = 0; i < chapterOffsets.length; i++) {
      if (target >= chapterOffsets[i]) idx = i;
    }
    const sec = Math.max(0, Math.min(chapterMetas[idx].duration - 0.05, target - chapterOffsets[idx]));
    return { idx, sec };
  }

  function seekAbsolute(target) {
    const {idx,sec} = locateTime(target);
    seekToChapter(idx,sec,state.playing);
  }

  function buildDrawer() {
    const chWrap = el('drawerChapterList');
    if (!chWrap) return;
    chWrap.replaceChildren();
    topics.forEach((t, i) => {
      const m = chapterMetas[i];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'drawer-chapter-item' + (i === state.index ? ' is-active' : '');
      b.dataset.index = String(i);
      b.innerHTML =
        '<span class="drawer-ch-num">' + num(i) + '</span>' +
        '<span>' + t.name + '</span>' +
        '<span class="drawer-ch-dur">' + fmtTime(m?.duration || 10) + '</span>';
      b.onclick = () => {
        setDrawerOpen(false);
        seekToChapter(i, 0, true);
      };
      chWrap.append(b);
    });
  }

  function syncDrawerActive() {
    const chWrap = el('drawerChapterList');
    if (!chWrap) return;
    chWrap.querySelectorAll('.drawer-chapter-item').forEach((b) => {
      const idx = +b.dataset.index;
      b.classList.toggle('is-active', idx === state.index);
      b.classList.toggle('is-visited', state.visited.has(idx));
    });
  }

  function setDrawerOpen(open) {
    const drawer = el('chaptersDrawer');
    const backdrop = el('chaptersBackdrop');
    if (!drawer || !backdrop) return;
    const wasOpen = !drawer.hidden;
    if (open && !wasOpen) drawerOpener = document.activeElement;
    drawer.hidden = !open;
    backdrop.hidden = !open;
    document.body.dataset.drawerOpen = open ? 'true' : 'false';
    for (const id of ['shell','playerTopbar','guidedBar','playerCredit']) el(id).inert = open;
    el('chaptersToggle')?.setAttribute('aria-expanded', String(open));
    if (open) {
      if (state.playing) pause();
      clearTimeout(flashTimer);
      el('playerFlash')?.classList.remove('is-show');
      buildDrawer();
      el('chaptersClose').focus({preventScroll:true});
      el('drawerChapterList').querySelector('.is-active')?.scrollIntoView({block:'nearest'});
    } else if (wasOpen) {
      drawerOpener?.focus({preventScroll:true});
      drawerOpener = null;
    }
    setControlsActive();
  }

  // Multiple captions may share a demonstration phase. Follow the actual
  // cue boundaries, including on seek, so the lens does not show the next
  // structure while the previous one is still being described.
  function applyChapterTime(t, meta, sec) {
    const x = Math.min(1, Math.max(0, sec / meta.duration));
    const beat = cueIndex(meta,sec);
    // A phase may hold one or more sentences. Switch marks when the phase changes.
    const phases = ['bad','fix','pass'];
    const [, fixAt, passAt] = phases.map(p => meta.cues.find(c => c.phase === p)?.start);
    const split = fixAt != null && passAt != null;
    const phase = phases.indexOf(meta.cues[beat]?.phase);
    let u = Math.min(1, Math.max(0, (x - .14) / .58));
    state.motion = undefined;
    if (t.corrections && meta.cues.length) {
      const cue = meta.cues[beat];
      setVal(phase * 50);
      const action = meta.cues.find(c=>c.phase===cue.phase && c.actionStart != null);
      const said = meta.cues.filter(c=>c.phase===cue.phase);
      const spoken = t.motionFirst ? said[0] : t.motionSec ? said.at(-1) : cue; // the last sentence says how to correct
      const comma = spoken.text.indexOf('，');
      const draftDelay = exam.captionDraft && !meta.hasAudio && comma>0
        ? Math.min(Math.max(0,spoken.end-spoken.start-t.motionSec-.15),(spoken.end-spoken.start)*(comma+1)/spoken.text.length) : 0;
      const onset = action?.actionStart ?? (spoken.start + draftDelay);
      // Use audio time for the pose as well as the caption, even after a seek.
      const dur = t.motionSec || .65;
      const fraction = Math.max(0, Math.min(1, (sec-onset)/dur));
      state.motion = phase > 0 ? Math.round(fraction*100)/100 : 0;
    } else if (split && exam.model === 'standing-knee') {
      // Move during the correction cue while keeping landmarks on caption boundaries.
      state.motion = phase;
      setVal(100 * Math.max(0,Math.min(1,(sec-fixAt)/(passAt-fixAt))));
    } else if (split && ['tspine','calcaneus','merchant'].includes(exam.model) && t.motionSec) {
      setVal(phase * 50);
      // Two opposite faults: criterion first, then one correction in each later phase.
      // Hold the fault until the spoken correction when the clip marks where it starts.
      const at = p => meta.cues.find(c => c.phase === p && c.actionStart != null)?.actionStart ??
        // Two sentences in one phase: the first names the fault, the last says how to correct it.
        (exam.model === 'merchant' ? meta.cues.filter(c => c.phase === p).at(-1).start : p === 'fix' ? fixAt : passAt);
      const start = t.move2 ? [fixAt,at('fix'),at('pass')][phase] : t.startPhase === 1 ? at('fix') : at('pass');
      state.motion = t.move2 && !phase ? 1 : Math.max(0,Math.min(1,(sec-start)/t.motionSec));
    } else if (split && t.motionSec) {
      // One fault: hold it for two phases, then correct it in the last one.
      setVal(phase * 50);
      state.motion = phase === 2 ? Math.round(Math.max(0,Math.min(1,(sec-passAt)/t.motionSec))*100)/100 : 0;
    } else if (split && (jointVideo() || ['tspine','lspine','calcaneus','merchant'].includes(exam.model))) {
      const a = fixAt - .05, b = passAt - .05;
      u = sec < a ? .24*sec/a : sec < b ? .25+.49*(sec-a)/(b-a) : .75+.25*Math.min(1,(sec-b)/1.2);
      setVal(100*u);
    } else if (split) {
      // Torso lessons hold the fault, move with the correction, then rest.
      const v = Math.min(1, Math.max(0, (sec - fixAt + .05) / (passAt - fixAt)));
      setVal(50 - 50 * Math.cos(v * Math.PI));
    } else {
      setVal(50 - 50 * Math.cos(u * Math.PI));
    }
    if (t.trackRibs) {
      const rCount = t.ribMax || 10;
      state.rib = Math.min(rCount, 1 + Math.floor(x * (rCount + 1)));
    }
    if (exam.panel && split) {
      // The first spoken comparison names both directions within a single cue.
      const intro = t.id === 'flat_foot_lateral_load' && phase === 1 && sec < (meta.cues[beat].start+meta.cues[beat].end)/2 && beat === 1;
      setVal(intro ? 0 : phase*50);
      if (!t.corrections && exam.archAt) {
        state.motion = currentPanel().lower ? exam.archAt(t,meta,sec) : 0;
      }
    }
    if (split && (t.roi?.length === 3 || t.demo === 'tract')) setVal(phase * 50);
    if (t.roi?.length === 2) state.choice = (split ? phase === 2 : x >= .7) ? 1 : 0;
    return x;
  }

  function seekToChapter(idx, sec = 0, autoStart = state.playing) {
    if (!ready || !topics[idx]) return;
    const clampedIdx = Math.max(0, Math.min(topics.length - 1, idx));
    const meta = chapterMetas[clampedIdx];
    const clampedSec = Math.max(0, Math.min((meta?.duration || 10) - 0.05, sec));
    chapterSec = clampedSec;
    const needLoad = state.index !== clampedIdx;
    cancelSpeech();
    if (needLoad) {
      spokenTopicKey = '';
      load(clampedIdx);
    }
    if (!needLoad && autoStart) saveExamProgress();
    applyChapterTime(topics[state.index], meta, clampedSec);
    refresh();
    state.lastIndex = state.index;
    updateTimelineUi(state.index, clampedSec);
    updateSubtitleDisplay(state.index, clampedSec);
    syncDrawerActive();
    if (guided) {
      const hasAud = loadChapterAudio(state.index, clampedSec);
      state.mode = 'all';
      state.ms = clampedSec * 1000 / guidedSpeed;
      if (autoStart) {
        state.playing = true;
        start = performance.now() - state.ms;
        if (hasAud) {
          playChapterAudio();
        } else {
          spokenTopicKey = '';
          speakTopic(topics[state.index]);
        }
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(tick);
      } else {
        pauseAudio();
        state.playing = false;
        cancelAnimationFrame(frame);
      }
      syncGuidedUi();
      setControlsActive();
    }
  }

  function loadProgressMap() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (e) { return {}; }
  }
  const progressStore = loadProgressMap();

  function saveExamProgress(keepBookmark = false) {
    if (!state.examId) return;
    progressStore[state.examId] = {
      visited: [...state.visited],
      lastIndex: keepBookmark ? (progressStore[state.examId]?.lastIndex || 0) : state.index,
      updatedAt: Date.now(),
    };
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progressStore)); } catch (e) {}
  }

  function getLatestProgress() {
    let best = null;
    for (const [examId, entry] of Object.entries(progressStore)) {
      if (!App.exams[examId] || !entry || typeof entry !== 'object') continue;
      const updatedAt = Number(entry.updatedAt) || 0;
      const lastIndex = Math.max(0, Number(entry.lastIndex) || 0);
      const visitedCount = Array.isArray(entry.visited) ? entry.visited.length : 0;
      if (!visitedCount && !lastIndex) continue;
      if (!best || updatedAt > best.updatedAt || (updatedAt === best.updatedAt && visitedCount > best.visitedCount)) {
        best = { examId, lastIndex, visitedCount, updatedAt };
      }
    }
    return best;
  }

  function updateResumeChip() {
    const chip = el('resumeChip');
    const btn = el('resumeBtn');
    if (!chip || !btn) return;
    const saved = progressStore[state.examId];
    const idx = saved?.lastIndex || 0;
    const canResume = ready && idx > 0 && idx < topics.length && state.index !== idx;
    el('drawerResume').hidden = !canResume;
    if (canResume) el('drawerResume').textContent = '從第 ' + num(idx) + ' 章繼續';
    if (canResume && !guided) {
      btn.textContent = '從第 ' + num(idx) + ' 項繼續';
      chip.hidden = false;
    } else {
      chip.hidden = true;
    }
  }

  function cancelSpeech() {
    speechToken++;
    clearTimeout(finishTimer);
    finishTimer = 0;
    speechDone = true;
    try { window.speechSynthesis?.cancel(); } catch (e) {}
  }

  function speakTopic(t) {
    // Skip browser speechSynthesis if this chapter has pre-generated neural MP3 audio
    const meta = chapterMetas[state.index];
    if (exam?.captionDraft || meta?.hasAudio || meta?.unavailable) {
      speechDone = true;
      return;
    }
    if (!guided || !state.playing || muted || volume === 0 || !ttsEnabled || !t || !('speechSynthesis' in window)) {
      speechDone = true;
      return;
    }
    const key = state.examId + ':' + t.id;
    if (spokenTopicKey === key) return;
    spokenTopicKey = key;
    cancelSpeech();
    const myToken = speechToken;
    speechDone = false;
    try {
      const text = meta.cues.map(c => c.text).join(' ');
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-TW';
      utter.rate = Math.min(1.5, Math.max(0.7, guidedSpeed));
      utter.volume = volume;
      const voices = (window.speechSynthesis.getVoices() || []).filter(v => v.localService);
      const zh = voices.find(v => /zh[-_]tw/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang));
      if (!zh) { speechDone = true; return; }
      utter.voice = zh;
      utter.onend = () => { if (speechToken === myToken) speechDone = true; };
      utter.onerror = () => { if (speechToken === myToken) speechDone = true; };
      window.speechSynthesis.speak(utter);
      finishTimer = setTimeout(() => { if (speechToken === myToken) cancelSpeech(); }, 30000);
    } catch (e) {
      speechDone = true;
    }
  }

  function syncGuidedUi() {
    document.body.dataset.guided = guided ? 'true' : 'false';
    document.body.dataset.playing = state.playing ? 'true' : 'false';
    const bar = el('guidedBar');
    if (bar) bar.hidden = !guided;
    const t = topics[state.index];
    el('playerExamTitle').textContent = exam ? exam.title + ' ' + exam.en : App.getItem(state.examId)?.title || '';
    if (el('playerChapterTitle') && t) {
      el('playerChapterTitle').textContent = num(state.index) + ' ' + t.name;
    }
    if (el('playerAudioBadge')) {
      const unavailable = chapterMetas[state.index]?.unavailable;
      el('playerAudioBadge').hidden = !exam?.captionDraft && !unavailable && !hasExamVoice(state.examId);
      el('playerAudioBadge').textContent = exam?.captionDraft && !hasExamVoice(state.examId) ? '字幕審稿' : chapterMetas[state.index]?.missingPair
        ? '配對片未載入' : unavailable ? '本章旁白未載入' : '離線旁白';
      el('playerAudioBadge').classList.toggle('is-missing',!!unavailable);
    }
    const playLabel = chapterSec > .1 ? '繼續播放' : '開始播放';
    el('playerBigPlay').querySelector('span').textContent = playLabel;
    el('playerBigPlay').setAttribute('aria-label',playLabel);
    el('playerBigPlay').tabIndex = state.playing ? -1 : 0;
    el('guidedStep').textContent = topics.length ? num(state.index) + ' / ' + String(topics.length).padStart(2, '0') : '';
    const playBtn = el('guidedPlayPause');
    if (playBtn) {
      playBtn.setAttribute('aria-label', state.playing ? '暫停' : '播放');
      playBtn.title = state.playing ? '暫停 (Space)' : '播放 (Space)';
    }
    el('guidedPrev').disabled = state.index === 0;
    el('guidedNext').disabled = state.index >= topics.length - 1;
    const ccBtn = el('ccToggle');
    if (ccBtn) {
      ccBtn.classList.toggle('is-on', ccEnabled);
      ccBtn.setAttribute('aria-pressed', String(ccEnabled));
    }
    const muteBtn = el('muteToggle');
    if (muteBtn) {
      muteBtn.setAttribute('aria-pressed', String(muted || volume === 0));
    }
    const volSlider = el('volumeSlider');
    if (volSlider) {
      volSlider.value = String(muted ? 0 : Math.round(volume * 100));
      syncSlider(volSlider);
    }
    const fsBtn = el('fullscreenToggle');
    if (fsBtn) {
      fsBtn.setAttribute('aria-pressed', String(!!document.fullscreenElement));
    }
    el('ttsToggle').textContent = ttsEnabled ? '語音：開' : '語音：關';
    el('ttsToggle').setAttribute('aria-pressed', String(ttsEnabled));
    el('speedToggle').textContent = guidedSpeed.toFixed(guidedSpeed === 1.25 || guidedSpeed === 0.75 ? 2 : 1) + '×';
    syncDrawerActive();
    updateResumeChip();
    if (!guided) el('subtitleOverlay').hidden = true;
  }

  function setBeatHighlight(phase) {
    const checkEl = el('checkNote');
    const actionEl = el('actionNote');
    const phaseEl = el('guidedPhase');
    if (!checkEl || !actionEl || !phaseEl) return;
    checkEl.classList.toggle('is-active', guided && phase === 'bad');
    actionEl.classList.toggle('is-active', guided && (phase === 'fix' || phase === 'pass'));
    const t = topics[state.index];
    const index = phase === 'bad' ? 0 : phase === 'fix' ? 1 : 2;
    const inspect = t?.mode === 'inspect';
    const names = t?.corrections || (inspect ? (t.roi?.length === 3 ? t.roi.map(a => a[3]) : ['辨認位置','對照觀察','重點核對'])
      : t?.filter ? ['模擬效果','比較細節','回看原片'] : ['示範問題','調整中','確認結果']);
    if (phaseEl.textContent !== names[index]) {
      phaseEl.className = 'vc-phase' + (inspect ? ' is-inspect' : index === 1 ? ' is-fix' : index === 2 ? ' is-pass' : '');
      phaseEl.textContent = names[index];
    }
  }

  function findNextExamId() {
    const available = App.catalog.filter(c => App.exams[c.id]);
    const pos = available.findIndex(c => c.id === state.examId);
    if (pos === -1 || available.length < 2) return null;
    return available[(pos + 1) % available.length].id;
  }

  function openCompletion() {
    stop();
    const nextId = findNextExamId();
    const nextItem = nextId ? App.getItem(nextId) : null;
    el('completeTitle').textContent = '「' + (exam?.title || '') + '」播放結束';
    el('completeSummary').textContent = '本課共 ' + topics.length + ' 章。' +
      (nextItem ? '可一鍵接續「' + nextItem.title + ' ' + nextItem.shortTitle + '」。' : '');
    const nextBtn = el('nextExamBtn');
    nextBtn.hidden = !nextItem;
    if (nextItem) {
      nextBtn.textContent = '繼續：' + nextItem.title + ' →';
      nextBtn.onclick = () => {
        el('completeDialog').close();
        navigate(nextItem.id, 0).then(() => {
          if (guided && ready && state.examId === nextItem.id) enterGuidedMode(0);
        });
      };
    }
    el('completeDialog').showModal();
  }

  function jointVideo() {
    return guided && ['pelvis','left-hip','right-hip','right-knee','standing-knee','right-ankle','right-foot','left-elbow','right-shoulder','right-forearm','right-humerus','left-hand','left-wrist','right-wrist'].includes(exam?.model);
  }

  // The film player and the dark workbench share one neutral charcoal, so the stage never changes colour within a lesson.
  function stageBackground() {
    return guided || currentTheme() === 'dark' ? 0x0a0b0d : 0xe6f0f4;
  }

  function enterGuidedMode(startIndex = 0, autoStart = true) {
    if (!ready || !topics.length) return;
    // Manual layer, angle, original-film and lens choices belong to the workbench.
    // The guided view must match the narration even when the topic is unchanged.
    if (!guided) {
      stop();
      model?.hide();
      load(startIndex);
    }
    guided = true;
    state.raw = state.pristine = false;
    model?.setTheme(stageBackground());
    spokenTopicKey = '';
    setControlsActive();
    seekToChapter(startIndex, 0, autoStart);
  }

  function exitGuidedMode() {
    guided = false;
    spokenTopicKey = '';
    setDrawerOpen(false);
    pauseAudio();
    cancelSpeech();
    setBeatHighlight('');
    stop();
    document.body.dataset.controlsIdle = 'false';
    syncGuidedUi();
    model?.setTheme(stageBackground());
    refresh();
    el('runAllBtn').focus({preventScroll:true});
  }

  let exam = null;
  let topics = [];
  let requestId = 0;
  let lastLesson = { id: App.defaultExamId, index: 0 };
  const visits = new Map();
  let frame = 0;
  let start = 0;
  let failed = false;
  let ready = false;
  let model = null;
  let failureReason = "";

  const num = (i) => String(i + 1).padStart(2, '0');
  const refLink = (key) => {
    const r = exam.references[key];
    return r ? '<a target="_blank" rel="noopener noreferrer" href="' + r[1] + '">' + r[0] + '</a>' : '';
  };

  // --- Range slider progress CSS variables ---
  function syncSlider(input) {
    if (!input) return;
    const min = input.min !== '' ? input.min : '0';
    const max = input.max !== '' ? input.max : '100';
    input.style.setProperty('--attr-min', min);
    input.style.setProperty('--attr-max', max);
    input.style.setProperty('--control-value', input.value);
  }

  // --- Theme toggle (light clinical default / darkroom Slate) ---
  function currentTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(mode, persist) {
    const next = mode === 'dark' ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = next;
    document.documentElement.dataset.theme = next;
    const text = el('themeText');
    if (text) text.textContent = next === 'dark' ? '明亮臨床' : '暗房深色';
    if (persist) {
      try { localStorage.setItem('xray-color-scheme', next); } catch (e) {}
    }
    if (model) model.setTheme(stageBackground());
  }

  el('themeToggle').onclick = () => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
  };
  applyTheme(currentTheme(), false);

  // --- 2D Drawing Primitives (overlay canvas isolated from immutable filmImg) ---
  function stroke(path, color = mint, width = 3, dashes = [], fill = '') {
    ink.save();
    ink.beginPath();
    const shape = typeof path === 'string' ? new Path2D(path) : path;
    ink.lineCap = 'round';
    ink.lineJoin = 'round';
    ink.setLineDash(dashes);
    if (fill) {
      ink.fillStyle = fill;
      ink.fill(shape);
    }
    const strong = jointVideo();
    if (strong) width *= 1.35;
    ink.lineWidth = width + (strong ? 7 : 2);
    ink.strokeStyle = strong ? '#02060b' : '#041c2c9c';
    ink.stroke(shape);
    ink.lineWidth = width;
    ink.strokeStyle = color;
    ink.stroke(shape);
    ink.restore();
  }

  function circle(x, y, r, color = mint, width = 3, fill = '') {
    const p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    stroke(p, color, width, [], fill);
  }

  function rect(x, y, w, h, color, width = 3, dashes = []) {
    const p = new Path2D();
    p.rect(x, y, w, h);
    stroke(p, color, width, dashes);
  }

  function drawLabel(x, y, text, fg = white, bg = navy, size = 20) {
    ink.save();
    if (jointVideo()) {
      if (size === 49) size = 57;
      if (bg === navy) bg = '#01050b';
    }
    ink.font = 'bold ' + size + 'px system-ui, "Noto Sans TC", sans-serif';
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    const w = ink.measureText(text).width + 16;
    ink.fillStyle = bg;
    ink.fillRect(x - w / 2, y - size * 0.8, w, size * 1.6);
    ink.fillStyle = fg;
    ink.fillText(text, x, y);
    ink.restore();
  }

  function makeNoise() {
    // Deterministic grayscale texture for qualitative exposure/noise demo only.
    let seed = 233644;
    const im = grain.createImageData(W, H);
    const next = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) >>> 16) / 65535;
    for (let i = 0; i < im.data.length; i += 4) {
      const n = (next() + next() + next() - 1.5) * 150 + 128;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = n;
      im.data[i + 3] = 255;
    }
    grain.putImageData(im, 0, 0);
  }

  function effect(t, u, choice) {
    const f = 1 - u;
    ink.clearRect(0, 0, W, H);
    const area = t.roi ? t.roi[choice] : null;

    if (t.filter === 'motion' && f > 0.001) {
      ink.save();
      for (let i = 0; i < 17; i++) {
        const d = (i - 8) * 0.8 * f;
        ink.globalAlpha = 1 / (i + 1);
        ink.drawImage(shown, d, d * 0.57);
      }
      ink.restore();
    }
    if (t.filter === 'noise' && f > 0.001) {
      ink.save();
      ink.globalAlpha = f * 0.30;
      ink.drawImage(noise, 0, 0);
      ink.restore();
    }
    if (area) {
      const [x, y, size] = area;
      if (t.filter && !state.raw && !state.pristine) {
        full.clearRect(0, 0, W, H);
        full.drawImage(shown, 0, 0);
        full.drawImage(overlay, 0, 0);
      }
      lens.imageSmoothingEnabled = true;
      lens.clearRect(0, 0, 600, 600);
      const paired = t.pairRoi && comparisonReady;
      const [lx, ly, span] = paired ? t.pairRoi[choice] : area;
      const src = paired ? el('otherFilm') : t.filter && !state.pristine && !state.raw ? copy : shown;
      if (t.drawDetail && !state.raw) {
        t.drawDetail(lens, choice, {
          current:shown,
          other:comparisonReady ? el('otherFilm') : null,
          extra:comparisonReady && !el('extraFigure').hidden ? el('extraFilm') : null,
        });
      }
      else lens.drawImage(src, lx - span/2, ly - span/2, span, span, 0, 0, 600, 600);
      if (t.roiLandmarks) {
        return exam.drawProjection({t, choice, W, H, stroke, circle, drawLabel, mint, navy});
      }
      const weight = Math.max(1, Math.max(W,H)/900);
      rect(x - size / 2, y - size / 2, size, size, mint, 2.7*weight, [11*weight, 5*weight]);
      const corner = 14*weight;
      if (t.nameFilmRoi) {
        const name = area[3];
        const font = Math.min(W * .05, Math.max(W,H) * .026);
        const halfLabel = Math.min(W / 2, font * (name.length / 2 + .6));
        const tx = Math.max(halfLabel,Math.min(W-halfLabel,x));
        const edge = y - size / 2;
        const above = edge > font * 3;
        const start = above ? edge : Math.min(H-font,y+size/2);
        const ty = above ? start-font*1.5 : Math.min(H-font,start+font*1.5);
        stroke('M'+tx+' '+start+'V'+ty,mint,2.2*weight);
        drawLabel(tx,ty,name,mint,navy,font);
      }
      for (const i of [-1, 1]) {
        for (const j of [-1, 1]) {
          const a = x + (i * size) / 2;
          const b = y + (j * size) / 2;
          stroke('M' + (a - i * corner) + ' ' + b + 'H' + a + 'V' + (b - j * corner), mint, 4*weight);
        }
      }
      return;
    }

    return exam.drawProjection({
      t, u, atEnd: u === 1, motion: guided ? state.motion : undefined, ink, W, H, stroke, circle, rect, drawLabel,
      mint, amber, red, navy, white,
    });
  }

  function currentPanel() {
    return exam.panel?.(topics[state.index],state.value<25?0:state.value<75?1:2);
  }
  function defaultView() {
    return currentPanel()?.view || topics[state.index].view;
  }

  // Credit what is on screen: the film, a second film drawn in the left window, and the 3D model.
  function syncCredit(t) {
    const pair = exam.comparison;
    const main = App.filmCredit(shown === film ? exam.filmSrc : (exam.films?.[t.film] || pair).src) || exam.filmCredit;
    const second = comparisonReady && (t.pairRoi || t.drawDetail) &&
      (t.drawDetail && pair.extra?.label === t.detailTitle ? pair.extra : pair);
    const credits = new Set([main, ...(second ? [App.filmCredit(second.src) || exam.filmCredit] : [])]);
    // Two credits must fit a phone. Author and licence stay, the host site is in the full list.
    el('playerFilmCredit').textContent = credits.size > 1 ? [...credits].join('；').replaceAll(' · Wikimedia Commons', '') : main;
    // A case number makes the pair too long for one line on small screens, so the bar gets a second one.
    document.body.toggleAttribute('data-credit-wrap', credits.size > 1 && el('playerFilmCredit').textContent.length > 60);
    const torso = !el('torsoCredit').hidden;
    const models = [
      torso && exam.model !== 'cspine' && 'Quaternius CC0',
      torso && 'Z-Anatomy／BodyParts3D © DBCLS CC BY-SA 4.0',
      (!torso || !el('abdomenCredit').hidden) && 'BodyParts3D © DBCLS CC BY 4.0',
    ].filter(Boolean);
    el('playerModelCredit').textContent = '　3D ' + models.join('、');
  }

  function redrawFilm() {
    const t = topics[state.index];
    syncCredit(t);
    const roi = t.roi ? state.choice : 0;
    const result = effect(t, state.value / 100, roi);
    updateStatusBadge(t, result);
    overlay.hidden = state.raw;
    el('rawBtn').setAttribute('aria-pressed', String(state.raw));
    el('markedBtn').setAttribute('aria-pressed', String(!state.raw));
    el('filmKey').textContent = state.raw ? '參考原片 · 示意已關閉' : t.key;
    el('filmNote').textContent = state.raw ? (exam.rawNote || '只供對照，原始檢查資料不完整。') : '底片固定，疊圖不代表實際投照結果。';
    const landmark = (exam.model==='left-hand' || exam.model.endsWith('-wrist') || exam.model==='right-shoulder') && !state.raw && t.marks?.[state.value<25?0:state.value<75?1:2][0][0];
    if (landmark) el('filmKey').textContent = '目前圈示 · '+landmark;
    el('playerRightLabel').textContent = (t.handStart != null ? '固定參考片 · ' : '') + (shown === film ? exam.filmTitle || exam.en : (exam.films?.[t.film] || exam.comparison).filmTitle) + (landmark ? ' · '+landmark : '');
    if (t.roi) {
      const paired = t.pairRoi && comparisonReady;
      const missing = t.pairRoi && !paired;
      el('roiSelect').value = String(roi);
      const detailStep = t.detailSteps?.[roi];
      if (detailStep) {
        el('checkText').textContent = detailStep.check;
        el('actionText').textContent = detailStep.action;
      }
      el('lensName').textContent = t.roi[roi][3];
      const hasPaired = !!t.filter;
      el('pairedBtn').hidden = !hasPaired;
      el('pairedBtn').disabled = state.raw;
      el('pairedBtn').setAttribute('aria-pressed', String(state.pristine || state.raw));
      el('pairedBtn').textContent = state.pristine && !state.raw ? '回到示意' : '對照原片';
      if (cspineBoneView(t)) {
        el('leftTitle').textContent = '3D 骨模';
        el('playerLeftLabel').textContent = el('leftCaption').textContent = t.motionView || exam.modelCaption;
        if (el('zoomDialog').open) fillZoom();
        return;
      }
      el('leftTitle').textContent = t.drawDetail && !state.raw ? t.detailTitle : paired ? exam.comparison.other + '局部' : state.raw || state.pristine ? '原片局部' : '局部放大';
      el('playerLeftLabel').textContent = (missing ? '缺配對片，僅顯示本片' : el('leftTitle').textContent) + ' · ' + t.roi[roi][3];
      el('leftCaption').hidden = !!t.drawDetail && !state.raw;
      el('leftCaption').textContent = missing ? '配對片未載入，目前只放大本片。' : t.left;
      if (missing) el('filmKey').textContent = '配對不可用，僅顯示本片';
    } else {
      el('playerLeftLabel').textContent = t.id === 'klat_posterior' && guided ?
        (state.motion === 1 ? '兩髁後緣重疊' : state.motion > 0 ? t.corrections[state.value/50].split(' → ').pop() :
          ['側位 · 兩髁後緣','腓骨頭被蓋住太多','腓骨頭露出太多'][state.value/50]) :
        t.motionView ? t.motionView :
        t.corrections ? '方向示意 · ' + t.corrections[state.value / 50].split(' → ').pop() :
        exam.model === 'left-hand' ? (t.handStart===t.handTarget ? '左手 · 骨模示意' : '旋轉示意 · '+(state.value<25?t.badLabel:state.value<75?t.adjustLabel:t.passLabel)) :
        exam.model === 'right-wrist' ? '右腕骨模中立 · 偏移看原片' : exam.model === 'left-wrist' ? '左腕骨模 · 未配準' : exam.model === 'right-shoulder' ? '肩骨模原姿勢 · 旋轉看原片' :
        exam.id === 'elbow_lateral' ? '骨模伸肘 · 原片屈肘' :
        exam.model === 'left-elbow' ? '左肘骨模 · 伸肘' :
        ['tspine','lspine'].includes(exam.model) ? '臥位骨模 · 未配準' :
        exam.model === 'calcaneus' ? '右足骨模 · 未配準' :
        exam.model === 'merchant' ? t.left :
        exam.model === 'right-forearm' ? '右前臂骨模 · 未配準' :
        exam.model === 'right-humerus' ? '右肱骨骨模 · 未配準' :
        exam.model === 'pelvis' ? '骨盆骨模 · 未配準' :
        exam.model === 'left-hip' ? '左髖骨模 · 未配準' :
        exam.model === 'right-hip' ? '右髖骨模 · 未配準' :
        exam.id === 'knee_lateral' ? '骨模伸膝 · 原片屈膝' :
        exam.model === 'right-knee' ? '右膝骨模 · 伸膝' :
        exam.model === 'right-ankle' ? '右踝骨模 · 未配準' :
        exam.model === 'right-foot' ? '右足骨模 · 未配準' :
        t.trackRibs ? '3D 觀察 · 第 ' + state.rib + ' 肋' : '3D 觀察';
    }
    if (!t.roi && t.correctionView) el('playerLeftLabel').textContent = '修正視角 · ' + t.correctionView;
    const panel=currentPanel();
    if (panel) {
      const frame=film.parentElement;
      frame.style.setProperty('--panel-ratio',W/panel.height);
      frame.style.setProperty('--panel-height',100*H/panel.height+'%');
      frame.style.setProperty('--panel-top',-100*panel.top/panel.height+'%');
      el('playerRightLabel').textContent=panel.label;
      el('playerLeftLabel').textContent=panel.lower
        ? (guided && state.motion<1 ? '足弓下降中' : '低足弓')+' · 趾端向左 · 示意'
        : panel.modelLabel;
      el('filmTitle').textContent=panel.label;
      document.body.dataset.modelOnly=String(panel.solo);
    }
    if (el('zoomDialog').open) fillZoom();
  }

  function fillZoom() {
    zoom.clearRect(0, 0, W, H);
    zoom.drawImage(shown, 0, 0);
    if (!state.raw) zoom.drawImage(overlay, 0, 0);
    el('zoomName').textContent = exam.en + ' · ' + topics[state.index].name + (state.raw ? ' · 原片' : ' · 教學示意');
    el('zoomToggleBtn').textContent = state.raw ? '顯示示意' : '查看原片';
  }

  function fitZoom() {
    const box = el('zoomSurface');
    const mag = el('magnify');
    syncSlider(mag);
    const factor = +mag.value / 100;
    const size = Math.min(Math.max(120, box.clientWidth - 20) / W, Math.max(120, box.clientHeight - 20) / H) * factor;
    const c = el('zoomCanvas');
    const old = c.getBoundingClientRect();
    const fx = old.width > box.clientWidth ? (box.scrollLeft + box.clientWidth / 2) / old.width : 0.5;
    const fy = old.height > box.clientHeight ? (box.scrollTop + box.clientHeight / 2) / old.height : 0.5;
    c.style.width = (W * size) + 'px';
    c.style.height = (H * size) + 'px';
    box.scrollLeft = W * size * fx - box.clientWidth / 2;
    box.scrollTop = H * size * fy - box.clientHeight / 2;
    el('zoomTimes').textContent = factor.toFixed(1) + '×';
  }


  // The slider is animation progress, never a clinical cutoff or quality score.
  function updateStatusBadge(t, result) {
    let kind, label;
    if (state.raw) {
      kind = 'inspect';
      label = '原片對照 · 示意已關閉';
    } else if (result) {
      ({ kind, label } = result);
    } else if (t.mode === 'inspect') {
      kind = 'inspect';
      label = '觀察項目 · 依序查看';
    } else if (state.value === 0) {
      kind = 'bad';
      label = t.badLabel;
    } else if (state.value === 100) {
      kind = 'pass';
      label = t.passLabel;
    } else {
      kind = 'progress';
      label = t.adjustLabel || '調整中';
    }
    el('statusBadge').className = 'status-badge is-' + kind;
    el('statusText').textContent = label;
  }

  const prefersReducedMotion = () =>
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loadAutoPlayPref() {
    try {
      const saved = localStorage.getItem('xray-autoplay');
      if (saved === '1') return true;
      if (saved === '0') return false;
    } catch (e) {}
    return !prefersReducedMotion();
  }

  let autoPlayOnClick = loadAutoPlayPref();

  function syncAutoPlayToggle() {
    const btn = el('autoPlayToggle');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(autoPlayOnClick));
    btn.title = autoPlayOnClick
      ? '點選左側評估項目時自動播放本項示範（點擊可關閉）'
      : '點選左側評估項目時維持靜態 0%（點擊可開啟自動播放）';
  }

  const autoPlayBtn = el('autoPlayToggle');
  if (autoPlayBtn) {
    autoPlayBtn.onclick = () => {
      autoPlayOnClick = !autoPlayOnClick;
      try { localStorage.setItem('xray-autoplay', autoPlayOnClick ? '1' : '0'); } catch (e) {}
      syncAutoPlayToggle();
      if (!autoPlayOnClick && state.mode === 'one' && state.playing) pause();
    };
    syncAutoPlayToggle();
  }

  // --- Build Grouped Left Rail, Mobile Select, Printable Overview ---
  const menuList = el('menuList');
  const topicSelect = el('topicSelect');
  const overviewRows = el('overviewRows');

  function buildMenu() {
    menuList.replaceChildren();
    topicSelect.replaceChildren();
    overviewRows.replaceChildren();

    const groups = exam.groups || [{ id: 'all', label: '評估項目' }];
    for (const g of groups) {
      const lbl = document.createElement('div');
      lbl.className = 'menu-group-label';
      lbl.textContent = g.label;
      menuList.append(lbl);

      topics.forEach((t, i) => {
        if (exam.groups && t.group !== g.id) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'menu-item';
        b.dataset.index = String(i);
        b.title = t.en;
        b.innerHTML =
          '<span class="menu-num">' + num(i) + '</span>' +
          '<span class="menu-label">' + t.name + '</span>' +
          '<span class="menu-dot" aria-hidden="true"></span>';
        b.onclick = () => choose(i, { autoPlay: true });
        menuList.append(b);
      });
    }

    topics.forEach((t, i) => {
      topicSelect.add(new Option(num(i) + ' / ' + topics.length + '　' + t.name, String(i)));
      const row = overviewRows.insertRow();
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.className = 'link-btn';
      jump.textContent = num(i) + '  ' + t.name;
      jump.onclick = () => { el('overviewDialog').close(); choose(i); };
      row.insertCell().append(jump);
      row.insertCell().textContent = t.check;
      row.insertCell().textContent = t.action;
    });

    const refKeys = exam.allRefKeys || Object.keys(exam.references);
    el('printRefs').innerHTML = '教學依據　' + refKeys.map(refLink).filter(Boolean).join(' · ');
  }

  // --- Interactive Region Selector (2D SVG Body Map + Subgroup Detail) ---
  let selectedRegionGroup = null;
  let selectedSubgroup = '';
  let regionEventsWired = false;

  const SUBGROUP_LABELS = {
    cspine: 'Cervical Spine',
    tspine: 'Thoracic Spine',
    lspine: 'Lumbar Spine',
    shoulder: 'Shoulder',
    humerus: 'Humerus',
    elbow: 'Elbow',
    forearm: 'Forearm',
    wrist: 'Wrist',
    hand: 'Hand',
    hip: 'Hip',
    knee: 'Knee',
    ankle: 'Ankle',
    foot: 'Foot',
  };

  function getSubgroupName(item) {
    if (item.subgroup) return item.subgroup;
    if (item.group === 'head' || item.group === 'chest' || item.group === 'abdomen' || item.group === 'pelvis') {
      return '';
    }
    const key = String(item.id || '').split('_')[0];
    if (SUBGROUP_LABELS[key]) return SUBGROUP_LABELS[key];
    return String(item.en || '').split(/\s+/)[0] || '';
  }

  function wireRegionExplorer() {
    if (regionEventsWired) return;
    regionEventsWired = true;
    const explorer = el('regionExplorer');
    const searchInput = el('regionSearchInput');
    const backBtn = el('regionBackBtn');
    const caption = el('bodyMapCaption');

    document.querySelectorAll('#bodyMapSvg .body-zone, #bodyMapSvg .callout').forEach((zone) => {
      const regionId = zone.dataset.region;
      const g = App.getGroup(regionId);
      const selectZone = () => {
        selectedRegionGroup = regionId;
        selectedSubgroup = '';
        searchInput.value = '';
        explorer.dataset.mobileView = 'detail';
        renderRegionExplorer();
      };
      zone.addEventListener('click', selectZone);
      zone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectZone();
        }
      });
      zone.addEventListener('pointerenter', () => {
        if (g) caption.textContent = g.en;
      });
      zone.addEventListener('pointerleave', () => {
        const cur = App.getGroup(selectedRegionGroup);
        caption.textContent = cur ? cur.en : 'Click a region to browse projections';
      });
    });

    searchInput.addEventListener('input', () => {
      if (searchInput.value.trim()) explorer.dataset.mobileView = 'detail';
      renderRegionExplorer();
    });

    backBtn.addEventListener('click', () => {
      explorer.dataset.mobileView = 'map';
    });
  }

  function renderRegionExplorer() {
    const container = el('regionSubgroups');
    if (!container) return;
    const currentItem = App.getItem(state.examId);
    if (!selectedRegionGroup || !App.getGroup(selectedRegionGroup)) {
      const firstReady = App.catalog.find((c) => App.exams[c.id]);
      selectedRegionGroup = currentItem ? currentItem.group : firstReady ? firstReady.group : App.groups[0].id;
    }

    const query = (el('regionSearchInput')?.value || '').trim().toLowerCase();
    const activeGroup = App.getGroup(selectedRegionGroup);
    const isAvailable = (item) => !!(App.exams[item.id] || item.lessonHref);
    const hasAvailableByGroup = new Set(App.catalog.filter(isAvailable).map((c) => c.group));

    document.querySelectorAll('#bodyMapSvg .body-zone').forEach((zone) => {
      const on = !query && zone.dataset.region === selectedRegionGroup;
      const isEmpty = !hasAvailableByGroup.has(zone.dataset.region);
      zone.classList.toggle('is-selected', on);
      zone.classList.toggle('is-empty', isEmpty);
      zone.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('#bodyMapSvg .callout').forEach((callout) => {
      const on = !query && callout.dataset.region === selectedRegionGroup;
      const isEmpty = !hasAvailableByGroup.has(callout.dataset.region);
      callout.classList.toggle('is-active', on);
      callout.classList.toggle('is-empty', isEmpty);
    });

    el('bodyMapCaption').textContent = activeGroup ? activeGroup.en : 'Click a region to browse projections';
    el('regionDetailTitle').textContent = query ? 'Search Results' : (activeGroup ? activeGroup.en : 'Projections');

    const items = query
      ? App.catalog.filter((c) => {
          const hay = [c.en, c.title, c.shortTitle, ...(c.keywords || [])].join(' ').toLowerCase();
          return hay.includes(query);
        })
      : App.catalog.filter((c) => c.group === selectedRegionGroup);

    // Sub-region tabs keep long regions short. Search spans every region.
    const subgroups = query ? [] : [...new Set(items.map(getSubgroupName).filter(Boolean))];
    if (!subgroups.includes(selectedSubgroup)) selectedSubgroup = '';
    const tabs = el('regionSubtabs');
    tabs.replaceChildren();
    tabs.hidden = subgroups.length < 2;
    if (!tabs.hidden) {
      for (const label of ['', ...subgroups]) {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'region-subtab';
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(label === selectedSubgroup));
        tab.textContent = label || 'All';
        tab.onclick = () => {
          selectedSubgroup = label;
          renderRegionExplorer();
        };
        tabs.append(tab);
      }
    }

    const shown = selectedSubgroup ? items.filter((c) => getSubgroupName(c) === selectedSubgroup) : items;
    const available = shown.filter(isAvailable);
    const pending = shown.filter((c) => !isAvailable(c));

    container.replaceChildren();
    if (!shown.length) {
      const empty = document.createElement('div');
      empty.className = 'region-empty';
      empty.textContent = query ? 'No matching projections found.' : 'No projections in this region yet.';
      container.append(empty);
      return;
    }

    const option = (item) => {
      const examData = App.exams[item.id];
      const hasExam = isAvailable(item);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.exam = item.id;
      btn.className = 'exam-option' + (item.id === state.examId ? ' is-active' : '') + (hasExam ? ' is-card' : ' is-pending');
      if (hasExam) {
        const thumbSrc = examData?.filmSrc ? App.resolveSrc(examData.filmSrc) : '';
        if (thumbSrc) {
          const thumbWrap = document.createElement('span');
          thumbWrap.className = 'exam-thumb-wrap';
          thumbWrap.setAttribute('aria-hidden', 'true');
          const img = document.createElement('img');
          img.className = 'exam-thumb';
          img.src = thumbSrc;
          img.alt = '';
          img.decoding = 'async';
          thumbWrap.append(img);
          btn.append(thumbWrap);
        }
        const meta = document.createElement('span');
        meta.className = 'exam-meta';
        const en = document.createElement('span');
        en.className = 'exam-en';
        en.textContent = item.en;
        const zh = document.createElement('span');
        zh.className = 'exam-zh';
        zh.textContent = item.title;
        meta.append(en, zh);
        btn.append(meta);
        const arrow = document.createElement('span');
        arrow.className = 'exam-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        btn.append(arrow);
        if (item.id === state.examId) btn.setAttribute('aria-current', 'true');
        btn.onclick = () => {
          el('regionDialog').close();
          navigate(item.id);
        };
      } else {
        const meta = document.createElement('span');
        meta.className = 'exam-meta';
        const en = document.createElement('span');
        en.className = 'exam-en';
        en.textContent = item.en;
        const zh = document.createElement('span');
        zh.className = 'exam-zh';
        zh.textContent = item.title;
        meta.append(en, zh);
        btn.append(meta);
        btn.disabled = true;
      }
      return btn;
    };

    const buckets = new Map();
    for (const item of available) {
      const label = query ? (App.getGroup(item.group)?.en || '') : selectedSubgroup ? '' : getSubgroupName(item);
      if (!buckets.has(label)) buckets.set(label, []);
      buckets.get(label).push(item);
    }
    for (const [label, list] of buckets.entries()) {
      const section = document.createElement('div');
      section.className = 'region-subgroup';
      if (label) {
        const heading = document.createElement('div');
        heading.className = 'region-subgroup-title';
        heading.textContent = label;
        section.append(heading);
      }
      const rows = document.createElement('div');
      rows.className = 'region-subgroup-list';
      rows.append(...list.map(option));
      section.append(rows);
      container.append(section);
    }
    if (!available.length) {
      const empty = document.createElement('div');
      empty.className = 'region-empty';
      empty.textContent = 'No projections available yet.';
      container.append(empty);
    }

    // Projections in production stay listed, folded at the end.
    if (pending.length) {
      const fold = document.createElement('details');
      fold.className = 'region-pending';
      const summary = document.createElement('summary');
      summary.textContent = 'Pending (' + pending.length + ')';
      const rows = document.createElement('div');
      rows.className = 'region-subgroup-list';
      rows.append(...pending.map(option));
      fold.append(summary, rows);
      container.append(fold);
    }
  }

  function buildRegionGrid() {
    wireRegionExplorer();
    renderRegionExplorer();
  }


  function setAvailable(on) {
    ready = on;
    document.body.dataset.ready = on ? 'yes' : 'no';
    for (const id of ['summaryBtn', 'sourcesBtn', 'runAllBtn']) el(id).disabled = !on;
    for (const id of ['railNav', 'lesson']) el(id).hidden = !on;
    el('pendingOverlay').hidden = on;
  }

  function showPending(item, message) {
    const previous = App.getItem(lastLesson.id);
    el('pendingTag').textContent = message ? '載入失敗' : '待補';
    el('pendingTitle').textContent = item.title + ' · ' + (message ? '影像無法載入' : '教材待補');
    el('pendingSub').textContent = message || (guided ? '此項目還在製作中。可從「全部部位」開啟其他教材。' : '此項目還在製作中。可從上方選單或搜尋開啟其他教材。');
    el('pendingBackBtn').textContent = item.id === lastLesson.id ? '重新載入' : '返回「' + previous.title + ' ' + previous.shortTitle + '」';
    el('pendingBackBtn').hidden = false;
    document.body.dataset.film = message ? 'error' : 'pending';
    el('brandSub').textContent = item.title + ' · ' + el('pendingTag').textContent;
  }

  function navigate(id, index = 0) {
    const hash = '#' + id;
    if (location.hash !== hash) history.replaceState(null, '', hash);
    return selectCatalogItem(id, index);
  }

  function selectFromAddress() {
    const id = location.hash === '#shoulder_ap' ? 'shoulder_external' : location.hash.slice(1);
    if (App.getItem(id)) selectCatalogItem(id);
    else if (!state.examId) showChooser();
  }

  // Without an exam in the address, open the full-viewport landing atlas and load no lesson data.
  function openRegionDialog(mode = 'modal') {
    const dlg = el('regionDialog');
    dlg.dataset.mode = mode;
    // Nothing lies behind the landing page, so Esc must not close it. Chrome ignores a second cancelled Esc.
    dlg.setAttribute('closedby', mode === 'landing' ? 'none' : 'any');
    if (dlg.open) {
      wireRegionExplorer();
      renderRegionExplorer();
      return;
    }
    wireRegionExplorer();
    renderRegionExplorer();
    dlg.showModal();
  }

  function showChooser() {
    setAvailable(false);
    el('pendingTag').textContent = 'Start';
    el('pendingTitle').textContent = 'Select Region & Projection';
    el('pendingSub').textContent = 'Choose a body region, then a projection.';
    el('pendingBackBtn').textContent = 'Browse regions';
    el('pendingBackBtn').hidden = false;
    document.body.dataset.film = 'choose';
    openRegionDialog('landing');
  }

  // A companion always belongs to the currently open case.
  async function prepareComparison(token) {
    const pair = exam.comparison;
    if (!pair) return;
    const other = el('otherFilm');
    const current = el('currentFilm');
    const extra = el('extraFilm');
    const third = pair.extra;
    other.src = App.resolveSrc(pair.src);
    const displayed = pair.currentFilm || {src:exam.filmSrc, width:exam.filmWidth, height:exam.filmHeight};
    current.src = App.resolveSrc(displayed.src);
    let thirdDecoded;
    if (third) {
      extra.src = App.resolveSrc(third.src);
      thirdDecoded = extra.decode().then(() =>
        extra.naturalWidth === third.width && extra.naturalHeight === third.height,
      () => false);
    }
    try {
      const [, , thirdReady] = await Promise.all([other.decode(), current.decode(), thirdDecoded]);
      if (token !== requestId) return;
      if (other.naturalWidth !== pair.width || other.naturalHeight !== pair.height ||
          current.naturalWidth !== displayed.width || current.naturalHeight !== displayed.height) throw Error('comparison dimensions');
      el('otherLabel').textContent = other.alt = pair.other;
      el('currentLabel').textContent = current.alt = pair.current;
      if (thirdReady) {
        el('extraLabel').textContent = extra.alt = third.label;
        el('extraFigure').hidden = false;
        el('comparisonImages').classList.add('has-third');
      } else if (third) {
        extra.removeAttribute('src');
      }
      if (pair.order) {
        const figures = {other:other.parentElement, current:current.parentElement, extra:extra.parentElement};
        el('comparisonImages').append(...pair.order.map(key => figures[key]));
      }
      const partial = third && !thirdReady;
      const title = partial ? pair.partialTitle || '同一案例 · 踝關節原片對照' : pair.title;
      const button = partial && !pair.partialTitle ? '同例原片' : pair.button;
      el('compareTitle').textContent = title;
      el('compareNote').textContent = partial ? third.label + '未載入。目前顯示已載入的兩張'+(pair.partialTitle ? '' : '同例')+'原片。' : pair.note;
      el('compareCredits').innerHTML = el('refCredits').innerHTML;
      for (const id of ['compareBtn','playerCompare']) {
        const control = el(id);
        control.textContent = button;
        control.title = title;
        control.hidden = false;
      }
      comparisonReady = true;
    } catch (err) {
      if (token !== requestId) return;
      other.removeAttribute('src');
      current.removeAttribute('src');
      extra.removeAttribute('src');
      // Do not present one view as two, or narrate a comparison the learner
      // cannot see. Keep the original topics intact for a successful reload.
      topics = topics.map(t => t.film !== 'other' ? t : {
        // The far joint is not on this film. Fall back to its first landmarks.
        ...t, film:'', drawDetail:undefined, corrections:undefined, motionSec:undefined,
        roi:topics[0].roi, roiLandmarks:topics[0].roiLandmarks, pairRoi:topics[0].roi,
      }).map(t => !t.pairRoi ? t : {
        ...t, name:'原片局部複習', question:'配對片未載入。本片可辨認哪些部位？',
        check:'依序在本片辨認' + t.roi.map(area => area[3]).join('、') + '。',
        action:'先核對原片方向和側別。取得對照影像後再比較兩個投照方向。',
        note:'此處只顯示本片的局部。配對片缺少或尺寸不符，本章已改為字幕複習。',
      });
      el('compareBtn').textContent = '配對片未載入';
      el('compareBtn').title = '配對原片缺少或尺寸不符，請確認教材檔案。';
      el('compareBtn').disabled = true;
      el('compareBtn').hidden = false;
    }
  }

  // Films and torso meshes load with the exam. The 3D stage may still be
  // booting; App.boot prepares it for the current exam when it is ready.
  async function prepareExamData(e) {
    await App.loadExamData(e.id);
    await model?.prepare?.(e);
  }

  async function selectCatalogItem(id, index = 0) {
    const item = App.getItem(id);
    if (!item) return;
    if (item.lessonHref) {
      location.replace(item.lessonHref);
      return;
    }
    if (ready && state.examId === id) {
      if (guided) seekToChapter(index, 0, false);
      else choose(index);
      return;
    }

    // Invalidate late image decodes, playback and dialogs before displaying the next exam.
    const token = ++requestId;
    if (ready) lastLesson = { id: state.examId, index: state.index };
    stop();
    setDrawerOpen(false);
    comparisonReady = false;
    chapterSec = 0;
    chapterMetas = [];
    chapterOffsets = [];
    totalDuration = 0;
    state.index = 0;
    loadedAudioSrc = '';
    playerAudio.removeAttribute('src');
    playerAudio.load();
    el('playerCompare').hidden = el('subtitleOverlay').hidden = true;
    for (const key of ['subtitleText','playerChapterTitle','playerExamTitle','playerCompare','timelineSegments',
      'playerLeftLabel','playerRightLabel','playerFilmCredit','playerModelCredit','drawerChapterList','timecode','guidedPhase']) el(key).replaceChildren();
    setAvailable(false);
    model?.hide();
    for (const dlg of document.querySelectorAll('dialog[open]')) dlg.close();
    el('compareBtn').hidden = true;
    el('compareBtn').disabled = false;
    el('compareBtn').title = '';
    el('extraFigure').hidden = true;
    const comparisonImages = el('comparisonImages');
    comparisonImages.classList.remove('has-third');
    comparisonImages.append(...['otherFilm','currentFilm','extraFilm'].map(id => el(id).parentElement));
    for (const id of ['otherFilm', 'currentFilm', 'extraFilm']) {
      el(id).removeAttribute('src');
      el(id).alt = '';
    }
    for (const key of ['overviewRows', 'overviewDesc', 'overviewTitle', 'printRefs', 'refLinks', 'refTopicTitle',
      'compareBtn', 'compareTitle', 'compareNote', 'compareCredits', 'otherLabel', 'currentLabel', 'extraLabel',
      'refScope', 'refFilm', 'refCredits', 'refModel', 'reviewNote', 'menuList', 'topicSelect', 'topicQuestion',
      'noteText', 'checkText', 'actionText', 'filmKey', 'statusText', 'zoomName']) el(key).replaceChildren();
    film.removeAttribute('src');
    film.alt = '';
    for (const c of [overlay, copy, noise, zoom.canvas, lens.canvas]) c.width = c.width;
    el('errorBanner').hidden = true;
    el('regionLabel').textContent = App.getGroup(item.group).label + ' · ' + item.shortTitle;
    state.examId = id;
    document.body.dataset.exam = id;
    delete document.body.dataset.topic;
    document.title = item.title + ' ' + item.en + '｜影像評估 · 輔大醫院影像醫學科';
    exam = App.exams[id] || null;
    if (guided) model?.setTheme(stageBackground());
    topics = [];
    el('playerExamTitle').textContent = item.title;
    el('playerAudioBadge').hidden = true;
    buildRegionGrid();
    if (!exam) {
      showPending(item);
      return;
    }

    const description = exam.title + ' ' + exam.en + ' · ' + exam.topics.length + ' 項影像評估';
    el('brandSub').textContent = description;
    el('pendingTag').textContent = '準備中';
    el('pendingTitle').textContent = exam.title + ' · 正在載入';
    el('pendingSub').textContent = '';
    el('pendingBackBtn').hidden = true;
    document.body.dataset.film = 'loading';
    try {
      await prepareExamData(exam);
      if (requestId !== token) return;
      if (exam.prepareFilm) {
        await exam.prepareFilm();
        if (requestId !== token) return;
      }
      film.src = App.resolveSrc(exam.filmSrc);
      film.alt = exam.filmAlt;
      await film.decode();
      if (requestId !== token) return;
      if (film.naturalWidth !== exam.filmWidth || film.naturalHeight !== exam.filmHeight) {
        throw new Error('image dimensions');
      }
    } catch (err) {
      if (requestId !== token) return;
      showPending(item, '請確認離線教材的參考影像存在，且原始尺寸與教材設定一致。');
      return;
    }
    sizeFilm(exam.filmWidth, exam.filmHeight);
    topics = exam.topics;
    state.visited = visits.get(id) || new Set(progressStore[id]?.visited || []);
    visits.set(id, state.visited);
    state.lastIndex = -1;
    el('reviewNote').textContent = exam.reviewNote || '';
    el('overviewTitle').textContent = (exam.position || '成人站立') + ' ' + exam.en + '｜' + topics.length + ' 項影像評估總覽';
    el('overviewDesc').textContent = exam.overview || '依教材順序整理的 ' + topics.length + ' 項觀察。';
    el('refScope').textContent = description + '，供教學觀察，無評分與重照門檻。教材離線可用，查閱來源連結需連線。';
    el('refFilm').textContent = exam.refFilm;
    el('refCredits').innerHTML = (exam.sourceLinks || []).map(refLink).join(' · ');
    el('refCredits').hidden = !exam.sourceLinks?.length;
    el('refModel').textContent = exam.refModel || '';
    el('abdomenCredit').hidden = item.group !== 'abdomen';
    el('kneeCredit').hidden = !['calcaneus','merchant','tspine','coccyx','ribs','finger','lspine','skull','left-femur','right-leg','pelvis','left-hip','right-hip','right-knee','standing-knee','right-ankle','right-foot','left-elbow','right-shoulder','right-forearm','right-humerus','left-hand','left-wrist','right-wrist'].includes(exam.model);
    // The decubitus lesson draws only the abdominal bones and organs, without the mannequin.
    el('torsoCredit').hidden = !el('kneeCredit').hidden || exam.model === 'abdomen-lld';
    const layers = exam.layers || defaultLayers;
    for (const b of document.querySelectorAll('[data-layer]')) b.textContent = layers[+b.dataset.layer / 50];
    el('depth').setAttribute('aria-label', layers.join('、') + '透視');
    await prepareComparison(token);
    if (requestId === token && exam.id === 'standing_knee_lateral' && !comparisonReady) {
      showPending(item, '左膝片無法載入，請核對同例影像。');
      return;
    }
    if (requestId !== token) return;
    const views = el('viewSelect');
    views.querySelectorAll('[data-extra]').forEach(opt => opt.remove());
    for (const opt of views.options) opt.text = exam.viewLabels?.[opt.value] || viewLabels.get(opt.value);
    for (const [value, label] of Object.entries(exam.extraViews || {})) {
      const opt = new Option(label, value);
      opt.dataset.extra = '';
      views.add(opt, views.querySelector('[value=free]'));
    }
    if (topics.some(t => t.filter === 'noise')) makeNoise();
    buildMenu();
    rebuildChapterSchedule();
    document.body.dataset.film = 'ready';
    setAvailable(true);
    showModelNotice();
    const startIdx = topics[index] ? index : 0;
    choose(startIdx, {keepBookmark:startIdx === 0});
    if (guided) {
      chapterSec = 0;
      loadChapterAudio(startIdx, 0);
      updateTimelineUi(startIdx, 0);
      updateSubtitleDisplay(startIdx, 0);
      syncGuidedUi();
      setControlsActive();
    }
  }

  // Search every registered lesson. Each result retains its parent exam and local index.
  function renderSearch(query) {
    const box = el('searchResults');
    const q = query.trim().toLowerCase();
    box.replaceChildren();
    box.hidden = !q;
    if (!q) return;
    const hits = [];
    for (const item of App.catalog) {
      const config = App.exams[item.id];
      const names = [item.title, item.shortTitle, item.en].map(s => s.toLowerCase());
      const byName = names.some(n => n.includes(q));
      if (byName || item.keywords.some(w => w.toLowerCase().includes(q))) {
        hits.push({
          rank: names.includes(q) ? 0 : byName ? 1 : 3,
          title: item.title,
          sub: config || item.lessonHref ? item.shortTitle : '待補',
          onPick: () => navigate(item.id),
        });
      }
      config?.topics.forEach((t, i) => {
        const title = [t.name, t.en, t.id].join(' ').toLowerCase();
        if ([title, t.question, t.check, t.action, ...(t.keywords || [])].join(' ').toLowerCase().includes(q)) {
          hits.push({
            rank: title.includes(q) ? 2 : 4,
            title: num(i) + ' ' + t.name,
            sub: config.en,
            onPick: () => navigate(item.id, i),
          });
        }
      });
    }
    hits.sort((a, b) => a.rank - b.rank);
    if (!hits.length) {
      const empty = document.createElement('div');
      empty.className = 'search-empty';
      empty.textContent = '找不到相符的部位或評估項目';
      box.append(empty);
    } else {
      for (const h of hits) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'search-item';
        b.setAttribute('role', 'option');
        b.innerHTML = '<span>' + h.title + '</span><small>' + h.sub + '</small>';
        b.onclick = () => {
          el('searchInput').value = '';
          box.hidden = true;
          h.onPick();
        };
        box.append(b);
      }
    }
    box.hidden = false;
  }

  el('searchInput').addEventListener('input', (e) => renderSearch(e.target.value));
  el('searchInput').addEventListener('focus', (e) => { if (e.target.value.trim()) renderSearch(e.target.value); });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrap')) el('searchResults').hidden = true;
  });

  // --- Stage / Tools Visibility ---
  // These lessons open on the bones, with the film landmarks beside them.
  const boneFirst = ['cspine','skull','left-femur','right-leg'];
  function cspineBoneView(t) {
    return !!t.roi && !t.drawDetail && boneFirst.includes(exam.model) && !state.cspineLens &&
      !failed && (!model || model.supports(exam));
  }

  function setAngleTools(t) {
    const boneView = cspineBoneView(t);
    const lensMode = !!t.roi && !boneView;
    el('leftCaption').hidden = !!t.drawDetail && !state.raw;
    const paneToggle = el('cspinePaneToggle');
    paneToggle.hidden = !!t.drawDetail || !boneFirst.includes(exam.model) || !model?.supports(exam);
    paneToggle.textContent = boneView ? '局部放大' : '3D 骨模';
    const unavailable = failed || (model && !model.supports(exam));
    el('stage').classList.toggle('closeup', lensMode);
    el('detailCanvas').hidden = !lensMode;
    el('lensBar').hidden = !lensMode;
    for (const id of ['layerBar', 'viewSelect', 'resetViewBtn']) {
      el(id).hidden = lensMode || unavailable || (id === 'layerBar' && boneView);
    }
    el('waitText').hidden = lensMode || !!model || failed;
    const roiSelect = el('roiSelect');
    roiSelect.hidden = !lensMode;
    roiSelect.replaceChildren();
    if (t.roi) {
      t.roi.forEach((a, j) => roiSelect.add(new Option(a[3], String(j))));
    }
    el('leftTitle').textContent = lensMode ? '局部放大' : '3D 觀察';
    el('leftCaption').textContent = t.left;
  }

  function sizeFilm(w, h) {
    W = w;
    H = h;
    for (const c of [overlay, copy, noise, zoom.canvas]) {
      c.width = W;
      c.height = H;
    }
    film.parentElement.style.setProperty('--film-ratio', W / H);
  }

  // One projection of a long bone takes two films. Chapters about the far
  // joint (film: 'other') put the companion film in the main frame. A lesson
  // about several fingers names more films in exam.films, decoded beforehand.
  function showFilm(t) {
    const named = exam.films?.[t.film];
    const pair = named || (t.film === 'other' && comparisonReady ? exam.comparison : null);
    shown = named ? named.image : pair ? el('otherFilm') : film;
    const src = App.resolveSrc(pair ? pair.src : exam.filmSrc);
    if (film.getAttribute('src') !== src) {
      film.src = src;
      film.alt = pair ? pair.filmAlt : exam.filmAlt;
    }
    const w = pair ? pair.width : exam.filmWidth, h = pair ? pair.height : exam.filmHeight;
    if (W !== w || H !== h) sizeFilm(w, h);
    el('filmTitle').textContent = pair ? pair.filmTitle : exam.filmTitle || '影像對照';
  }

  function load(i, keepBookmark = false) {
    const t = topics[i];
    if (exam.model === 'standing-knee') state.motion = undefined;
    showFilm(t);
    state.visited.add(i);
    Object.assign(state, {
      index: i,
      value: 0,
      choice: 0,
      layer: t.layer || 0,
      rib: 1,
      pristine: false,
      raw: false,
      cspineLens: false,
    });

    el('topicNum').textContent = num(i);
    el('topicQuestion').textContent = t.question;
    el('checkText').textContent = t.check;
    el('actionText').textContent = t.action;
    el('noteText').textContent = t.note || '';
    el('noteText').parentElement.hidden = !t.note;
    el('fromBtn').textContent = t.corrections ? t.corrections[1].split(' → ')[0] : t.from || '觀察';
    el('fromBtn').classList.toggle('btn-bad', t.mode !== 'inspect');
    el('toBtn').classList.toggle('btn-pass', t.mode !== 'inspect');
    el('toBtn').textContent = t.to || '核對';
    el('varLabel').textContent = t.corrections ? '選擇偏差' : t.label;
    el('countText').textContent = num(i) + ' / ' + topics.length;
    el('refTopicTitle').textContent = num(i) + '　' + t.name + ' · ' + t.en;
    el('refLinks').innerHTML = t.refs.map((k) => '<li>' + refLink(k) + '</li>').join('');

    const progress = el('progress');
    progress.setAttribute('aria-label', t.label);
    el('rib').max = String(t.ribMax || 10);
    progress.step = t.corrections || t.roi?.length === 3 ? '50' : '1';
    topicSelect.value = String(i);

    menuList.querySelectorAll('.menu-item').forEach((b) => {
      const idx = +b.dataset.index;
      if (idx === i) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      b.classList.toggle('is-visited', state.visited.has(idx));
    });

    el('prevBtn').disabled = i === 0;
    el('nextBtn').textContent = i === topics.length - 1 ? '↺' : '›';
    el('nextBtn').setAttribute('aria-label', i === topics.length - 1 ? '回到第一項' : '下一項');
    setAngleTools(t);
    document.body.dataset.topic = t.id;
    el('clockTrack').hidden = true;
    el('elapsedBar').style.width = '0%';
    saveExamProgress(keepBookmark);
    if (guided) {
      setBeatHighlight('bad');
      speakTopic(t);
      syncGuidedUi();
    } else {
      updateResumeChip();
    }
  }

  function refresh() {
    if (!ready) return;
    const t = topics[state.index];

    const progress = el('progress');
    const depth = el('depth');
    const rib = el('rib');
    progress.value = String(state.value);
    depth.value = String(state.layer);
    rib.value = String(state.rib);
    syncSlider(progress);
    syncSlider(depth);
    syncSlider(rib);

    el('ribValue').textContent = el('ribTag').textContent = '第 ' + state.rib + ' 肋';
    el('ribBar').hidden = !model?.supports(exam) || !t.trackRibs;
    el('ribTag').hidden = !model?.supports(exam) || !t.trackRibs || state.layer === 0;

    el('stateText').textContent = t.corrections ? t.corrections[state.value / 50] :
      t.roi && t.roi.length === 3
        ? t.roi[state.choice][3]
        : state.value === 100
          ? t.to
          : state.value === 0
            ? t.from
            : state.value + '%';
    progress.setAttribute('aria-valuetext', el('stateText').textContent);
    depth.setAttribute('aria-valuetext', (exam.layers || defaultLayers)[Math.round(state.layer / 50)]);
    document.querySelectorAll('[data-layer]').forEach((b) => {
      b.classList.toggle('active', +b.dataset.layer === state.layer);
    });

    const boneView = cspineBoneView(t);
    el('jointExpand').hidden = (!!t.roi && !boneView) || failed || (!exam.layers && !boneView) || !['calcaneus','merchant','tspine','coccyx','ribs','finger','abdomen-lld','lspine','cspine','skull','left-femur','right-leg','pelvis','left-hip','right-hip','right-knee','standing-knee','right-ankle','right-foot','left-elbow','right-shoulder','right-forearm','right-humerus','left-hand','left-wrist','right-wrist'].includes(exam.model) || !model?.supports(exam);
    if (model?.supports(exam)) {
      // Let the 3D pane borrow the chapter view while the full film keeps
      // the same landmarks and the alternate detail pane keeps its ROI.
      const panel = currentPanel();
      const active = panel ? {...t,view:panel.view,panelView:panel.view,
        arch:panel.lower ? (guided ? state.motion ?? 1 : 1) : 0,
        showArch:panel.lower} : t;
      model.update(exam, boneView ? {...t,roi:null} : active, state.value / 100, state.layer, state.rib, guided && (t.corrections || t.motionSec) ? state.motion : undefined);
    }
    redrawFilm();
    if (!t.roi && (failed || (model && !model.supports(exam)))) showFallback();
  }

  function showFallback() {
    el('jointExpand').hidden = true;
    el('leftTitle').textContent = '原片對照';
    el('playerLeftLabel').textContent = '3D 未載入 · 原片對照';
    el('leftCaption').textContent = '3D 未載入，保留原片方便對照。';
    el('detailCanvas').hidden = false;
    el('stage').classList.add('closeup');
    lens.fillStyle = navy;
    lens.fillRect(0, 0, 600, 600);
    const scale = 600 / Math.max(W, H);
    lens.drawImage(shown, (600 - W * scale) / 2, (600 - H * scale) / 2, W * scale, H * scale);
    el('waitText').hidden = true;
  }

  function showModelNotice() {
    const needsModel = boneFirst.includes(exam.model) || topics.some(t => !t.roi);
    const unavailable = failed || (model && !model.supports(exam));
    el('errorBanner').hidden = !(needsModel && unavailable);
    el('errorBanner').textContent = (failureReason || '本教材沒有可用的 3D 模型。') + ' 已切換成原片對照。';
  }

  function fallback(message) {
    if (el('jointDialog').open) el('jointDialog').close();
    failed = true;
    failureReason = message;
    model?.hide();
    model = null;
    document.body.dataset.model = 'unavailable';
    const glCanvas = el('stage').querySelector('canvas:not(#detailCanvas)');
    if (glCanvas) glCanvas.hidden = true;
    if (!ready) return;
    showModelNotice();
    setAngleTools(topics[state.index]);
    refresh();
  }

  function choose(i, { autoPlay = false, keepBookmark = false } = {}) {
    if (!ready || !topics[i]) return;
    stop();
    load(i, keepBookmark);
    refresh();
    if (autoPlay && autoPlayOnClick) {
      play('one');
    }
  }

  function setVal(v) {
    const t = topics[state.index];
    state.value = Math.round(Math.max(0, Math.min(100, v)));
    if (t.corrections) state.value = Math.round(state.value / 50) * 50;
    if (t.roi && t.roi.length === 3) {
      state.choice = Math.round(state.value / 50);
      state.value = state.choice * 50;
    }
  }

  function manual(value) {
    if (!ready) return;
    stop();
    state.raw = false;
    state.pristine = false;
    setVal(value);
    refresh();
  }

  function updatePlayButtons() {
    const map = [
      ['all', 'runAllBtn', '▶ 回到影片'],
      ['one', 'playOneBtn', '▶ 本項示範'],
      ['ribs', 'scanRibsBtn', '逐根看'],
    ];
    for (const [key, id, normal] of map) {
      el(id).textContent = state.mode === key ? (state.playing ? 'Ⅱ 暫停' : '▶ 繼續') : normal;
    }
    if (guided) syncGuidedUi();
  }

  function pause() {
    cancelAnimationFrame(frame);
    state.playing = false;
    pauseAudio();
    cancelSpeech();
    setControlsActive();
    updatePlayButtons();
  }

  function stop() {
    state.mode = '';
    state.ms = 0;
    pauseAudio();
    cancelSpeech();
    pause();
    el('clockTrack').hidden = true;
  }

  function animateAt(time) {
    const all = state.mode === 'all';
    const ribs = state.mode === 'ribs';

    // Theater mode driven by chapter duration & HTMLAudioElement clock
    if (all && guided) {
      const meta = chapterMetas[state.index];
      const dur = meta?.duration || (EACH_MS / 1000);
      let sec = chapterSec;
      let ended = false;
      if (meta?.hasAudio && !playerAudio.paused) {
        sec = playerAudio.currentTime;
        ended = playerAudio.ended || sec >= dur - 0.04;
        if (!ended) recoverStalledAudio(meta, sec, performance.now());
      } else if (meta?.hasAudio && playerAudio.ended) {
        sec = dur;
        ended = true;
      } else if (meta?.hasAudio) {
        // Paused outside: hold the position until the pause event arrives.
        recoverStalledAudio(meta, sec, performance.now());
      } else {
        sec = Math.min(dur, (time / 1000) * guidedSpeed);
        ended = sec >= dur;
      }
      chapterSec = sec;
      const t = topics[state.index];
      const before = [state.value, state.rib, state.choice, state.motion].join(',');
      const x = applyChapterTime(t, meta, sec);
      updateSubtitleDisplay(state.index, sec);
      updateTimelineUi(state.index, sec);

      if (before !== [state.value, state.rib, state.choice, state.motion].join(',') || state.lastIndex !== state.index || time === 0) {
        refresh();
        state.lastIndex = state.index;
      }
      el('clockTrack').hidden = false;
      el('elapsedBar').style.width = (100 * x) + '%';

      if (ended) {
        if (!meta?.hasAudio && ttsEnabled && !speechDone) {
          return false;
        }
        if (state.index < topics.length - 1) {
          const nextIdx = state.index + 1;
          chapterSec = 0;
          spokenTopicKey = '';
          load(nextIdx);
          state.ms = 0;
          const hasAud = loadChapterAudio(nextIdx, 0);
          refresh();
          state.lastIndex = nextIdx;
          updateTimelineUi(nextIdx, 0);
          updateSubtitleDisplay(nextIdx, 0);
          syncGuidedUi();
          start = performance.now();
          if (hasAud) playChapterAudio();
          return false;
        }
        return true;
      }
      return false;
    }

    // Workbench mode playback (unchanged timing)
    const len = (ribs ? 7000 : EACH_MS);
    const count = all ? topics.length : 1;
    const rawStep = Math.floor(time / len);
    const step = Math.min(count - 1, rawStep);

    if (all && state.index !== step) {
      spokenTopicKey = '';
      load(step);
    }

    const x = Math.min(1, Math.max(0, (time - step * len) / len));
    const t = topics[state.index];
    const u = Math.min(1, Math.max(0, (x - 0.17) / 0.55));
    const before = [state.value, state.rib, state.choice, state.motion].join(',');
    if (!ribs) setVal(50 - 50 * Math.cos(u * Math.PI));
    if (t.trackRibs) {
      const rCount = t.ribMax || 10;
      state.rib = Math.min(rCount, 1 + Math.floor(x * (ribs ? rCount : rCount + 1)));
    }
    if (t.roi && t.roi.length === 2 && all) state.choice = x >= 0.74 ? 1 : 0;

    if (before !== [state.value, state.rib, state.choice, state.motion].join(',') || state.lastIndex !== state.index || time === 0) {
      refresh();
      state.lastIndex = state.index;
    }
    el('clockTrack').hidden = false;
    el('elapsedBar').style.width = (100 * x) + '%';
    return time >= count * len;
  }

  function tick(now) {
    if (!state.playing) return;
    state.ms = Math.max(0, now - start);
    if (animateAt(state.ms)) {
      if (guided && state.mode === 'all') {
        openCompletion();
      } else {
        stop();
      }
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function play(mode, { fromIndex } = {}) {
    if (!ready) return;
    if (state.mode === mode && state.playing && fromIndex === undefined) {
      pause();
      return;
    }
    if (guided && mode === 'all') {
      const targetIdx = fromIndex !== undefined ? fromIndex : state.index;
      if (fromIndex !== undefined) {
        seekToChapter(targetIdx, 0, true);
        return;
      }
      state.mode = 'all';
      state.raw = false;
      state.pristine = false;
      saveExamProgress();
      const meta = chapterMetas[state.index];
      const resumeSec = chapterSec >= (meta?.duration || 10) - 0.15 ? 0 : chapterSec;
      chapterSec = resumeSec;
      const hasAud = loadChapterAudio(state.index, resumeSec);
      state.ms = (resumeSec * 1000) / guidedSpeed;
      state.playing = true;
      applyChapterTime(topics[state.index],meta,resumeSec);
      refresh();
      state.lastIndex = state.index;
      start = performance.now() - state.ms;
      if (hasAud) {
        playChapterAudio();
      } else {
        spokenTopicKey = '';
        speakTopic(topics[state.index]);
      }
      updatePlayButtons();
      setControlsActive();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
      return;
    }
    if (mode !== state.mode || fromIndex !== undefined) {
      stop();
      state.mode = mode;
      state.lastIndex = -1;
      state.raw = false;
      state.pristine = false;
      const idx = fromIndex !== undefined ? fromIndex : (mode === 'all' ? 0 : state.index);
      state.ms = mode === 'all' ? idx * EACH_MS : 0;
      if (mode === 'all') {
        load(idx);
      }
      if (mode === 'ribs' || topics[state.index].trackRibs) {
        state.layer = 100;
      }
    }
    state.raw = false;
    state.pristine = false;
    refresh();
    state.playing = true;
    start = performance.now() - state.ms;
    updatePlayButtons();
    tick(performance.now());
  }

  function original(on) {
    if (!ready) return;
    if (state.playing) pause();
    state.raw = on;
    state.pristine = false;
    redrawFilm();
  }

  function setCompareLayout(stacked) {
    el('comparisonImages').classList.toggle('is-stacked',stacked);
    el('compareLayoutToggle').textContent = stacked ? '回到並排' : '逐張放大';
    el('compareDialog').querySelector('.compare-body').scrollTop = 0;
  }
  el('compareLayoutToggle').onclick = () => setCompareLayout(!el('comparisonImages').classList.contains('is-stacked'));

  function openModal(id) {
    if (!ready && id !== 'regionDialog') return;
    if (state.playing) pause();
    if (id === 'regionDialog') {
      const dlg = el('regionDialog');
      dlg.dataset.mode = 'modal';
      dlg.setAttribute('closedby', 'any');
      const cur = App.getItem(state.examId);
      selectedRegionGroup = cur ? cur.group : null;
      selectedSubgroup = '';
      if (el('regionSearchInput')) el('regionSearchInput').value = '';
      if (el('regionExplorer')) el('regionExplorer').dataset.mobileView = 'map';
      wireRegionExplorer();
      renderRegionExplorer();
    }
    el(id).showModal();
    if (id === 'compareDialog') setCompareLayout(false);
  }

  // --- Wire Controls ---
  topicSelect.onchange = () => choose(+topicSelect.value, { autoPlay: true });
  el('prevBtn').onclick = () => choose(Math.max(0, state.index - 1));
  el('nextBtn').onclick = () => choose((state.index + 1) % topics.length);
  function togglePlayPauseGuided() {
    if (!ready) return;
    const wasPlaying = state.playing;
    play('all');
    flashIcon(wasPlaying ? 'pause' : 'play');
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  el('runAllBtn').onclick = () => {
    enterGuidedMode(state.index, true);
  };
  el('resumeBtn').onclick = () => {
    const saved = progressStore[state.examId];
    enterGuidedMode(saved?.lastIndex || 0, true);
  };
  el('drawerResume').onclick = () => {
    setDrawerOpen(false);
    el('resumeBtn').click();
  };
  el('guidedPlayPause').onclick = togglePlayPauseGuided;
  el('playerBigPlay').onclick = (e) => {
    e.stopPropagation();
    togglePlayPauseGuided();
  };
  // Touch has no hover: a tap while the controls are hidden only reveals them,
  // as in common video players. Mouse clicks keep toggling playback.
  let revealTap = false;
  el('playerClickShield').addEventListener('click', () => {
    if (!guided) return;
    if (revealTap) { revealTap = false; return; }
    togglePlayPauseGuided();
  });
  el('playerClickShield').addEventListener('dblclick', () => {
    if (!guided) return;
    toggleFullscreen();
  });
  el('guidedPrev').onclick = () => seekToChapter(Math.max(0, state.index - 1), 0, state.playing);
  el('guidedNext').onclick = () => seekToChapter(Math.min(topics.length - 1, state.index + 1), 0, state.playing);
  el('guidedExit').onclick = exitGuidedMode;

  el('ccToggle').onclick = () => {
    ccEnabled = !ccEnabled;
    try { localStorage.setItem(CC_KEY, ccEnabled ? '1' : '0'); } catch (e) {}
    updateSubtitleDisplay(state.index, chapterSec);
    syncGuidedUi();
  };
  el('muteToggle').onclick = () => {
    if (!volume) {
      volume = playerAudio.volume = 1;
      muted = false;
      try { localStorage.setItem(VOL_KEY, '1'); } catch {}
    } else muted = !muted;
    if (muted) cancelSpeech();
    playerAudio.muted = muted;
    try { localStorage.setItem(MUTED_KEY, muted ? '1' : '0'); } catch (e) {}
    syncGuidedUi();
  };
  el('volumeSlider').oninput = (e) => {
    volume = Math.max(0, Math.min(1, +e.target.value / 100));
    muted = volume === 0;
    if (muted) cancelSpeech();
    playerAudio.volume = volume;
    playerAudio.muted = muted;
    try {
      localStorage.setItem(VOL_KEY, String(volume));
      localStorage.setItem(MUTED_KEY, muted ? '1' : '0');
    } catch (err) {}
    syncGuidedUi();
  };
  el('chaptersToggle').onclick = () => setDrawerOpen(el('chaptersDrawer').hidden);
  el('chaptersClose').onclick = () => setDrawerOpen(false);
  el('chaptersBackdrop').onclick = () => setDrawerOpen(false);
  el('fullscreenToggle').onclick = toggleFullscreen;
  document.addEventListener('fullscreenchange', syncGuidedUi);

  // Segmented chapter timeline scrubbing & hover tooltip
  const timelineEl = el('chapterTimeline');
  const tooltipEl = el('timelineTooltip');
  function updateTooltip(clientX) {
    if (!tooltipEl || !timelineEl || !chapterMetas.length) return;
    const { idx, sec, pct } = resolveTimelinePoint(clientX);
    const t = topics[idx];
    if (!t) return;
    const abs = (chapterOffsets[idx] || 0) + sec;
    tooltipEl.textContent = num(idx) + ' ' + t.name + ' · ' + fmtTime(abs);
    tooltipEl.hidden = false;
    const edge = tooltipEl.offsetWidth / 2;
    tooltipEl.style.left = Math.max(edge, Math.min(timelineEl.clientWidth-edge, pct*timelineEl.clientWidth)) + 'px';
  }
  timelineEl.addEventListener('pointermove', (e) => {
    setControlsActive();
    updateTooltip(e.clientX);
    if (isScrubbing) {
      const { idx, sec } = resolveTimelinePoint(e.clientX);
      seekToChapter(idx, sec, false);
    }
  });
  timelineEl.addEventListener('pointerleave', () => {
    if (!isScrubbing && tooltipEl) tooltipEl.hidden = true;
  });
  timelineEl.addEventListener('pointerdown', (e) => {
    if (!ready) return;
    e.preventDefault();
    scrubWasPlaying = state.playing;
    isScrubbing = true;
    timelineEl.classList.add('is-scrubbing');
    timelineEl.setPointerCapture?.(e.pointerId);
    const { idx, sec } = resolveTimelinePoint(e.clientX);
    seekToChapter(idx, sec, false);
    updateTooltip(e.clientX);
  });
  function finishScrub(e) {
    if (!isScrubbing) return;
    isScrubbing = false;
    timelineEl.classList.remove('is-scrubbing');
    if (timelineEl.hasPointerCapture?.(e.pointerId)) timelineEl.releasePointerCapture(e.pointerId);
    if (tooltipEl) tooltipEl.hidden = true;
    if (ready && scrubWasPlaying && e.type === 'pointerup') seekToChapter(state.index, chapterSec, true);
    scrubWasPlaying = false;
    setControlsActive();
  }
  timelineEl.addEventListener('pointerup', finishScrub);
  timelineEl.addEventListener('pointercancel', finishScrub);
  timelineEl.addEventListener('lostpointercapture', finishScrub);

  // Auto-hide controls during active theater playback
  document.addEventListener('pointermove', () => { if (guided) setControlsActive(); }, { passive: true });
  document.addEventListener('pointerdown', (e) => {
    if (!guided) return;
    revealTap = e.pointerType !== 'mouse' && document.body.dataset.controlsIdle === 'true';
    setControlsActive();
  }, { passive: true, capture: true });
  document.addEventListener('focusin', () => { if (guided) setControlsActive(); });

  el('ttsToggle').onclick = () => {
    ttsEnabled = !ttsEnabled;
    try { localStorage.setItem(TTS_KEY, ttsEnabled ? '1' : '0'); } catch (e) {}
    if (!ttsEnabled) cancelSpeech();
    else if (guided && state.playing) { spokenTopicKey = ''; speakTopic(topics[state.index]); }
    syncGuidedUi();
  };
  el('speedToggle').onclick = () => {
    const pos = SPEED_LIST.indexOf(guidedSpeed);
    guidedSpeed = SPEED_LIST[(pos + 1) % SPEED_LIST.length];
    playerAudio.playbackRate = guidedSpeed;
    if (guided && state.playing && !chapterMetas[state.index]?.hasAudio) {
      start = performance.now() - (chapterSec * 1000) / guidedSpeed;
    }
    syncGuidedUi();
  };
  el('replayExamBtn').onclick = () => {
    el('completeDialog').close();
    enterGuidedMode(0, true);
  };
  el('completeExitBtn').onclick = () => {
    el('completeDialog').close();
    exitGuidedMode();
  };
  el('playOneBtn').onclick = () => play('one');
  el('scanRibsBtn').onclick = () => play('ribs');
  el('progress').oninput = (e) => manual(+e.target.value);
  el('fromBtn').onclick = () => manual(topics[state.index]?.corrections ? 50 : 0);
  el('toBtn').onclick = () => manual(100);
  el('depth').oninput = (e) => { state.layer = +e.target.value; refresh(); };
  el('rib').oninput = (e) => { stop(); state.rib = +e.target.value; state.layer = 100; refresh(); };
  el('roiSelect').onchange = (e) => {
    stop();
    state.choice = +e.target.value;
    if (topics[state.index].roi && topics[state.index].roi.length === 3) setVal(state.choice * 50);
    refresh();
  };
  el('pairedBtn').onclick = () => {
    if (state.playing) pause();
    state.pristine = !state.pristine;
    redrawFilm();
  };
  document.querySelectorAll('[data-layer]').forEach((b) => {
    b.onclick = () => { state.layer = +b.dataset.layer; refresh(); };
  });
  el('rawBtn').onclick = () => original(true);
  el('markedBtn').onclick = () => original(false);
  el('zoomOpenBtn').onclick = () => {
    openModal('zoomDialog');
    el('magnify').value = '100';
    fillZoom();
    fitZoom();
  };
  el('zoomToggleBtn').onclick = () => original(!state.raw);
  el('magnify').oninput = fitZoom;
  window.addEventListener('resize', () => { if (el('zoomDialog').open) fitZoom(); });
  el('summaryBtn').onclick = () => openModal('overviewDialog');
  el('compareBtn').onclick = () => {
    if (comparisonReady) openModal('compareDialog');
  };
  el('playerCompare').onclick = el('compareBtn').onclick;
  el('sourcesBtn').onclick = el('playerCredit').onclick = () => openModal('referencesDialog');
  el('regionTrigger').onclick = () => openModal('regionDialog');
  el('playerRegionBtn').onclick = () => openModal('regionDialog');
  el('pendingBackBtn').onclick = () => {
    if (!state.examId) openRegionDialog('landing');
    else navigate(lastLesson.id, lastLesson.index);
  };
  el('regionDialog').addEventListener('cancel', (e) => {
    if (el('regionDialog').dataset.mode === 'landing' && !state.examId) e.preventDefault();
  });

  // Keep the same WebGL context, camera and chapter when inspecting a joint.
  const jointDialog = el('jointDialog');
  const jointStage = el('stage');
  const jointHome = jointStage.parentElement;
  el('cspinePaneToggle').onclick = () => {
    if (state.playing) pause();
    state.cspineLens = !state.cspineLens;
    setAngleTools(topics[state.index]);
    refresh();
  };
  const jointViews = el('jointViewSelect');
  el('jointExpand').onclick = () => {
    if (state.playing) pause();
    jointViews.hidden = exam.id !== 'cspine_obl';
    jointViews.replaceChildren(...Object.entries(exam.extraViews || {}).map(([value,label])=>new Option(label,value)));
    jointViews.value = el('viewSelect').value || topics[state.index].view;
    el('jointTitle').textContent = exam.title + ' · ' + topics[state.index].name;
    el('jointMount').append(jointStage);
    jointDialog.showModal();
  };
  el('jointLess').onclick = () => model.zoomBy(1/1.24);
  el('jointMore').onclick = () => model.zoomBy(1.24);
  jointViews.onchange = () => setModelView(jointViews.value);
  el('jointReset').onclick = () => {
    resetModelView();
    jointViews.value = defaultView();
  };
  el('jointNames').onclick = () => {
    const off = jointDialog.classList.toggle('no-names');
    el('jointNames').setAttribute('aria-pressed',String(!off));
  };
  jointDialog.addEventListener('close', () => {
    jointHome.insertBefore(jointStage,el('layerBar'));
    jointDialog.classList.remove('no-names');
    el('jointNames').setAttribute('aria-pressed','true');
    if (guided && ready && !topics[state.index]?.roi) model?.camera(defaultView());
    if (!el('jointExpand').hidden) el('jointExpand').focus({preventScroll:true});
  });

  // Close buttons + Safari light-dismiss fallback for <dialog closedby="any">
  document.querySelectorAll('dialog').forEach((dlg) => {
    dlg.querySelectorAll('[data-close]').forEach((b) => {
      b.onclick = () => dlg.close();
    });
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dlg.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && dlg.id === 'regionDialog' && dlg.dataset.mode === 'landing' && !state.examId) e.preventDefault();
      });
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg && !(dlg.id === 'regionDialog' && dlg.dataset.mode === 'landing' && !state.examId)) dlg.close();
      });
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.playing) pause();
  });

  document.addEventListener('keydown', (e) => {
    if (guided && !el('chaptersDrawer').hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDrawerOpen(false);
      }
      return;
    }
    if (!ready || document.querySelector('dialog[open]') || e.target.matches('input,select,textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (guided) {
      setControlsActive();
      if (e.target === timelineEl && (e.key === 'Home' || e.key === 'End')) {
        e.preventDefault();
        seekAbsolute(e.key === 'Home' ? 0 : totalDuration);
        return;
      }
      if (e.code === 'Space' && !e.target.matches('button')) {
        e.preventDefault();
        togglePlayPauseGuided();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.shiftKey) seekToChapter(Math.max(0, state.index - 1), 0, state.playing);
        else seekAbsolute(chapterOffsets[state.index] + chapterSec - 3);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (e.shiftKey) seekToChapter(Math.min(topics.length - 1, state.index + 1), 0, state.playing);
        else seekAbsolute(chapterOffsets[state.index] + chapterSec + 3);
        return;
      }
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        el('ccToggle').click();
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        el('muteToggle').click();
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }
      return;
    }
    if (e.key === 'ArrowLeft') { e.preventDefault(); el('prevBtn').click(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); el('nextBtn').click(); }
    if (e.code === 'Space' && !e.target.matches('button')) {
      e.preventDefault();
      play(state.mode || 'one');
    }
  });

  // When WebGL is unavailable, 2D examples and all non-model controls remain usable.
  function setModelView(view) {
    model?.camera(view);
  }

  el('viewSelect').onchange = () => setModelView(el('viewSelect').value);
  function resetModelView() {
    if (exam?.model === 'standing-knee' && topics[state.index].move) {
      if (guided) {
        const meta = chapterMetas[state.index];
        seekToChapter(state.index,meta.cues.find(c=>c.phase==='pass').start,false);
      } else manual(100);
    }
    setModelView(defaultView());
  }
  el('resetViewBtn').onclick = resetModelView;
  App.boot = async function (deps) {
    if (!deps) return fallback('離線 3D 元件未載入。');
    try {
      model = await App.createChestModel(deps, {
        currentTheme,
        onFailure: fallback,
        onInteract: () => { if (state.playing) pause(); },
      });
      // The learner may switch exams while the torso meshes are being built.
      for (let prepared = null; exam && prepared !== exam;) {
        prepared = exam;
        await prepareExamData(prepared);
      }
      document.body.dataset.model = 'ready';
      if (guided) model.setTheme(stageBackground());
      if (ready) {
        showModelNotice();
        setAngleTools(topics[state.index]);
        refresh();
      }
    } catch (error) {
      console.error(error);
      fallback('此瀏覽器無法載入 3D 模型。');
    }
  };

  syncSlider(el('magnify'));
  window.addEventListener('hashchange', selectFromAddress);
  selectFromAddress();
})();
