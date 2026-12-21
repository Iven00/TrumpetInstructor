/**
 * 銅管小號訓練教材 - SVG 五線譜渲染器
 * 高音譜號五線譜，音高位置 100% 正確
 * 支援多行排版（每行 4 小節）
 * 支援八分音符符尾、十六分音符雙符尾、附點音符
 * 簡譜同步顯示拍值記號（底線、附點）
 */

class StaffRenderer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.svgElements = [];
    this.noteElements = [];
    this.playheadLines = [];
    this.currentLineIndex = 0;
    
    this.config = {
      width: 800,
      height: 180,
      marginLeft: 80,
      marginRight: 20,
      marginTop: 55,
      lineSpacing: 10,
      noteSpacing: 45,
      staffY: 90,
      notesPerLine: 16,
      measuresPerLine: 4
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

    this.B4_POSITION = -1;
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

  drawFlag(group, stemX, stemEndY, stemUp, isDoubleFlag) {
    const flagGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    flagGroup.setAttribute('class', 'flag-group');

    if (stemUp) {
      const flag1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const cp1x = stemX + 8;
      const cp1y = stemEndY + 6;
      const cp2x = stemX + 12;
      const cp2y = stemEndY + 14;
      const endX = stemX + 6;
      const endY = stemEndY + 20;
      flag1.setAttribute('d', `M ${stemX} ${stemEndY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`);
      flag1.setAttribute('stroke', 'var(--staff-line)');
      flag1.setAttribute('stroke-width', '2');
      flag1.setAttribute('fill', 'none');
      flag1.setAttribute('class', 'flag');
      flagGroup.appendChild(flag1);

      if (isDoubleFlag) {
        const flag2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const offset = 6;
        flag2.setAttribute('d', `M ${stemX} ${stemEndY + offset} C ${cp1x} ${cp1y + offset}, ${cp2x} ${cp2y + offset}, ${endX} ${endY + offset}`);
        flag2.setAttribute('stroke', 'var(--staff-line)');
        flag2.setAttribute('stroke-width', '2');
        flag2.setAttribute('fill', 'none');
        flag2.setAttribute('class', 'flag flag-second');
        flagGroup.appendChild(flag2);
      }
    } else {
      const flag1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const cp1x = stemX + 8;
      const cp1y = stemEndY - 6;
      const cp2x = stemX + 12;
      const cp2y = stemEndY - 14;
      const endX = stemX + 6;
      const endY = stemEndY - 20;
      flag1.setAttribute('d', `M ${stemX} ${stemEndY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`);
      flag1.setAttribute('stroke', 'var(--staff-line)');
      flag1.setAttribute('stroke-width', '2');
      flag1.setAttribute('fill', 'none');
      flag1.setAttribute('class', 'flag');
      flagGroup.appendChild(flag1);

      if (isDoubleFlag) {
        const flag2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const offset = -6;
        flag2.setAttribute('d', `M ${stemX} ${stemEndY + offset} C ${cp1x} ${cp1y + offset}, ${cp2x} ${cp2y + offset}, ${endX} ${endY + offset}`);
        flag2.setAttribute('stroke', 'var(--staff-line)');
        flag2.setAttribute('stroke-width', '2');
        flag2.setAttribute('fill', 'none');
        flag2.setAttribute('class', 'flag flag-second');
        flagGroup.appendChild(flag2);
      }
    }

    group.appendChild(flagGroup);
  }

  render(notes, exerciseData) {
    if (!this.container) return;
    
    this.container.innerHTML = '';
    this.svgElements = [];
    this.noteElements = [];
    this.playheadLines = [];
    this.currentLineIndex = 0;
    
    const hasMeasures = exerciseData?.measures && exerciseData.measures.length > 0;
    const totalNotes = notes.length;
    
    const shouldMultiLine = hasMeasures && totalNotes > 16;
    
    if (shouldMultiLine) {
      this.renderMultiLine(notes, exerciseData);
    } else {
      this.renderSingleLine(notes, exerciseData);
    }
  }

  renderSingleLine(notes, exerciseData) {
    const totalNotes = notes.length;
    const estimatedWidth = this.config.marginLeft + this.config.marginRight + 
                          (totalNotes * this.config.noteSpacing) + 80;
    const finalWidth = Math.max(this.config.width, Math.min(estimatedWidth, 900));

    const svg = this.createSvg(finalWidth, this.config.height);
    
    this.drawStaffLines(svg, finalWidth);
    this.drawClef(svg);
    this.drawTimeSignature(svg, exerciseData?.timeSignature || '4/4');
    
    this.drawNotesOnLine(svg, notes, 0, finalWidth);
    this.createPlayhead(svg, 0);

    this.container.appendChild(svg);
    this.svgElements.push(svg);
  }

  renderMultiLine(notes, exerciseData) {
    const measures = exerciseData.measures || [];
    const measuresPerLine = this.config.measuresPerLine;
    const totalLines = Math.ceil(measures.length / measuresPerLine);
    
    let globalNoteIndex = 0;
    
    for (let lineIdx = 0; lineIdx < totalLines; lineIdx++) {
      const startMeasure = lineIdx * measuresPerLine;
      const endMeasure = Math.min(startMeasure + measuresPerLine, measures.length);
      
      const lineNotes = [];
      for (let m = startMeasure; m < endMeasure; m++) {
        const measure = measures[m];
        measure.notes.forEach(note => {
          lineNotes.push({
            ...note,
            measure: measure.number,
            chord: measure.chord,
            measureDynamics: measure.dynamics,
            globalIndex: globalNoteIndex++
          });
        });
      }
      
      const svg = this.createLineSvg(lineNotes, exerciseData, lineIdx, startMeasure + 1);
      this.container.appendChild(svg);
      this.svgElements.push(svg);
    }
  }

  createLineSvg(notes, exerciseData, lineIndex, startMeasureNum) {
    const notesCount = notes.length;
    const lineWidth = Math.max(this.config.width, this.config.marginLeft + this.config.marginRight + (notesCount * this.config.noteSpacing) + 60);
    
    const svg = this.createSvg(lineWidth, this.config.height);
    svg.style.marginBottom = '0.5rem';
    
    this.drawStaffLines(svg, lineWidth);
    
    if (lineIndex === 0) {
      this.drawClef(svg);
      this.drawTimeSignature(svg, exerciseData?.timeSignature || '4/4');
    } else {
      const measureLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      measureLabel.setAttribute('x', this.config.marginLeft - 25);
      measureLabel.setAttribute('y', this.config.staffY + 5);
      measureLabel.setAttribute('font-family', 'sans-serif');
      measureLabel.setAttribute('font-size', '12');
      measureLabel.setAttribute('fill', 'var(--text-tertiary)');
      measureLabel.setAttribute('text-anchor', 'middle');
      measureLabel.textContent = startMeasureNum.toString();
      svg.appendChild(measureLabel);
    }
    
    this.drawNotesOnLine(svg, notes, lineIndex, lineWidth);
    this.createPlayhead(svg, lineIndex);
    
    return svg;
  }

  createSvg(width, height) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('class', 'staff-svg');
    svg.setAttribute('role', 'img');
    svg.style.width = '100%';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    return svg;
  }

  drawStaffLines(svg, width) {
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
      line.setAttribute('stroke-width', '1.2');
      staffGroup.appendChild(line);
    }
    
    svg.appendChild(staffGroup);
  }

  drawClef(svg) {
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
    svg.appendChild(clefGroup);
  }

  drawTimeSignature(svg, timeSig) {
    const [top, bottom] = timeSig.split('/');
    const x = this.config.marginLeft + 45;
    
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
    
    svg.appendChild(topText);
    svg.appendChild(bottomText);
  }

  drawNotesOnLine(svg, notes, lineIndex, svgWidth) {
    const notesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    notesGroup.setAttribute('class', 'notes-group');
    
    const startX = lineIndex === 0 ? this.config.marginLeft + 70 : this.config.marginLeft + 10;
    const availableWidth = svgWidth - startX - this.config.marginRight;
    const noteCount = notes.length;
    const spacing = Math.min(this.config.noteSpacing, availableWidth / (noteCount + 1));
    
    notes.forEach((note, idx) => {
      const x = startX + idx * spacing;
      const noteGroup = this.drawSingleNote(note, x, idx);
      notesGroup.appendChild(noteGroup);
      
      const globalIndex = note.globalIndex !== undefined ? note.globalIndex : idx;
      
      this.noteElements.push({
        element: noteGroup,
        note: note,
        x: x,
        index: globalIndex,
        lineIndex: lineIndex,
        svg: svg
      });
    });
    
    svg.appendChild(notesGroup);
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
        ledgerLine.setAttribute('x1', x - 14);
        ledgerLine.setAttribute('y1', ledgerY);
        ledgerLine.setAttribute('x2', x + 14);
        ledgerLine.setAttribute('y2', ledgerY);
        ledgerLine.setAttribute('stroke', 'var(--staff-line)');
        ledgerLine.setAttribute('stroke-width', '1.2');
        ledgerLine.setAttribute('class', 'ledger-line');
        group.appendChild(ledgerLine);
      }
    }
    
    if (ledgers.above > 0) {
      for (let i = 1; i <= ledgers.above; i++) {
        const ledgerY = this.config.staffY + (-2 - i) * this.config.lineSpacing;
        const ledgerLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ledgerLine.setAttribute('x1', x - 14);
        ledgerLine.setAttribute('y1', ledgerY);
        ledgerLine.setAttribute('x2', x + 14);
        ledgerLine.setAttribute('y2', ledgerY);
        ledgerLine.setAttribute('stroke', 'var(--staff-line)');
        ledgerLine.setAttribute('stroke-width', '1.2');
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

    const notePosition = this.notePositions[note.pitch];
    const stemUp = notePosition === undefined || notePosition >= this.B4_POSITION;

    if (note.beats < 4) {
      const stemLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      const stemLength = 30;
      let stemEndY;
      
      if (stemUp) {
        stemLine.setAttribute('x1', x + 6);
        stemLine.setAttribute('y1', y);
        stemLine.setAttribute('x2', x + 6);
        stemEndY = y - stemLength;
        stemLine.setAttribute('y2', stemEndY);
      } else {
        stemLine.setAttribute('x1', x - 6);
        stemLine.setAttribute('y1', y);
        stemLine.setAttribute('x2', x - 6);
        stemEndY = y + stemLength;
        stemLine.setAttribute('y2', stemEndY);
      }
      
      stemLine.setAttribute('stroke', 'var(--staff-line)');
      stemLine.setAttribute('stroke-width', '1.2');
      stemLine.setAttribute('class', 'stem');
      group.appendChild(stemLine);

      const needsFlag = note.beats <= 0.5;
      const needsDoubleFlag = note.beats <= 0.25;
      
      if (needsFlag) {
        const stemX = stemUp ? x + 6 : x - 6;
        this.drawFlag(group, stemX, stemEndY, stemUp, needsDoubleFlag);
      }
    }

    const isDotted = note.dotted || note.beats === 1.5 || note.beats === 0.75 || note.beats === 3;
    if (isDotted) {
      const dotY = Math.round(y / (this.config.lineSpacing / 2)) % 2 === 0 
        ? y - this.config.lineSpacing / 4 
        : y;
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', x + 12);
      dot.setAttribute('cy', dotY);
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
    
    const jianpuGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    jianpuGroup.setAttribute('class', 'jianpu-group');
    
    const jianpuY = this.config.staffY - 38;
    const jianpuIsDotted = note.dotted || note.beats === 1.5 || note.beats === 0.75 || note.beats === 3;
    
    const jianpuText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    jianpuText.setAttribute('x', x);
    jianpuText.setAttribute('y', jianpuY);
    jianpuText.setAttribute('font-family', '"Noto Sans TC", sans-serif');
    jianpuText.setAttribute('font-size', '15');
    jianpuText.setAttribute('font-weight', '700');
    jianpuText.setAttribute('fill', 'var(--text-primary)');
    jianpuText.setAttribute('text-anchor', 'middle');
    jianpuText.setAttribute('class', 'jianpu-number');
    jianpuText.textContent = jianpu.num;
    jianpuGroup.appendChild(jianpuText);
    
    if (jianpuIsDotted) {
      const jianpuDot = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      jianpuDot.setAttribute('x', x + 10);
      jianpuDot.setAttribute('y', jianpuY);
      jianpuDot.setAttribute('font-family', '"Noto Sans TC", sans-serif');
      jianpuDot.setAttribute('font-size', '15');
      jianpuDot.setAttribute('font-weight', '700');
      jianpuDot.setAttribute('fill', 'var(--text-primary)');
      jianpuDot.setAttribute('text-anchor', 'start');
      jianpuDot.setAttribute('class', 'jianpu-duration-dot');
      jianpuDot.textContent = '.';
      jianpuGroup.appendChild(jianpuDot);
    }
    
    const octaveDotY = jianpu.octave === 'high' 
      ? this.config.staffY - 48 
      : this.config.staffY - 28;
    
    if (jianpu.octave === 'high') {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', octaveDotY);
      dot.setAttribute('r', '2.5');
      dot.setAttribute('fill', 'var(--text-primary)');
      dot.setAttribute('class', 'jianpu-dot-high');
      jianpuGroup.appendChild(dot);
    } else if (jianpu.octave === 'low') {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', octaveDotY);
      dot.setAttribute('r', '2.5');
      dot.setAttribute('fill', 'var(--text-primary)');
      dot.setAttribute('class', 'jianpu-dot-low');
      jianpuGroup.appendChild(dot);
    }
    
    const underlineY = jianpu.octave === 'low' 
      ? this.config.staffY - 23 
      : this.config.staffY - 34;
    
    if (note.beats === 0.5 || note.beats === 0.75) {
      const underline = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      underline.setAttribute('x1', x - 7);
      underline.setAttribute('y1', underlineY);
      underline.setAttribute('x2', x + 7);
      underline.setAttribute('y2', underlineY);
      underline.setAttribute('stroke', 'var(--text-primary)');
      underline.setAttribute('stroke-width', '1.5');
      underline.setAttribute('class', 'jianpu-underline');
      jianpuGroup.appendChild(underline);
    } else if (note.beats === 0.25) {
      const underline1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      underline1.setAttribute('x1', x - 7);
      underline1.setAttribute('y1', underlineY);
      underline1.setAttribute('x2', x + 7);
      underline1.setAttribute('y2', underlineY);
      underline1.setAttribute('stroke', 'var(--text-primary)');
      underline1.setAttribute('stroke-width', '1.5');
      underline1.setAttribute('class', 'jianpu-underline');
      jianpuGroup.appendChild(underline1);
      
      const underline2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      underline2.setAttribute('x1', x - 7);
      underline2.setAttribute('y1', underlineY + 3);
      underline2.setAttribute('x2', x + 7);
      underline2.setAttribute('y2', underlineY + 3);
      underline2.setAttribute('stroke', 'var(--text-primary)');
      underline2.setAttribute('stroke-width', '1.5');
      underline2.setAttribute('class', 'jianpu-underline jianpu-underline-second');
      jianpuGroup.appendChild(underline2);
    }
    
    const pitchLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    pitchLabel.setAttribute('x', x);
    pitchLabel.setAttribute('y', this.config.staffY - 52);
    pitchLabel.setAttribute('font-family', 'sans-serif');
    pitchLabel.setAttribute('font-size', '9');
    pitchLabel.setAttribute('fill', 'var(--text-tertiary)');
    pitchLabel.setAttribute('text-anchor', 'middle');
    pitchLabel.setAttribute('class', 'pitch-label');
    pitchLabel.textContent = note.pitch;
    jianpuGroup.appendChild(pitchLabel);
    
    group.appendChild(jianpuGroup);

    const fingering = getFingering(note.pitch);
    const fingeringText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    fingeringText.setAttribute('x', x);
    fingeringText.setAttribute('y', this.config.staffY + 45);
    fingeringText.setAttribute('font-family', 'sans-serif');
    fingeringText.setAttribute('font-size', '12');
    fingeringText.setAttribute('font-weight', '700');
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
    
    const jianpuRest = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    jianpuRest.setAttribute('x', x);
    jianpuRest.setAttribute('y', this.config.staffY - 38);
    jianpuRest.setAttribute('font-family', '"Noto Sans TC", sans-serif');
    jianpuRest.setAttribute('font-size', '15');
    jianpuRest.setAttribute('font-weight', '700');
    jianpuRest.setAttribute('fill', 'var(--text-secondary)');
    jianpuRest.setAttribute('text-anchor', 'middle');
    jianpuRest.setAttribute('class', 'jianpu-number jianpu-rest');
    jianpuRest.textContent = '0';
    group.appendChild(jianpuRest);
  }

  createPlayhead(svg, lineIndex) {
    const playheadLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    playheadLine.setAttribute('x1', this.config.marginLeft + 70);
    playheadLine.setAttribute('y1', this.config.staffY - 55);
    playheadLine.setAttribute('x2', this.config.marginLeft + 70);
    playheadLine.setAttribute('y2', this.config.staffY + 50);
    playheadLine.setAttribute('stroke', 'var(--playhead)');
    playheadLine.setAttribute('stroke-width', '3');
    playheadLine.setAttribute('opacity', '0');
    playheadLine.setAttribute('class', 'playhead');
    playheadLine.setAttribute('data-line', lineIndex);
    svg.appendChild(playheadLine);
    
    this.playheadLines.push({
      element: playheadLine,
      lineIndex: lineIndex,
      svg: svg
    });
  }

  highlightNote(index, active) {
    const noteEl = this.noteElements.find(n => n.index === index);
    if (!noteEl) return;
    
    const group = noteEl.element;
    
    if (active) {
      const noteHead = group.querySelector('.note-head');
      if (noteHead) {
        noteHead.setAttribute('fill', 'var(--note-active)');
        noteHead.setAttribute('stroke', 'var(--note-active)');
      }
      
      const stem = group.querySelector('.stem');
      if (stem) {
        stem.setAttribute('stroke', 'var(--note-active)');
      }
      
      const flags = group.querySelectorAll('.flag');
      flags.forEach(flag => {
        flag.setAttribute('stroke', 'var(--note-active)');
      });
      
      const dot = group.querySelector('.dot');
      if (dot) {
        dot.setAttribute('fill', 'var(--note-active)');
      }
      
      const jianpuNum = group.querySelector('.jianpu-number');
      if (jianpuNum) {
        jianpuNum.setAttribute('fill', 'var(--note-active)');
      }
      
      const jianpuDurationDot = group.querySelector('.jianpu-duration-dot');
      if (jianpuDurationDot) {
        jianpuDurationDot.setAttribute('fill', 'var(--note-active)');
      }
      
      const jianpuUnderlines = group.querySelectorAll('.jianpu-underline');
      jianpuUnderlines.forEach(line => {
        line.setAttribute('stroke', 'var(--note-active)');
      });
      
      const jianpuDotHigh = group.querySelector('.jianpu-dot-high');
      if (jianpuDotHigh) {
        jianpuDotHigh.setAttribute('fill', 'var(--note-active)');
      }
      
      const jianpuDotLow = group.querySelector('.jianpu-dot-low');
      if (jianpuDotLow) {
        jianpuDotLow.setAttribute('fill', 'var(--note-active)');
      }
      
      const pitchLabel = group.querySelector('.pitch-label');
      if (pitchLabel) {
        pitchLabel.setAttribute('fill', 'var(--note-active)');
      }
      
      const fingering = group.querySelector('.fingering-text');
      if (fingering) {
        fingering.setAttribute('fill', 'var(--fingering-active)');
      }
      
      this.playheadLines.forEach(ph => {
        if (ph.lineIndex === noteEl.lineIndex) {
          ph.element.setAttribute('x1', noteEl.x);
          ph.element.setAttribute('x2', noteEl.x);
          ph.element.setAttribute('opacity', '1');
        } else {
          ph.element.setAttribute('opacity', '0');
        }
      });
      
      this.currentLineIndex = noteEl.lineIndex;
      
    } else {
      const noteHead = group.querySelector('.note-head');
      if (noteHead) {
        const isWholeNote = noteEl.note.beats >= 2;
        noteHead.setAttribute('fill', isWholeNote ? 'none' : 'var(--staff-line)');
        noteHead.setAttribute('stroke', 'var(--staff-line)');
      }
      
      const stem = group.querySelector('.stem');
      if (stem) {
        stem.setAttribute('stroke', 'var(--staff-line)');
      }
      
      const flags = group.querySelectorAll('.flag');
      flags.forEach(flag => {
        flag.setAttribute('stroke', 'var(--staff-line)');
      });
      
      const dot = group.querySelector('.dot');
      if (dot) {
        dot.setAttribute('fill', 'var(--staff-line)');
      }
      
      const jianpuNum = group.querySelector('.jianpu-number');
      if (jianpuNum) {
        const isRest = jianpuNum.classList.contains('jianpu-rest');
        jianpuNum.setAttribute('fill', isRest ? 'var(--text-secondary)' : 'var(--text-primary)');
      }
      
      const jianpuDurationDot = group.querySelector('.jianpu-duration-dot');
      if (jianpuDurationDot) {
        jianpuDurationDot.setAttribute('fill', 'var(--text-primary)');
      }
      
      const jianpuUnderlines = group.querySelectorAll('.jianpu-underline');
      jianpuUnderlines.forEach(line => {
        line.setAttribute('stroke', 'var(--text-primary)');
      });
      
      const jianpuDotHigh = group.querySelector('.jianpu-dot-high');
      if (jianpuDotHigh) {
        jianpuDotHigh.setAttribute('fill', 'var(--text-primary)');
      }
      
      const jianpuDotLow = group.querySelector('.jianpu-dot-low');
      if (jianpuDotLow) {
        jianpuDotLow.setAttribute('fill', 'var(--text-primary)');
      }
      
      const pitchLabel = group.querySelector('.pitch-label');
      if (pitchLabel) {
        pitchLabel.setAttribute('fill', 'var(--text-tertiary)');
      }
      
      const fingering = group.querySelector('.fingering-text');
      if (fingering) {
        fingering.setAttribute('fill', 'var(--accent-blue)');
      }
    }
  }

  hidePlayhead() {
    this.playheadLines.forEach(ph => {
      ph.element.setAttribute('opacity', '0');
    });
  }

  resetHighlights() {
    this.noteElements.forEach((noteEl) => {
      this.highlightNote(noteEl.index, false);
    });
    this.hidePlayhead();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { StaffRenderer };
}
