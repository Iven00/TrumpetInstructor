/**
 * 銅管小號訓練教材 - 播放控制器
 * 管理五線譜播放、暫停、重來等功能
 */

class ExercisePlayer {
  constructor(options = {}) {
    this.staffRenderer = options.staffRenderer;
    this.audioEngine = options.audioEngine || trumpetAudio;
    this.valveDisplay = options.valveDisplay;
    this.infoBar = options.infoBar;
    this.onComplete = options.onComplete;
    this.onNoteChange = options.onNoteChange;
    
    this.notes = [];
    this.exerciseData = null;
    this.currentNoteIndex = -1;
    this.isPlaying = false;
    this.isPaused = false;
    this.bpm = 60;
    this.playbackTimer = null;
    this.startTime = 0;
    this.pauseTime = 0;
    this.noteSchedule = [];
  }

  loadExercise(exerciseData, notes) {
    this.stop();
    this.exerciseData = exerciseData;
    this.notes = notes;
    this.bpm = exerciseData.defaultBpm || 60;
    this.currentNoteIndex = -1;
    
    if (this.staffRenderer) {
      this.staffRenderer.render(notes, exerciseData);
    }
    
    this.buildNoteSchedule();
    this.updateInfoBar(-1);
  }

  buildNoteSchedule() {
    this.noteSchedule = [];
    let currentTime = 0;
    const beatDuration = 60 / this.bpm;
    
    this.notes.forEach((note, index) => {
      const duration = note.beats * beatDuration * 1000;
      this.noteSchedule.push({
        index,
        startTime: currentTime,
        duration,
        note
      });
      currentTime += duration;
    });
    
    this.totalDuration = currentTime;
  }

  setBpm(bpm) {
    this.bpm = Math.max(40, Math.min(120, bpm));
    this.buildNoteSchedule();
  }

  async play() {
    if (this.notes.length === 0) return;
    
    await this.audioEngine.init();
    
    if (this.isPaused) {
      this.resumePlayback();
      return;
    }
    
    this.isPlaying = true;
    this.isPaused = false;
    this.currentNoteIndex = -1;
    this.startTime = performance.now();
    
    this.schedulePlayback();
  }

  schedulePlayback() {
    if (!this.isPlaying || this.isPaused) return;
    
    const currentTime = performance.now() - this.startTime;
    
    const currentSchedule = this.noteSchedule.find((s, idx) => {
      const nextStart = this.noteSchedule[idx + 1]?.startTime ?? this.totalDuration;
      return currentTime >= s.startTime && currentTime < nextStart;
    });
    
    if (currentSchedule && currentSchedule.index !== this.currentNoteIndex) {
      if (this.currentNoteIndex >= 0) {
        this.staffRenderer?.highlightNote(this.currentNoteIndex, false);
      }
      
      this.currentNoteIndex = currentSchedule.index;
      const note = currentSchedule.note;
      
      this.staffRenderer?.highlightNote(this.currentNoteIndex, true);
      
      if (note.type !== 'rest' && note.pitch) {
        const midi = getMidi(note.pitch);
        const beatDuration = 60 / this.bpm;
        const noteDuration = note.beats * beatDuration;
        this.audioEngine.playNote(midi, noteDuration * 0.95);
        
        const fingering = getFingering(note.pitch);
        const valveStates = getValveStates(fingering);
        this.updateValves(valveStates);
      } else {
        this.updateValves([false, false, false]);
      }
      
      this.updateInfoBar(this.currentNoteIndex);
      
      if (this.onNoteChange) {
        this.onNoteChange(this.currentNoteIndex, note);
      }
    }
    
    if (currentTime >= this.totalDuration) {
      this.onPlaybackComplete();
      return;
    }
    
    this.playbackTimer = requestAnimationFrame(() => this.schedulePlayback());
  }

  resumePlayback() {
    this.isPaused = false;
    this.isPlaying = true;
    this.startTime = performance.now() - this.pauseTime;
    this.schedulePlayback();
  }

  pause() {
    if (!this.isPlaying || this.isPaused) return;
    
    this.isPaused = true;
    this.pauseTime = performance.now() - this.startTime;
    
    if (this.playbackTimer) {
      cancelAnimationFrame(this.playbackTimer);
      this.playbackTimer = null;
    }
    
    this.audioEngine.stopAll();
  }

  stop() {
    this.isPlaying = false;
    this.isPaused = false;
    this.currentNoteIndex = -1;
    this.pauseTime = 0;
    
    if (this.playbackTimer) {
      cancelAnimationFrame(this.playbackTimer);
      this.playbackTimer = null;
    }
    
    this.audioEngine.stopAll();
    this.staffRenderer?.resetHighlights();
    this.updateValves([false, false, false]);
    this.updateInfoBar(-1);
  }

  restart() {
    this.stop();
    this.play();
  }

  onPlaybackComplete() {
    this.isPlaying = false;
    this.isPaused = false;
    
    if (this.playbackTimer) {
      cancelAnimationFrame(this.playbackTimer);
      this.playbackTimer = null;
    }
    
    this.updateValves([false, false, false]);
    
    if (this.onComplete) {
      this.onComplete();
    }
  }

  updateValves(states) {
    if (!this.valveDisplay) return;
    
    const valves = this.valveDisplay.querySelectorAll('.valve, .valve-compact');
    valves.forEach((valve, idx) => {
      if (states[idx]) {
        valve.classList.add('pressed');
      } else {
        valve.classList.remove('pressed');
      }
    });
  }

  updateInfoBar(noteIndex) {
    if (!this.infoBar) return;
    
    if (noteIndex < 0 || noteIndex >= this.notes.length) {
      this.infoBar.textContent = '準備播放';
      return;
    }
    
    const note = this.notes[noteIndex];
    
    if (note.type === 'rest') {
      this.infoBar.textContent = `第 ${noteIndex + 1} / ${this.notes.length} 音｜休止符`;
      return;
    }
    
    const jianpu = getJianpu(note.pitch);
    let jianpuDisplay = jianpu.num;
    if (jianpu.octave === 'high') jianpuDisplay += '̇';
    else if (jianpu.octave === 'low') jianpuDisplay += '̣';
    
    const fingering = getFingering(note.pitch);
    const midi = getMidi(note.pitch);
    const actualPitch = this.audioEngine.getActualPitch(midi);
    const trumpetType = this.audioEngine.isBbTrumpet ? 'B♭ 小號移調' : 'C 小號實際音高';
    
    this.infoBar.textContent = `第 ${noteIndex + 1} / ${this.notes.length} 音｜樂譜 ${note.pitch}（簡譜 ${jianpuDisplay}）｜發聲 ${actualPitch.noteName}（${Math.round(actualPitch.frequency)} Hz）｜${trumpetType}｜指法 ${fingering}`;
  }

  playFirstNote() {
    if (this.notes.length === 0) return;
    
    const firstPlayableNote = this.notes.find(n => n.type !== 'rest' && n.pitch);
    if (!firstPlayableNote) return;
    
    const midi = getMidi(firstPlayableNote.pitch);
    this.audioEngine.playPreview(midi, 1000);
    
    const fingering = getFingering(firstPlayableNote.pitch);
    const valveStates = getValveStates(fingering);
    this.updateValves(valveStates);
    
    setTimeout(() => {
      this.updateValves([false, false, false]);
    }, 1000);
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      currentNoteIndex: this.currentNoteIndex,
      totalNotes: this.notes.length,
      bpm: this.bpm
    };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ExercisePlayer };
}
