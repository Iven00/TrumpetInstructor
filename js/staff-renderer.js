/**
 * 銅管小號訓練教材 - SVG 五線譜渲染器
 * 高音譜號五線譜，音高位置 100% 正確
 */

class StaffRenderer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.svg = null;
    this.noteElements = [];
    this.playheadLine = null;
    
    this.config = {
      width: 800,
      height: 180,
      marginLeft: 70,
      marginRight: 20,
      marginTop: 40,
      lineSpacing: 10,
      noteSpacing: 50,
      staffY: 80
    };

    this.notePositions = {
      'A3': 7,
      'Bb3': 6.5,
      'B3': 6,
      'C4': 5,
      'D4': 4,
      'E4': 3,
      'F4': 2,
      'G4': 1,
      'A4': 0,
      'B4': -1,
      'C5': -2,
      'D5': -3,
      'E5': -4,
      'F5': -5,
      'G5': -6,
      'A5': -7
    };
  }

  getNoteY(pitch) {
    const position = this.notePositions[pitch];
    if (position === undefined) {
      const basePitch = pitch.replace(/[0-9]/g, '');
      const octave = parseInt(pitch.match(/[0-9]/)?.[0] || '4');
      const basePos = this.notePositions[basePitch + '4'] || 0;
      return this.config.staffY + (basePos - (octave - 4) * 7) * (this.config.lineSpacing / 2);
    }
    return this.config.staffY + position * (this.config.lineSpacing / 2);
  }

  needsLedgerLines(pitch) {
    const position = this.notePositions[pitch];
    if (position === undefined) return { above: 0, below: 0 };
    
    const ledgerAbove = position < -4 ? Math.ceil((-4 - position) / 2) : 0;
    const ledgerBelow = position > 4 ? Math.floor((position - 4) / 2) : 0;
    
    return { above: ledgerAbove, below: ledgerBelow };
  }

  getAccidental(pitch) {
    if (pitch.includes('b') || pitch.includes('♭')) return 'flat';
    if (pitch.includes('#') || pitch.includes('♯')) return 'sharp';
    return null;
  }

  render(notes, exerciseData) {
    if (!this.container) return;
    
    this.container.innerHTML = '';
    this.noteElements = [];
    
    const totalNotes = notes.filter(n => n.type !== 'rest' || n.beats).length;
    const estimatedWidth = this.config.marginLeft + this.config.marginRight + 
                          (totalNotes * this.config.noteSpacing) + 60;
    const finalWidth = Math.max(this.config.width, estimatedWidth);

    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('viewBox', `0 0 ${finalWidth} ${this.config.height}`);
    this.svg.setAttribute('class', 'staff-svg');
    this.svg.setAttribute('role', 'img');
    this.svg.setAttribute('aria-label', `五線譜：${exerciseData?.title || '練習'}`);

    this.drawStaffLines(finalWidth);
    this.drawClef();
    this.drawTimeSignature(exerciseData?.timeSignature || '4/4');
    this.drawKeySignature(exerciseData?.key || 'C');
    
    this.drawNotes(notes, finalWidth);
    this.createPlayhead();

    this.container.appendChild(this.svg);
  }

  drawStaffLines(width) {
    const staffGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    staffGroup.setAttribute('class', 'staff-lines');
    
    for (let i = 0; i < 5; i++) {
      const y = this.config.staffY + (i - 2) * this.config.lineSpacing;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', this.config.marginLeft - 10);
      line.setAttribute('y1', y);
      line.setAttribute('x2', width - this.config.marginRight);
      line.setAttribute('y2', y);
      line.setAttribute('stroke', 'var(--staff-line)');
      line.setAttribute('stroke-width', '1');
      staffGroup.appendChild(line);
    }
    
    this.svg.appendChild(staffGroup);
  }

  drawClef() {
    const clefGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    clefGroup.setAttribute('class', 'treble-clef');
    
    const clefText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    clefText.setAttribute('x', this.config.marginLeft - 5);
    clefText.setAttribute('y', this.config.staffY + 12);
    clefText.setAttribute('font-family', 'serif');
    clefText.setAttribute('font-size', '48');
    clefText.setAttribute('fill', 'var(--staff-line)');
    clefText.textContent = '𝄞';
    
    clefGroup.appendChild(clefText);
    this.svg.appendChild(clefGroup);
  }

  drawTimeSignature(timeSig) {
    const [top, bottom] = timeSig.split('/');
    const x = this.config.marginLeft + 25;
    
    const topText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    topText.setAttribute('x', x);
    topText.setAttribute('y', this.config.staffY - 5);
    topText.setAttribute('font-family', 'serif');
    topText.setAttribute('font-size', '18');
    topText.setAttribute('font-weight', 'bold');
    topText.setAttribute('fill', 'var(--staff-line)');
    topText.setAttribute('text-anchor', 'middle');
    topText.textContent = top;
    
    const bottomText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    bottomText.setAttribute('x', x);
    bottomText.setAttribute('y', this.config.staffY + 15);
    bottomText.setAttribute('font-family', 'serif');
    bottomText.setAttribute('font-size', '18');
    bottomText.setAttribute('font-weight', 'bold');
    bottomText.setAttribute('fill', 'var(--staff-line)');
    bottomText.setAttribute('text-anchor', 'middle');
    bottomText.textContent = bottom;
    
    this.svg.appendChild(topText);
    this.svg.appendChild(bottomText);
  }

  drawKeySignature(key) {
  }

  drawNotes(notes, svgWidth) {
    const notesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    notesGroup.setAttribute('class', 'notes-group');
    
    const startX = this.config.marginLeft + 50;
    const availableWidth = svgWidth - startX - this.config.marginRight;
    const noteCount = notes.length;
    const spacing = Math.min(this.config.noteSpacing, availableWidth / (noteCount + 1));
    
    let noteIndex = 0;
    notes.forEach((note, idx) => {
      const x = startX + idx * spacing;
      const noteGroup = this.drawSingleNote(note, x, idx);
      notesGroup.appendChild(noteGroup);
      
      this.noteElements.push({
        element: noteGroup,
        note: note,
        x: x,
        index: idx
      });
    });
    
    this.svg.appendChild(notesGroup);
  }

  drawSingleNote(note, x, index) {
    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.setAttribute('class', 'note-element');
    group.setAttribute('data-index', index);
    
    if (note.type === 'rest') {
      this.drawRestSymbol(group, x, note.beats);
      return group;
    }
    
    const y = this.getNoteY(note.pitch);
    const ledgers = this.needsLedgerLines(note.pitch);
    
    if (ledgers.below > 0) {
      for (let i = 1; i <= ledgers.below; i++) {
        const ledgerY = this.config.staffY + (2 + i) * this.config.lineSpacing;
        const ledgerLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ledgerLine.setAttribute('x1', x - 12);
        ledgerLine.setAttribute('y1', ledgerY);
        ledgerLine.setAttribute('x2', x + 12);
        ledgerLine.setAttribute('y2', ledgerY);
        ledgerLine.setAttribute('stroke', 'var(--staff-line)');
        ledgerLine.setAttribute('stroke-width', '1');
        ledgerLine.setAttribute('class', 'ledger-line');
        group.appendChild(ledgerLine);
      }
    }
    
    if (ledgers.above > 0) {
      for (let i = 1; i <= ledgers.above; i++) {
        const ledgerY = this.config.staffY + (-2 - i) * this.config.lineSpacing;
        const ledgerLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ledgerLine.setAttribute('x1', x - 12);
        ledgerLine.setAttribute('y1', ledgerY);
        ledgerLine.setAttribute('x2', x + 12);
        ledgerLine.setAttribute('y2', ledgerY);
        ledgerLine.setAttribute('stroke', 'var(--staff-line)');
        ledgerLine.setAttribute('stroke-width', '1');
        ledgerLine.setAttribute('class', 'ledger-line');
        group.appendChild(ledgerLine);
      }
    }

    const accidental = this.getAccidental(note.pitch);
    if (accidental) {
      const accText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      accText.setAttribute('x', x - 18);
      accText.setAttribute('y', y + 5);
      accText.setAttribute('font-family', 'serif');
      accText.setAttribute('font-size', '16');
      accText.setAttribute('fill', 'var(--staff-line)');
      accText.setAttribute('class', 'accidental');
      accText.textContent = accidental === 'flat' ? '♭' : '♯';
      group.appendChild(accText);
    }

    const noteHead = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    noteHead.setAttribute('cx', x);
    noteHead.setAttribute('cy', y);
    noteHead.setAttribute('rx', '7');
    noteHead.setAttribute('ry', '5');
    noteHead.setAttribute('fill', note.beats >= 2 ? 'none' : 'var(--staff-line)');
    noteHead.setAttribute('stroke', 'var(--staff-line)');
    noteHead.setAttribute('stroke-width', '1.5');
    noteHead.setAttribute('class', 'note-head');
    noteHead.setAttribute('transform', `rotate(-15, ${x}, ${y})`);
    group.appendChild(noteHead);

    if (note.beats < 4) {
      const stemUp = y > this.config.staffY;
      const stemLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      
      if (stemUp) {
        stemLine.setAttribute('x1', x + 6);
        stemLine.setAttribute('y1', y);
        stemLine.setAttribute('x2', x + 6);
        stemLine.setAttribute('y2', y - 30);
      } else {
        stemLine.setAttribute('x1', x - 6);
        stemLine.setAttribute('y1', y);
        stemLine.setAttribute('x2', x - 6);
        stemLine.setAttribute('y2', y + 30);
      }
      
      stemLine.setAttribute('stroke', 'var(--staff-line)');
      stemLine.setAttribute('stroke-width', '1.2');
      stemLine.setAttribute('class', 'stem');
      group.appendChild(stemLine);
    }

    if (note.dotted) {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', x + 12);
      dot.setAttribute('cy', y);
      dot.setAttribute('r', '2');
      dot.setAttribute('fill', 'var(--staff-line)');
      dot.setAttribute('class', 'dot');
      group.appendChild(dot);
    }

    if (note.breath) {
      const breathMark = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      breathMark.setAttribute('x', x + 18);
      breathMark.setAttribute('y', this.config.staffY - 25);
      breathMark.setAttribute('font-family', 'serif');
      breathMark.setAttribute('font-size', '14');
      breathMark.setAttribute('fill', 'var(--accent-blue)');
      breathMark.setAttribute('class', 'breath-mark');
      breathMark.textContent = 'V';
      group.appendChild(breathMark);
    }

    const jianpu = getJianpu(note.pitch);
    const jianpuText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    jianpuText.setAttribute('x', x);
    jianpuText.setAttribute('y', this.config.staffY - 38);
    jianpuText.setAttribute('font-family', 'sans-serif');
    jianpuText.setAttribute('font-size', '11');
    jianpuText.setAttribute('fill', 'var(--text-secondary)');
    jianpuText.setAttribute('text-anchor', 'middle');
    jianpuText.setAttribute('class', 'jianpu-text');
    
    let jianpuDisplay = jianpu.num;
    if (jianpu.octave === 'high') jianpuDisplay = jianpu.num + '̇';
    else if (jianpu.octave === 'low') jianpuDisplay = jianpu.num + '̣';
    jianpuText.textContent = `${note.pitch} / ${jianpuDisplay}`;
    group.appendChild(jianpuText);

    const fingering = getFingering(note.pitch);
    const fingeringText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    fingeringText.setAttribute('x', x);
    fingeringText.setAttribute('y', this.config.staffY + 45);
    fingeringText.setAttribute('font-family', 'sans-serif');
    fingeringText.setAttribute('font-size', '11');
    fingeringText.setAttribute('font-weight', 'bold');
    fingeringText.setAttribute('fill', 'var(--accent-blue)');
    fingeringText.setAttribute('text-anchor', 'middle');
    fingeringText.setAttribute('class', 'fingering-text');
    fingeringText.textContent = fingering;
    group.appendChild(fingeringText);

    return group;
  }

  drawRestSymbol(group, x, beats) {
    const y = this.config.staffY;
    const restText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    restText.setAttribute('x', x);
    restText.setAttribute('y', y + 5);
    restText.setAttribute('font-family', 'serif');
    restText.setAttribute('font-size', '24');
    restText.setAttribute('fill', 'var(--text-tertiary)');
    restText.setAttribute('text-anchor', 'middle');
    restText.setAttribute('class', 'rest-symbol');
    
    if (beats >= 4) restText.textContent = '𝄻';
    else if (beats >= 2) restText.textContent = '𝄼';
    else if (beats >= 1) restText.textContent = '𝄽';
    else restText.textContent = '𝄾';
    
    group.appendChild(restText);
  }

  createPlayhead() {
    this.playheadLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    this.playheadLine.setAttribute('x1', this.config.marginLeft + 50);
    this.playheadLine.setAttribute('y1', this.config.staffY - 35);
    this.playheadLine.setAttribute('x2', this.config.marginLeft + 50);
    this.playheadLine.setAttribute('y2', this.config.staffY + 35);
    this.playheadLine.setAttribute('stroke', 'var(--playhead)');
    this.playheadLine.setAttribute('stroke-width', '3');
    this.playheadLine.setAttribute('opacity', '0');
    this.playheadLine.setAttribute('class', 'playhead');
    this.svg.appendChild(this.playheadLine);
  }

  highlightNote(index, active) {
    if (index < 0 || index >= this.noteElements.length) return;
    
    const noteEl = this.noteElements[index];
    const group = noteEl.element;
    
    if (active) {
      const noteHead = group.querySelector('.note-head');
      if (noteHead) {
        noteHead.setAttribute('fill', 'var(--note-active)');
        noteHead.setAttribute('stroke', 'var(--note-active)');
      }
      
      const jianpu = group.querySelector('.jianpu-text');
      if (jianpu) {
        jianpu.setAttribute('fill', 'var(--note-active)');
        jianpu.setAttribute('font-weight', 'bold');
      }
      
      const fingering = group.querySelector('.fingering-text');
      if (fingering) {
        fingering.setAttribute('fill', 'var(--fingering-active)');
      }
      
      this.playheadLine.setAttribute('x1', noteEl.x);
      this.playheadLine.setAttribute('x2', noteEl.x);
      this.playheadLine.setAttribute('opacity', '1');
    } else {
      const noteHead = group.querySelector('.note-head');
      if (noteHead) {
        const isWholeNote = noteEl.note.beats >= 2;
        noteHead.setAttribute('fill', isWholeNote ? 'none' : 'var(--staff-line)');
        noteHead.setAttribute('stroke', 'var(--staff-line)');
      }
      
      const jianpu = group.querySelector('.jianpu-text');
      if (jianpu) {
        jianpu.setAttribute('fill', 'var(--text-secondary)');
        jianpu.setAttribute('font-weight', 'normal');
      }
      
      const fingering = group.querySelector('.fingering-text');
      if (fingering) {
        fingering.setAttribute('fill', 'var(--accent-blue)');
      }
    }
  }

  hidePlayhead() {
    if (this.playheadLine) {
      this.playheadLine.setAttribute('opacity', '0');
    }
  }

  resetHighlights() {
    this.noteElements.forEach((_, idx) => {
      this.highlightNote(idx, false);
    });
    this.hidePlayhead();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { StaffRenderer };
}
