/**
 * 銅管小號訓練教材 - 錄音錄影模組
 * 使用 getUserMedia + MediaRecorder
 */

class PracticeRecorder {
  constructor(options = {}) {
    this.onStateChange = options.onStateChange || (() => {});
    this.onError = options.onError || (() => {});
    this.onRecordingReady = options.onRecordingReady || (() => {});
    
    this.mode = 'audio';
    this.mediaStream = null;
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.recordedBlob = null;
    this.recordedUrl = null;
    this.startTime = 0;
    this.timerInterval = null;
    this.elapsedSeconds = 0;
    
    this.isRecording = false;
    this.hasRecording = false;
    
    this.videoConstraints = {
      video: {
        facingMode: 'user',
        width: { ideal: 640, max: 1280 },
        height: { ideal: 480, max: 720 }
      },
      audio: {
        echoCancellation: true,
        noiseSuppression: true
      }
    };
    
    this.audioConstraints = {
      audio: {
        echoCancellation: true,
        noiseSuppression: true
      }
    };
  }

  checkSupport() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return { supported: false, reason: '您的瀏覽器不支援錄音錄影功能。建議使用 Chrome、Firefox 或 Safari 最新版本。' };
    }
    
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      return { supported: false, reason: '錄音錄影需要在安全連線（HTTPS）下才能使用。請確認網址是 https:// 開頭。' };
    }
    
    if (!window.MediaRecorder) {
      return { supported: false, reason: '您的瀏覽器不支援 MediaRecorder。建議使用 Chrome、Firefox 或 Safari 最新版本。' };
    }
    
    return { supported: true };
  }

  setMode(mode) {
    if (this.isRecording) return;
    this.mode = mode === 'video' ? 'video' : 'audio';
  }

  async requestPermission(previewElement = null) {
    const support = this.checkSupport();
    if (!support.supported) {
      this.onError(support.reason);
      return false;
    }
    
    try {
      const constraints = this.mode === 'video' ? this.videoConstraints : this.audioConstraints;
      this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (this.mode === 'video' && previewElement) {
        previewElement.srcObject = this.mediaStream;
        previewElement.muted = true;
        previewElement.play();
      }
      
      return true;
    } catch (err) {
      let message = '無法存取麥克風';
      if (this.mode === 'video') {
        message = '無法存取攝影機或麥克風';
      }
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        message += '。請允許瀏覽器使用麥克風' + (this.mode === 'video' ? '與攝影機' : '') + '的權限。';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        message += '。找不到可用的' + (this.mode === 'video' ? '攝影機或麥克風' : '麥克風') + '裝置。';
      } else {
        message += '：' + err.message;
      }
      
      this.onError(message);
      return false;
    }
  }

  async startRecording() {
    if (!this.mediaStream) {
      const success = await this.requestPermission();
      if (!success) return false;
    }
    
    this.recordedChunks = [];
    this.hasRecording = false;
    
    if (this.recordedUrl) {
      URL.revokeObjectURL(this.recordedUrl);
      this.recordedUrl = null;
    }
    
    const mimeType = this.getBestMimeType();
    
    try {
      const options = {
        mimeType,
        videoBitsPerSecond: this.mode === 'video' ? 1500000 : undefined,
        audioBitsPerSecond: 128000
      };
      
      this.mediaRecorder = new MediaRecorder(this.mediaStream, options);
    } catch (e) {
      this.mediaRecorder = new MediaRecorder(this.mediaStream);
    }
    
    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };
    
    this.mediaRecorder.onstop = () => {
      this.processRecording();
    };
    
    this.mediaRecorder.onerror = (event) => {
      this.onError('錄製時發生錯誤：' + event.error?.message || '未知錯誤');
      this.stopRecording();
    };
    
    this.mediaRecorder.start(1000);
    this.isRecording = true;
    this.startTime = Date.now();
    this.elapsedSeconds = 0;
    
    this.timerInterval = setInterval(() => {
      this.elapsedSeconds = Math.floor((Date.now() - this.startTime) / 1000);
      this.onStateChange({
        isRecording: true,
        elapsedSeconds: this.elapsedSeconds,
        formattedTime: this.formatTime(this.elapsedSeconds)
      });
    }, 1000);
    
    this.onStateChange({
      isRecording: true,
      elapsedSeconds: 0,
      formattedTime: '0:00'
    });
    
    return true;
  }

  stopRecording() {
    if (!this.isRecording || !this.mediaRecorder) return;
    
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    
    this.isRecording = false;
    this.mediaRecorder.stop();
    
    this.onStateChange({
      isRecording: false,
      elapsedSeconds: this.elapsedSeconds,
      formattedTime: this.formatTime(this.elapsedSeconds)
    });
  }

  processRecording() {
    const mimeType = this.mediaRecorder.mimeType || (this.mode === 'video' ? 'video/webm' : 'audio/webm');
    this.recordedBlob = new Blob(this.recordedChunks, { type: mimeType });
    this.recordedUrl = URL.createObjectURL(this.recordedBlob);
    this.hasRecording = true;
    
    this.onRecordingReady({
      blob: this.recordedBlob,
      url: this.recordedUrl,
      duration: this.elapsedSeconds,
      mode: this.mode,
      mimeType: mimeType,
      size: this.recordedBlob.size
    });
  }

  reset() {
    this.stopRecording();
    
    if (this.recordedUrl) {
      URL.revokeObjectURL(this.recordedUrl);
      this.recordedUrl = null;
    }
    
    this.recordedBlob = null;
    this.recordedChunks = [];
    this.hasRecording = false;
    this.elapsedSeconds = 0;
    
    this.onStateChange({
      isRecording: false,
      elapsedSeconds: 0,
      formattedTime: '0:00',
      hasRecording: false
    });
  }

  releaseMedia() {
    this.reset();
    
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
  }

  getDownloadFilename(unitId, exerciseName) {
    const now = new Date();
    const dateStr = now.getFullYear().toString() +
      (now.getMonth() + 1).toString().padStart(2, '0') +
      now.getDate().toString().padStart(2, '0');
    const timeStr = now.getHours().toString().padStart(2, '0') +
      now.getMinutes().toString().padStart(2, '0');
    
    const modeStr = this.mode === 'video' ? '錄影' : '錄音';
    const ext = this.getFileExtension();
    const unitStr = unitId ? `Unit${String(unitId).padStart(2, '0')}` : 'Practice';
    
    return `${unitStr}_${modeStr}_${dateStr}_${timeStr}.${ext}`;
  }

  getFileExtension() {
    if (!this.recordedBlob) return 'webm';
    const mimeType = this.recordedBlob.type;
    if (mimeType.includes('mp4')) return 'mp4';
    if (mimeType.includes('ogg')) return 'ogg';
    return 'webm';
  }

  downloadRecording(unitId, exerciseName) {
    if (!this.recordedBlob || !this.recordedUrl) return;
    
    const filename = this.getDownloadFilename(unitId, exerciseName);
    const a = document.createElement('a');
    a.href = this.recordedUrl;
    a.download = filename;
    a.click();
  }

  async getBase64() {
    if (!this.recordedBlob) return null;
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(this.recordedBlob);
    });
  }

  getBestMimeType() {
    const videoTypes = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4'
    ];
    
    const audioTypes = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4'
    ];
    
    const types = this.mode === 'video' ? videoTypes : audioTypes;
    
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    
    return this.mode === 'video' ? 'video/webm' : 'audio/webm';
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }
}

class SubmissionManager {
  constructor() {
    this.gasUrl = localStorage.getItem('trumpet_gas_url') || '';
  }

  getGasUrl() {
    return this.gasUrl;
  }

  setGasUrl(url) {
    this.gasUrl = url;
    localStorage.setItem('trumpet_gas_url', url);
  }

  hasGasUrl() {
    return this.gasUrl && this.gasUrl.trim().length > 0;
  }

  async submitToGas(data, onProgress) {
    if (!this.hasGasUrl()) {
      throw new Error('請先設定 Google Apps Script 網址，或先點下方下載檔案傳給導師。');
    }
    
    const payload = {
      unitId: data.unitId,
      exerciseName: data.exerciseName,
      note: data.note || '',
      recordingType: data.recordingType,
      recordingData: data.base64,
      filename: data.filename,
      timestamp: new Date().toISOString()
    };
    
    if (onProgress) onProgress({ status: 'uploading', message: '正在上傳...' });
    
    try {
      const response = await fetch(this.gasUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      if (onProgress) onProgress({ status: 'success', message: '上傳成功！導師將收到您的驗收紀錄。' });
      return { success: true };
      
    } catch (error) {
      const errorMsg = '上傳失敗：' + error.message + '。請檢查網路連線或 GAS 網址是否正確。';
      if (onProgress) onProgress({ status: 'error', message: errorMsg });
      throw new Error(errorMsg);
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PracticeRecorder, SubmissionManager };
}
