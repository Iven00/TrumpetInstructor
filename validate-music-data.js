#!/usr/bin/env node
/**
 * 音樂數據驗證腳本
 * 檢查所有練習的小節拍數總和是否為 4，以及音符是否存在於指法表中
 */

const {
  TRUMPET_FINGERINGS,
  NOTE_TO_MIDI,
  JIANPU_MAPPING,
  EXERCISES_DATA
} = require('./js/music-data.js');

let hasErrors = false;

console.log('🎺 開始驗證音樂數據...\n');

// 驗證每個練習
for (const [exerciseId, exercise] of Object.entries(EXERCISES_DATA)) {
  console.log(`檢查練習: ${exerciseId} (${exercise.title})`);
  
  if (exercise.measures) {
    // 有小節結構的練習
    for (const measure of exercise.measures) {
      let totalBeats = 0;
      const noteDetails = [];
      
      for (const note of measure.notes) {
        totalBeats += note.beats;
        
        // 檢查音符是否存在於映射表中（休止符除外）
        if (note.type !== 'rest' && note.pitch) {
          const fingering = TRUMPET_FINGERINGS[note.pitch];
          const midi = NOTE_TO_MIDI[note.pitch];
          const jianpu = JIANPU_MAPPING[note.pitch];
          
          if (!fingering || fingering === '?') {
            console.error(`  ❌ 小節 ${measure.number}: 音符 ${note.pitch} 沒有指法定義！`);
            hasErrors = true;
          }
          if (!midi) {
            console.error(`  ❌ 小節 ${measure.number}: 音符 ${note.pitch} 沒有 MIDI 定義！`);
            hasErrors = true;
          }
          if (!jianpu || jianpu.num === '?') {
            console.error(`  ❌ 小節 ${measure.number}: 音符 ${note.pitch} 沒有簡譜定義！`);
            hasErrors = true;
          }
        }
        
        noteDetails.push(`${note.pitch || 'rest'}:${note.beats}`);
      }
      
      // 檢查拍數總和（允許浮點數誤差）
      if (Math.abs(totalBeats - 4) > 0.001) {
        console.error(`  ❌ 小節 ${measure.number}: 拍數總和為 ${totalBeats}，應該是 4！`);
        console.error(`     音符: ${noteDetails.join(', ')}`);
        hasErrors = true;
      }
    }
  } else if (exercise.notes) {
    // 沒有小節結構的練習（如長音練習）
    for (let i = 0; i < exercise.notes.length; i++) {
      const note = exercise.notes[i];
      
      if (note.type !== 'rest' && note.pitch) {
        const fingering = TRUMPET_FINGERINGS[note.pitch];
        const midi = NOTE_TO_MIDI[note.pitch];
        const jianpu = JIANPU_MAPPING[note.pitch];
        
        if (!fingering || fingering === '?') {
          console.error(`  ❌ 音符 ${i + 1}: ${note.pitch} 沒有指法定義！`);
          hasErrors = true;
        }
        if (!midi) {
          console.error(`  ❌ 音符 ${i + 1}: ${note.pitch} 沒有 MIDI 定義！`);
          hasErrors = true;
        }
        if (!jianpu || jianpu.num === '?') {
          console.error(`  ❌ 音符 ${i + 1}: ${note.pitch} 沒有簡譜定義！`);
          hasErrors = true;
        }
      }
    }
  }
  
  console.log(`  ✅ 檢查完成`);
}

console.log('\n========================================');

if (hasErrors) {
  console.error('\n❌ 驗證失敗！請修正上述錯誤。\n');
  process.exit(1);
} else {
  console.log('\n✅ 所有練習數據驗證通過！\n');
  console.log('統計:');
  console.log(`- 總練習數: ${Object.keys(EXERCISES_DATA).length}`);
  console.log(`- 有指法的音符: ${Object.keys(TRUMPET_FINGERINGS).length}`);
  console.log(`- 有 MIDI 映射: ${Object.keys(NOTE_TO_MIDI).length}`);
  console.log(`- 有簡譜映射: ${Object.keys(JIANPU_MAPPING).length}`);
  process.exit(0);
}
