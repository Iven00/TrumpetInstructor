/**
 * 銅管小號訓練教材 - 主應用程式
 */

class TrumpetApp {
  constructor() {
    this.currentUnit = 1;
    this.currentExercise = null;
    this.player = null;
    this.recorder = null;
    this.submissionManager = new SubmissionManager();
    this.theme = this.loadTheme();
    
    this.initTheme();
  }

  loadTheme() {
    const saved = localStorage.getItem('trumpet_theme');
    if (saved) return saved;
    
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  initTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    this.updateThemeButton();
  }

  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', this.theme);
    localStorage.setItem('trumpet_theme', this.theme);
    this.updateThemeButton();
  }

  updateThemeButton() {
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.innerHTML = this.theme === 'light' ? '🌙 深色模式' : '☀️ 淺色模式';
    }
  }

  loadProgress() {
    const saved = localStorage.getItem('trumpet_progress');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return {};
      }
    }
    return {};
  }

  saveProgress(unitId, checklistItems) {
    const progress = this.loadProgress();
    progress[unitId] = checklistItems;
    localStorage.setItem('trumpet_progress', JSON.stringify(progress));
  }

  getUnitProgress(unitId) {
    const progress = this.loadProgress();
    return progress[unitId] || {};
  }

  initUnitPage(unitId) {
    this.currentUnit = unitId;
    const unitData = UNITS_DATA[unitId];
    
    if (!unitData) {
      console.error('Unit not found:', unitId);
      return;
    }
    
    this.initChecklist(unitId);
    this.initRecorder(unitId);
  }

  initExercise(exerciseId, containerId, options = {}) {
    const exercise = EXERCISES_DATA[exerciseId];
    if (!exercise) {
      console.error('Exercise not found:', exerciseId);
      return;
    }
    
    this.currentExercise = exercise;
    
    const staffContainer = document.getElementById(containerId + '-staff');
    const valveDisplay = document.getElementById(containerId + '-valves');
    const infoBar = document.getElementById(containerId + '-info');
    const controlsContainer = document.getElementById(containerId + '-controls');
    
    if (!staffContainer) {
      console.error('Staff container not found:', containerId + '-staff');
      return;
    }
    
    const staffRenderer = new StaffRenderer(containerId + '-staff');
    
    const player = new ExercisePlayer({
      staffRenderer,
      audioEngine: trumpetAudio,
      valveDisplay,
      infoBar,
      onComplete: () => this.onExerciseComplete(containerId),
      onNoteChange: (index, note) => this.onNoteChange(index, note)
    });
    
    this.player = player;
    
    let notes = flattenExerciseNotes(exercise);
    
    if (options.section && exercise.sections) {
      notes = getExerciseNotesForSection(exercise, options.section);
    }
    
    player.loadExercise(exercise, notes);
    
    this.initControls(containerId, exercise, options, player);
    
    return player;
  }

  initControls(containerId, exercise, options, player) {
    const container = document.getElementById(containerId + '-controls');
    if (!container) return;
    
    const exerciseSection = container.closest('.exercise-box') || container.parentElement;
    
    const playBtn = container.querySelector('.play-btn');
    const stopBtn = container.querySelector('.stop-btn');
    const restartBtn = container.querySelector('.restart-btn');
    const previewBtn = container.querySelector('.preview-btn');
    const bpmSlider = container.querySelector('.bpm-slider');
    const bpmValue = container.querySelector('.bpm-value');
    const volumeSlider = container.querySelector('.volume-slider');
    const volumeValue = container.querySelector('.volume-value');
    const soundToggle = container.querySelector('.sound-toggle');
    const trumpetModeRadios = exerciseSection.querySelectorAll('input[name="trumpet-mode"]');
    
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        const state = player.getState();
        if (state.isPlaying && !state.isPaused) {
          player.pause();
          this.updatePlayButton(playBtn, 'continue');
        } else {
          player.play();
          this.updatePlayButton(playBtn, 'pause');
        }
      });
    }
    
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        player.stop();
        if (playBtn) this.updatePlayButton(playBtn, 'play');
        this.hideCompletionMessage(containerId);
      });
    }
    
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        player.restart();
        if (playBtn) this.updatePlayButton(playBtn, 'pause');
        this.hideCompletionMessage(containerId);
      });
    }
    
    if (previewBtn) {
      previewBtn.addEventListener('click', () => {
        player.playFirstNote();
      });
    }
    
    if (bpmSlider && bpmValue) {
      bpmSlider.value = exercise.defaultBpm || 60;
      bpmValue.textContent = bpmSlider.value;
      
      bpmSlider.addEventListener('input', (e) => {
        const bpm = parseInt(e.target.value);
        bpmValue.textContent = bpm;
        player.setBpm(bpm);
      });
    }
    
    if (volumeSlider && volumeValue) {
      volumeSlider.value = 80;
      volumeValue.textContent = '80%';
      
      volumeSlider.addEventListener('input', (e) => {
        const vol = parseInt(e.target.value);
        volumeValue.textContent = vol + '%';
        trumpetAudio.setVolume(vol / 100);
      });
    }
    
    if (soundToggle) {
      soundToggle.checked = true;
      soundToggle.addEventListener('change', (e) => {
        trumpetAudio.setEnabled(e.target.checked);
      });
    }
    
    trumpetModeRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        const isBb = e.target.value === 'bb';
        trumpetAudio.setBbTrumpet(isBb);
        player.updateInfoBar(player.currentNoteIndex);
      });
    });
    
    if (exercise.sections) {
      this.initSectionToggle(containerId, exercise, player);
    }
  }

  initSectionToggle(containerId, exercise, player) {
    const toggleContainer = document.getElementById(containerId + '-sections');
    if (!toggleContainer) return;
    
    toggleContainer.innerHTML = '';
    
    exercise.sections.forEach((section, idx) => {
      const btn = document.createElement('button');
      btn.className = 'section-btn' + (idx === 0 ? ' active' : '');
      btn.textContent = section.name;
      btn.addEventListener('click', () => {
        toggleContainer.querySelectorAll('.section-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const notes = getExerciseNotesForSection(exercise, section.name);
        player.loadExercise(exercise, notes);
        
        const playBtn = document.querySelector(`#${containerId}-controls .play-btn`);
        if (playBtn) this.updatePlayButton(playBtn, 'play');
        this.hideCompletionMessage(containerId);
      });
      toggleContainer.appendChild(btn);
    });
  }

  updatePlayButton(btn, state) {
    const iconSpan = btn.querySelector('.btn-icon');
    const textSpan = btn.querySelector('.btn-text');
    
    if (iconSpan && textSpan) {
      switch (state) {
        case 'play':
          iconSpan.textContent = '▶';
          textSpan.textContent = ' 播放';
          break;
        case 'pause':
          iconSpan.textContent = '⏸';
          textSpan.textContent = ' 暫停';
          break;
        case 'continue':
          iconSpan.textContent = '▶';
          textSpan.textContent = ' 繼續';
          break;
      }
    } else {
      switch (state) {
        case 'play':
          btn.textContent = '▶ 播放';
          break;
        case 'pause':
          btn.textContent = '⏸ 暫停';
          break;
        case 'continue':
          btn.textContent = '▶ 繼續';
          break;
      }
    }
  }

  onExerciseComplete(containerId) {
    const playBtn = document.querySelector(`#${containerId}-controls .play-btn`);
    if (playBtn) this.updatePlayButton(playBtn, 'play');
    
    this.showCompletionMessage(containerId);
  }

  showCompletionMessage(containerId) {
    let msgEl = document.getElementById(containerId + '-complete');
    if (!msgEl) {
      const container = document.getElementById(containerId + '-controls');
      if (container) {
        msgEl = document.createElement('div');
        msgEl.id = containerId + '-complete';
        msgEl.className = 'completion-message';
        msgEl.textContent = '✓ 播放完成！';
        container.parentNode.insertBefore(msgEl, container.nextSibling);
      }
    }
    if (msgEl) {
      msgEl.style.display = 'block';
    }
  }

  hideCompletionMessage(containerId) {
    const msgEl = document.getElementById(containerId + '-complete');
    if (msgEl) {
      msgEl.style.display = 'none';
    }
  }

  onNoteChange(index, note) {
  }

  initChecklist(unitId) {
    const checklist = document.getElementById('passing-checklist');
    if (!checklist) return;
    
    const progress = this.getUnitProgress(unitId);
    const items = checklist.querySelectorAll('input[type="checkbox"]');
    
    items.forEach((item, idx) => {
      const key = 'item' + idx;
      if (progress[key]) {
        item.checked = true;
      }
      
      item.addEventListener('change', () => {
        const newProgress = {};
        items.forEach((it, i) => {
          newProgress['item' + i] = it.checked;
        });
        this.saveProgress(unitId, newProgress);
      });
    });
  }

  initRecorder(unitId) {
    const recorderSection = document.getElementById('recorder-section');
    if (!recorderSection) return;
    
    this.recorder = new PracticeRecorder({
      onStateChange: (state) => this.updateRecorderUI(state),
      onError: (msg) => this.showRecorderError(msg),
      onRecordingReady: (data) => this.onRecordingReady(data)
    });
    
    this.initRecorderUI(unitId);
  }

  initRecorderUI(unitId) {
    const modeRadios = document.querySelectorAll('input[name="record-mode"]');
    const startBtn = document.getElementById('start-record-btn');
    const stopBtn = document.getElementById('stop-record-btn');
    const resetBtn = document.getElementById('reset-record-btn');
    const downloadBtn = document.getElementById('download-record-btn');
    const submitBtn = document.getElementById('submit-btn');
    const gasToggle = document.getElementById('gas-settings-toggle');
    const gasSettings = document.getElementById('gas-settings');
    const gasUrlInput = document.getElementById('gas-url-input');
    const gasSaveBtn = document.getElementById('gas-save-btn');
    const preview = document.getElementById('record-preview');
    const playback = document.getElementById('record-playback');
    const timer = document.getElementById('record-timer');
    const statusMsg = document.getElementById('recorder-status');
    const submitStatus = document.getElementById('submit-status');
    
    const support = this.recorder.checkSupport();
    if (!support.supported) {
      this.showRecorderError(support.reason);
      if (startBtn) startBtn.disabled = true;
      return;
    }
    
    modeRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        this.recorder.setMode(e.target.value);
        if (preview) {
          preview.style.display = e.target.value === 'video' ? 'block' : 'none';
        }
        this.recorder.releaseMedia();
        if (playback) {
          playback.innerHTML = '';
          playback.style.display = 'none';
        }
      });
    });
    
    if (startBtn) {
      startBtn.addEventListener('click', async () => {
        const previewEl = this.recorder.mode === 'video' ? preview?.querySelector('video') || preview : null;
        const success = await this.recorder.startRecording();
        if (success) {
          startBtn.style.display = 'none';
          if (stopBtn) stopBtn.style.display = 'inline-flex';
          if (preview && this.recorder.mode === 'video') {
            preview.style.display = 'block';
          }
        }
      });
    }
    
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        this.recorder.stopRecording();
        stopBtn.style.display = 'none';
        if (startBtn) startBtn.style.display = 'inline-flex';
      });
    }
    
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.recorder.reset();
        if (playback) {
          playback.innerHTML = '';
          playback.style.display = 'none';
        }
        if (downloadBtn) downloadBtn.style.display = 'none';
        if (submitBtn) submitBtn.style.display = 'none';
        if (timer) timer.textContent = '0:00';
        if (submitStatus) submitStatus.style.display = 'none';
      });
    }
    
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        const exerciseName = this.currentExercise?.title || '';
        this.recorder.downloadRecording(unitId, exerciseName);
      });
    }
    
    if (gasToggle && gasSettings) {
      gasToggle.addEventListener('click', () => {
        const isHidden = gasSettings.style.display === 'none';
        gasSettings.style.display = isHidden ? 'block' : 'none';
        gasToggle.textContent = isHidden ? '▼ 收合設定' : '▶ 串接設定（Google Apps Script）';
      });
    }
    
    if (gasUrlInput) {
      gasUrlInput.value = this.submissionManager.getGasUrl();
    }
    
    if (gasSaveBtn && gasUrlInput) {
      gasSaveBtn.addEventListener('click', () => {
        this.submissionManager.setGasUrl(gasUrlInput.value.trim());
        alert('設定已儲存！');
      });
    }
    
    if (submitBtn) {
      submitBtn.addEventListener('click', async () => {
        await this.submitRecording(unitId);
      });
    }
  }

  updateRecorderUI(state) {
    const timer = document.getElementById('record-timer');
    const statusMsg = document.getElementById('recorder-status');
    
    if (timer) {
      timer.textContent = state.formattedTime;
      
      if (state.isRecording) {
        timer.style.color = 'var(--accent-red)';
      } else {
        timer.style.color = 'var(--text-primary)';
      }
    }
    
    if (state.elapsedSeconds >= 30 && state.elapsedSeconds < 60 && state.isRecording) {
      if (statusMsg) {
        statusMsg.textContent = '已達建議時長 30 秒，可隨時停止錄製';
        statusMsg.style.display = 'block';
        statusMsg.className = 'recorder-status info';
      }
    }
    
    if (state.elapsedSeconds >= 60 && state.isRecording) {
      if (statusMsg) {
        statusMsg.textContent = '已達 60 秒，建議停止錄製以控制檔案大小';
        statusMsg.style.display = 'block';
        statusMsg.className = 'recorder-status warning';
      }
    }
  }

  showRecorderError(message) {
    const statusMsg = document.getElementById('recorder-status');
    if (statusMsg) {
      statusMsg.textContent = message;
      statusMsg.style.display = 'block';
      statusMsg.className = 'recorder-status error';
    }
  }

  onRecordingReady(data) {
    const playback = document.getElementById('record-playback');
    const downloadBtn = document.getElementById('download-record-btn');
    const submitBtn = document.getElementById('submit-btn');
    const preview = document.getElementById('record-preview');
    const statusMsg = document.getElementById('recorder-status');
    
    if (preview) {
      preview.style.display = 'none';
    }
    
    if (playback) {
      playback.innerHTML = '';
      playback.style.display = 'block';
      
      if (data.mode === 'video') {
        const video = document.createElement('video');
        video.src = data.url;
        video.controls = true;
        video.style.width = '100%';
        video.style.maxWidth = '480px';
        video.style.borderRadius = '8px';
        playback.appendChild(video);
      } else {
        const audio = document.createElement('audio');
        audio.src = data.url;
        audio.controls = true;
        audio.style.width = '100%';
        playback.appendChild(audio);
      }
      
      const sizeInfo = document.createElement('p');
      sizeInfo.className = 'size-info';
      sizeInfo.textContent = `錄製時長：${this.recorder.formatTime(data.duration)}｜檔案大小：${this.recorder.formatFileSize(data.size)}`;
      playback.appendChild(sizeInfo);
    }
    
    if (downloadBtn) downloadBtn.style.display = 'inline-flex';
    if (submitBtn) submitBtn.style.display = 'inline-flex';
    
    if (statusMsg) {
      statusMsg.textContent = '錄製完成！可播放確認或下載／送交驗收。';
      statusMsg.style.display = 'block';
      statusMsg.className = 'recorder-status success';
    }
  }

  async submitRecording(unitId) {
    const submitStatus = document.getElementById('submit-status');
    const noteInput = document.getElementById('feel-note-input');
    
    if (!this.recorder.hasRecording) {
      if (submitStatus) {
        submitStatus.textContent = '請先錄製一段練習影音。';
        submitStatus.style.display = 'block';
        submitStatus.className = 'submit-status error';
      }
      return;
    }
    
    if (!this.submissionManager.hasGasUrl()) {
      if (submitStatus) {
        submitStatus.textContent = '請先設定 Google Apps Script 網址，或先點下方下載檔案傳給導師。';
        submitStatus.style.display = 'block';
        submitStatus.className = 'submit-status warning';
      }
      return;
    }
    
    try {
      const base64 = await this.recorder.getBase64();
      const exerciseName = this.currentExercise?.title || '';
      const filename = this.recorder.getDownloadFilename(unitId, exerciseName);
      
      await this.submissionManager.submitToGas({
        unitId,
        exerciseName,
        note: noteInput?.value || '',
        recordingType: this.recorder.mode,
        base64,
        filename
      }, (progress) => {
        if (submitStatus) {
          submitStatus.textContent = progress.message;
          submitStatus.style.display = 'block';
          submitStatus.className = 'submit-status ' + progress.status;
        }
      });
      
    } catch (error) {
      if (submitStatus) {
        submitStatus.textContent = error.message;
        submitStatus.style.display = 'block';
        submitStatus.className = 'submit-status error';
      }
    }
  }
}

const app = new TrumpetApp();

document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => app.toggleTheme());
  }
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TrumpetApp, app };
}
