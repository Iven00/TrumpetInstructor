/**
 * 銅管小號訓練教材 - 音樂資料
 * 所有練習的結構化資料
 */

const TRUMPET_FINGERINGS = {
  'C4': '0',
  'D4': '1+3',
  'E4': '1+2',
  'F4': '1',
  'G4': '0',
  'A4': '1+2',
  'B4': '2',
  'C5': '0',
  'D5': '1+3',
  'E5': '1+2',
  'F5': '1',
  'G5': '0',
  'A3': '1+2',
  'Bb3': '1',
  'B3': '2',
  'F#4': '2',
  'Bb4': '1',
  'Eb4': '2+3',
  'Ab4': '2+3',
  'Eb5': '2+3',
  'Ab5': '2+3'
};

const NOTE_TO_MIDI = {
  'A3': 57, 'Bb3': 58, 'B3': 59,
  'C4': 60, 'Db4': 61, 'D4': 62, 'Eb4': 63, 'E4': 64, 'F4': 65, 'F#4': 66, 'G4': 67, 'Ab4': 68, 'A4': 69, 'Bb4': 70, 'B4': 71,
  'C5': 72, 'Db5': 73, 'D5': 74, 'Eb5': 75, 'E5': 76, 'F5': 77, 'F#5': 78, 'G5': 79, 'Ab5': 80, 'A5': 81, 'Bb5': 82, 'B5': 83,
  'C6': 84
};

const JIANPU_MAPPING = {
  'A3': { num: '6', octave: 'low' },
  'Bb3': { num: '♭7', octave: 'low' },
  'B3': { num: '7', octave: 'low' },
  'C4': { num: '1', octave: 'mid' },
  'D4': { num: '2', octave: 'mid' },
  'E4': { num: '3', octave: 'mid' },
  'F4': { num: '4', octave: 'mid' },
  'G4': { num: '5', octave: 'mid' },
  'A4': { num: '6', octave: 'mid' },
  'B4': { num: '7', octave: 'mid' },
  'C5': { num: '1', octave: 'high' },
  'D5': { num: '2', octave: 'high' },
  'E5': { num: '3', octave: 'high' },
  'F5': { num: '4', octave: 'high' },
  'G5': { num: '5', octave: 'high' },
  'A5': { num: '6', octave: 'high' },
  'Bb4': { num: '♭7', octave: 'mid' },
  'F#4': { num: '#4', octave: 'mid' },
  'Eb4': { num: '♭3', octave: 'mid' },
  'Ab4': { num: '♭6', octave: 'mid' },
  'Eb5': { num: '♭3', octave: 'high' },
  'Ab5': { num: '♭6', octave: 'high' }
};

const UNITS_DATA = {
  1: {
    id: 1,
    title: '氣息、長音與核心音色重建',
    range: 'C4–C5',
    rangeDisplay: '記譜 C4–C5（簡譜 1～1̇）',
    description: '找回腹式呼吸支持、穩定嘴型與集中、溫暖的核心音色；建立「吹 4 拍休 4 拍」的長音習慣。',
    duration: '25 分鐘',
    passingCriteria: [
      '音準穩定：練習一 5 個下行長音每個音的音高從頭到尾不漂移，回放錄音時聽不出明顯偏高或偏低。',
      '長音氣流不晃：每個長音吹滿 4 拍，音量平穩、聲音不抖、不中斷。',
      '高音 1̇ 不硬壓嘴唇：練習二擴展組與〈城市夜風〉第 3、9、11、13 小節的 1̇，音色不緊、音不偏高，吹完號嘴壓痕不明顯。',
      '16 小節完整吹完且換氣點正確：〈城市夜風〉以 ♩=66 從頭到尾吹完，沒有中途停頓；換氣都在標記的 V 處，節奏與節拍器對齊。'
    ],
    logRecords: [
      {
        date: '2026-12-21',
        attempt: '第 0 次（開課基準）',
        observation: '20 年前學過 2 年，目前能穩定吹出記譜 C4–C5（簡譜 1～1̇）。尚未收到本單元吹奏紀錄，音色、氣流與嘴型狀態待第 1 次驗收確認。',
        instruction: '依本單元流程練習 25 分鐘，全程吹休 1:1。先完成練習一長音與練習二基礎組，再練〈城市夜風〉。休息 5–10 分鐘後錄 30–60 秒影片或錄音，並附一句體感。',
        status: '練習中'
      }
    ]
  },
  2: {
    id: 2,
    title: '氣流連貫與音階手指均勻度',
    range: 'C4–C5',
    rangeDisplay: '記譜 C4–C5',
    description: '在 C、G、F 三個大調上，讓手指動作輕、快、同步，音與音之間氣流不斷、音量平均。',
    duration: '25 分鐘',
    passingCriteria: [
      '三個大調音階上下行不錯指、不漏音',
      '相鄰音音量與時值均勻',
      '換氣在樂句處而非隨意中斷',
      '能以穩定速度完整吹奏本單元旋律片段'
    ]
  },
  3: {
    id: 3,
    title: '流行樂輕吐音與斷句歌唱性',
    range: 'C4–D5',
    rangeDisplay: '記譜 C4–D5',
    description: '學會流行樂常用的「輕吐音」——舌頭輕點上門牙後方、心裡念 du，讓音頭清楚但不生硬；並學會依歌詞語氣斷句。',
    duration: '25 分鐘',
    passingCriteria: [
      '吐音音頭柔和、無爆音或氣聲',
      '連音與吐音區分清楚',
      '樂句斷句自然、換氣不趕',
      'D5 能穩定發出且不壓嘴唇'
    ]
  },
  4: {
    id: 4,
    title: '嘴唇圓滑奏與音域輕鬆拓展',
    range: 'C4–F5',
    rangeDisplay: '記譜 C4–D5 拓展到 E5–F5',
    description: '透過不換指法、只靠氣流與舌位的泛音列圓滑奏，建立嘴唇靈活度，把音域輕鬆拓展到記譜 E5–F5。',
    duration: '25 分鐘',
    passingCriteria: [
      '圓滑奏換音平順、無「破音」或卡頓',
      'E5、F5 能以中弱音量穩定發出',
      '高音時嘴角不往兩側拉扯、號嘴無明顯壓痕',
      '吹完後嘴唇不僵硬'
    ]
  },
  5: {
    id: 5,
    title: '流行節奏感、切分音與強弱動態',
    range: 'C4–G5',
    rangeDisplay: '記譜 C4–G5（簡譜高音 5）',
    description: '掌握流行樂的律動——切分音、附點節奏、八分音符的輕重，以及 p / mp / mf / f 與漸強漸弱的控制，讓旋律有起伏。',
    duration: '25 分鐘',
    passingCriteria: [
      '切分與附點節奏準確、與節拍器對齊',
      '強弱變化明顯但音準與音色穩定',
      'G5 能在旋律中出現且不緊繃',
      '整段律動自然有流行感'
    ]
  },
  6: {
    id: 6,
    title: '第一階段總驗收——完整流行抒情曲演繹',
    range: 'C4–G5',
    rangeDisplay: '記譜 C4–G5',
    description: '整合前五單元的音色、氣流、手指、輕吐音、斷句、節奏與強弱，完整演繹一首流行抒情曲，並維持耐力。',
    duration: '25 分鐘',
    passingCriteria: [
      '全曲從頭到尾完整吹完，無中途停頓或明顯失誤',
      '音準、節奏穩定',
      '換氣點與樂句一致',
      '高音段放鬆、音色溫暖',
      '強弱與句法有音樂表現'
    ]
  }
};

const EXERCISES_DATA = {
  'unit1-ex1': {
    id: 'unit1-ex1',
    unitId: 1,
    title: '練習一｜下行長音找共鳴',
    subtitle: '號嘴滑音＋下行長音',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 60,
    dynamics: 'mp',
    instructions: '每音吹 4 拍、休 4 拍',
    notes: [
      { pitch: 'G4', beats: 4, type: 'note' },
      { pitch: null, beats: 4, type: 'rest' },
      { pitch: 'F4', beats: 4, type: 'note' },
      { pitch: null, beats: 4, type: 'rest' },
      { pitch: 'E4', beats: 4, type: 'note' },
      { pitch: null, beats: 4, type: 'rest' },
      { pitch: 'D4', beats: 4, type: 'note' },
      { pitch: null, beats: 4, type: 'rest' },
      { pitch: 'C4', beats: 4, type: 'note' },
      { pitch: null, beats: 4, type: 'rest' }
    ],
    focusPoints: [
      '起音用輕柔的氣流＋舌頭輕點，心裡念「du」，不要「啪」一聲爆出來。',
      '4 拍內音量、音高保持一致，像一條平穩的直線。',
      '休止 4 拍時把嘴唇從號嘴拿開或完全放鬆，讓嘴唇恢復。',
      '下行時每個音都維持同樣的音色厚度，低音不要變虛。'
    ],
    pitfalls: [
      '聲音發抖、忽大忽小：通常是氣息沒撐住，或喉嚨緊。',
      '為了讓聲音「穩」而用力壓嘴唇，聲音會變扁、嘴唇很快累。',
      '腮幫子鼓起來：嘴角要穩住，氣走中間。',
      '跳過休止、一口氣連續吹：回鍋初期容易造成嘴唇疲勞。'
    ],
    feelTip: '吹長音時想像「對著鏡子哈氣」的溫暖氣流；嘴唇中心像在輕輕震動，而不是被壓住。若覺得嘴唇發麻、聲音開始變薄，就多休息一下再繼續。'
  },

  'unit1-ex2-basic': {
    id: 'unit1-ex2-basic',
    unitId: 1,
    title: '練習二｜五音氣流連貫（基礎組）',
    subtitle: 'Flow Study - 基礎組',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 72,
    dynamics: 'mp → mf',
    instructions: '圓滑奏（連音），一口氣圓滑連吹',
    slurred: true,
    notes: [
      { pitch: 'C4', beats: 1, type: 'note' },
      { pitch: 'D4', beats: 1, type: 'note' },
      { pitch: 'E4', beats: 1, type: 'note' },
      { pitch: 'F4', beats: 1, type: 'note' },
      { pitch: 'G4', beats: 4, type: 'note' },
      { pitch: 'G4', beats: 1, type: 'note' },
      { pitch: 'F4', beats: 1, type: 'note' },
      { pitch: 'E4', beats: 1, type: 'note' },
      { pitch: 'D4', beats: 1, type: 'note' },
      { pitch: 'C4', beats: 4, type: 'note', breath: true }
    ],
    focusPoints: [
      '氣流像水一樣不斷流動，音與音之間沒有縫隙、沒有重音。',
      '手指動作輕、快，和換音同時發生。',
      '上行時加快氣流速度，心裡想「ee」的口腔形狀；下行時氣流放緩，但不要洩掉。',
      '基礎組先連吹 3 輪都穩定，再進入擴展組。'
    ],
    pitfalls: [
      '高音 1̇ 硬壓嘴唇：會讓音偏高、音色緊，之後高音更難吹。',
      '每個音都重新吐舌，變成斷開的音階。',
      '手指抬太高或按鍵太用力，造成音與音之間有雜音。',
      '一口氣不夠就硬撐：寧可在 V 處從容換氣。'
    ],
    feelTip: '往高音走時，感覺氣流變「細、快」，而號嘴貼在嘴唇上的壓力幾乎不變。吹完檢查嘴唇：如果號嘴壓痕很深，代表剛才壓太多了。'
  },

  'unit1-ex2-extended': {
    id: 'unit1-ex2-extended',
    unitId: 1,
    title: '練習二｜五音氣流連貫（擴展組）',
    subtitle: 'Flow Study - 擴展組',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 72,
    dynamics: 'mp → mf',
    instructions: '圓滑奏（連音），基礎組穩定後再練',
    slurred: true,
    notes: [
      { pitch: 'C4', beats: 1, type: 'note' },
      { pitch: 'D4', beats: 1, type: 'note' },
      { pitch: 'E4', beats: 1, type: 'note' },
      { pitch: 'F4', beats: 1, type: 'note' },
      { pitch: 'G4', beats: 1, type: 'note' },
      { pitch: 'A4', beats: 1, type: 'note' },
      { pitch: 'B4', beats: 1, type: 'note' },
      { pitch: 'C5', beats: 1, type: 'note' },
      { pitch: 'C5', beats: 1, type: 'note' },
      { pitch: 'B4', beats: 1, type: 'note' },
      { pitch: 'A4', beats: 1, type: 'note' },
      { pitch: 'G4', beats: 1, type: 'note' },
      { pitch: 'F4', beats: 1, type: 'note' },
      { pitch: 'E4', beats: 1, type: 'note' },
      { pitch: 'D4', beats: 1, type: 'note' },
      { pitch: 'C4', beats: 1, type: 'note', breath: true }
    ],
    focusPoints: [
      '氣流像水一樣不斷流動，音與音之間沒有縫隙、沒有重音。',
      '手指動作輕、快，和換音同時發生。',
      '上行時加快氣流速度，心裡想「ee」的口腔形狀；下行時氣流放緩，但不要洩掉。'
    ],
    pitfalls: [
      '高音 1̇ 硬壓嘴唇：會讓音偏高、音色緊，之後高音更難吹。',
      '每個音都重新吐舌，變成斷開的音階。',
      '手指抬太高或按鍵太用力，造成音與音之間有雜音。'
    ],
    feelTip: '往高音走時，感覺氣流變「細、快」，而號嘴貼在嘴唇上的壓力幾乎不變。吹完檢查嘴唇：如果號嘴壓痕很深，代表剛才壓太多了。'
  },

  'unit1-ex3': {
    id: 'unit1-ex3',
    unitId: 1,
    title: '練習三｜流行抒情小品〈城市夜風〉',
    subtitle: '原創 16 小節',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 66,
    dynamics: 'mp / mf',
    instructions: 'C–G–Am–F 和弦進行，抒情地',
    sections: [
      { name: '全曲', startMeasure: 1, endMeasure: 16 },
      { name: '第 1–4 小節', startMeasure: 1, endMeasure: 4 },
      { name: '第 5–8 小節', startMeasure: 5, endMeasure: 8 },
      { name: '第 9–12 小節', startMeasure: 9, endMeasure: 12 },
      { name: '第 13–16 小節', startMeasure: 13, endMeasure: 16 }
    ],
    measures: [
      { number: 1, chord: 'C', dynamics: 'mp', notes: [
        { pitch: 'E4', beats: 1, type: 'note' },
        { pitch: 'G4', beats: 1, type: 'note' },
        { pitch: 'A4', beats: 1.5, type: 'note', dotted: true },
        { pitch: 'G4', beats: 0.5, type: 'note' }
      ]},
      { number: 2, chord: 'G', notes: [
        { pitch: 'G4', beats: 2, type: 'note' },
        { pitch: 'B4', beats: 1, type: 'note' },
        { pitch: 'A4', beats: 1, type: 'note', breath: true }
      ]},
      { number: 3, chord: 'Am', notes: [
        { pitch: 'A4', beats: 1, type: 'note' },
        { pitch: 'C5', beats: 1, type: 'note' },
        { pitch: 'A4', beats: 1, type: 'note' },
        { pitch: 'G4', beats: 1, type: 'note' }
      ]},
      { number: 4, chord: 'F', notes: [
        { pitch: 'F4', beats: 4, type: 'note', breath: true }
      ]},
      { number: 5, chord: 'C', notes: [
        { pitch: 'G4', beats: 1, type: 'note' },
        { pitch: 'E4', beats: 1, type: 'note' },
        { pitch: 'G4', beats: 1, type: 'note' },
        { pitch: 'A4', beats: 1, type: 'note' }
      ]},
      { number: 6, chord: 'G', notes: [
        { pitch: 'B4', beats: 1.5, type: 'note', dotted: true },
        { pitch: 'A4', beats: 0.5, type: 'note' },
        { pitch: 'G4', beats: 2, type: 'note', breath: true }
      ]},
      { number: 7, chord: 'Am', notes: [
        { pitch: 'A4', beats: 0.5, type: 'note' },
        { pitch: 'G4', beats: 0.5, type: 'note' },
        { pitch: 'E4', beats: 1, type: 'note' },
        { pitch: 'D4', beats: 1, type: 'note' },
        { pitch: 'E4', beats: 1, type: 'note' }
      ]},
      { number: 8, chord: 'F', notes: [
        { pitch: 'F4', beats: 4, type: 'note', breath: true }
      ]},
      { number: 9, chord: 'C', dynamics: 'mf', notes: [
        { pitch: 'C5', beats: 2, type: 'note' },
        { pitch: 'B4', beats: 1, type: 'note' },
        { pitch: 'A4', beats: 1, type: 'note' }
      ]},
      { number: 10, chord: 'G', notes: [
        { pitch: 'G4', beats: 2, type: 'note' },
        { pitch: 'B4', beats: 2, type: 'note', breath: true }
      ]},
      { number: 11, chord: 'Am', notes: [
        { pitch: 'A4', beats: 1.5, type: 'note', dotted: true },
        { pitch: 'G4', beats: 0.5, type: 'note' },
        { pitch: 'C5', beats: 2, type: 'note' }
      ]},
      { number: 12, chord: 'F', notes: [
        { pitch: 'A4', beats: 1, type: 'note' },
        { pitch: 'G4', beats: 1, type: 'note' },
        { pitch: 'F4', beats: 2, type: 'note', breath: true }
      ]},
      { number: 13, chord: 'C', dynamics: 'mp', notes: [
        { pitch: 'G4', beats: 1, type: 'note' },
        { pitch: 'A4', beats: 1, type: 'note' },
        { pitch: 'C5', beats: 1, type: 'note' },
        { pitch: 'A4', beats: 1, type: 'note' }
      ]},
      { number: 14, chord: 'G', notes: [
        { pitch: 'G4', beats: 2, type: 'note' },
        { pitch: 'B4', beats: 1, type: 'note' },
        { pitch: 'G4', beats: 1, type: 'note', breath: true }
      ]},
      { number: 15, chord: 'Am', notes: [
        { pitch: 'E4', beats: 1, type: 'note' },
        { pitch: 'G4', beats: 1, type: 'note' },
        { pitch: 'A4', beats: 1, type: 'note' },
        { pitch: 'G4', beats: 1, type: 'note' }
      ]},
      { number: 16, chord: 'F', notes: [
        { pitch: 'C4', beats: 4, type: 'note' }
      ]}
    ],
    focusPoints: [
      '每個樂句像唱一句歌詞：開頭輕起、中間流動、句尾放鬆收音。',
      '在標 V 的地方換氣（每 2 小節一次），吸氣要快而安靜。',
      '附點四分音符要吹滿一拍半，後面的八分音符不要提早。',
      '開節拍器，確認每小節剛好 4 拍。'
    ],
    pitfalls: [
      '看到高音 1̇ 就緊張、聳肩或壓嘴唇。',
      '換氣太晚，下一個樂句的第一個音被吃掉。',
      '每個音都用力吐舌，旋律變得一顆一顆、沒有歌唱感。',
      '長音（第 4、8、16 小節）撐不滿 4 拍或尾音晃動。'
    ],
    feelTip: '想像自己在「輕聲哼唱」這段旋律，小號只是把哼唱放大。吹高音 1̇ 前先在心裡聽到它的音高，身體保持放鬆，不要為了它而憋氣。',
    sectionTips: {
      '第 1–4 小節': '慢速（♩=56）跟著簡譜唱一次，再吹。注意第 1 小節「6. 5」的附點節奏。',
      '第 5–8 小節': '第 7 小節開頭有兩個八分音符「6 5」，要平均、輕巧。',
      '第 9–12 小節': '全曲最高點，第 9 小節的高音 1̇ 用氣流帶出來，音量稍強（mf）但不硬。',
      '第 13–16 小節': '回到 mp，第 16 小節的長音 1 保持 4 拍，慢慢收音。'
    }
  },

  'unit1-cooldown': {
    id: 'unit1-cooldown',
    unitId: 1,
    title: '低音收操｜放鬆嘴唇',
    subtitle: '輕吹低音長音',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 60,
    dynamics: 'p',
    instructions: '每音吹 4 拍、休息，越往下吹越輕',
    notes: [
      { pitch: 'C4', beats: 4, type: 'note' },
      { pitch: 'B3', beats: 4, type: 'note' },
      { pitch: 'Bb3', beats: 4, type: 'note' },
      { pitch: 'A3', beats: 4, type: 'note' }
    ],
    description: '7̣、♭7̣、6̣ 是比中音 1（C4）更低的音：B3、B♭3、A3。越往下吹越輕、越放鬆。'
  },

  'unit2-ex1': {
    id: 'unit2-ex1',
    unitId: 2,
    title: 'C 大調音階上下行',
    subtitle: '手指均勻度訓練',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 72,
    dynamics: 'mf',
    instructions: '四分音符，氣流連貫',
    notes: [
      { pitch: 'C4', beats: 1, type: 'note' },
      { pitch: 'D4', beats: 1, type: 'note' },
      { pitch: 'E4', beats: 1, type: 'note' },
      { pitch: 'F4', beats: 1, type: 'note' },
      { pitch: 'G4', beats: 1, type: 'note' },
      { pitch: 'A4', beats: 1, type: 'note' },
      { pitch: 'B4', beats: 1, type: 'note' },
      { pitch: 'C5', beats: 1, type: 'note' },
      { pitch: 'C5', beats: 1, type: 'note' },
      { pitch: 'B4', beats: 1, type: 'note' },
      { pitch: 'A4', beats: 1, type: 'note' },
      { pitch: 'G4', beats: 1, type: 'note' },
      { pitch: 'F4', beats: 1, type: 'note' },
      { pitch: 'E4', beats: 1, type: 'note' },
      { pitch: 'D4', beats: 1, type: 'note' },
      { pitch: 'C4', beats: 1, type: 'note' }
    ],
    focusPoints: [
      '每個音時值相等，不要有的長有的短。',
      '手指動作輕快，與換音同步。',
      '上行時氣流加速，下行時維持支撐。'
    ],
    pitfalls: [
      '手指動作太大，造成換音延遲。',
      '高音區變緊張，低音區變鬆散。'
    ]
  },

  'unit3-ex1': {
    id: 'unit3-ex1',
    unitId: 3,
    title: '輕吐音與斷句練習',
    subtitle: '連音與輕吐音對照',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 66,
    dynamics: 'mp',
    instructions: '心裡念「du」，舌頭輕點',
    notes: [
      { pitch: 'C4', beats: 1, type: 'note', tongued: true },
      { pitch: 'D4', beats: 1, type: 'note', tongued: true },
      { pitch: 'E4', beats: 1, type: 'note', tongued: true },
      { pitch: 'F4', beats: 1, type: 'note', tongued: true },
      { pitch: 'G4', beats: 2, type: 'note' },
      { pitch: 'A4', beats: 1, type: 'note' },
      { pitch: 'G4', beats: 1, type: 'note', breath: true },
      { pitch: 'F4', beats: 1, type: 'note', tongued: true },
      { pitch: 'E4', beats: 1, type: 'note', tongued: true },
      { pitch: 'D4', beats: 2, type: 'note' },
      { pitch: 'C4', beats: 4, type: 'note' }
    ],
    focusPoints: [
      '輕吐音音頭清晰但不爆。',
      '連音與吐音的對比要明顯。',
      '在樂句處自然換氣。'
    ],
    pitfalls: [
      '吐音太重，聽起來像「ta」而非「du」。',
      '連音處斷開，失去歌唱感。'
    ]
  },

  'unit4-ex1': {
    id: 'unit4-ex1',
    unitId: 4,
    title: '泛音列圓滑奏（指法 0）',
    subtitle: 'C4–G4–C5–E5 圓滑連接',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 60,
    dynamics: 'mp',
    instructions: '不換指法，靠氣流與舌位換音',
    slurred: true,
    notes: [
      { pitch: 'C4', beats: 2, type: 'note' },
      { pitch: 'G4', beats: 2, type: 'note' },
      { pitch: 'C5', beats: 2, type: 'note' },
      { pitch: 'E5', beats: 2, type: 'note' },
      { pitch: 'E5', beats: 2, type: 'note' },
      { pitch: 'C5', beats: 2, type: 'note' },
      { pitch: 'G4', beats: 2, type: 'note' },
      { pitch: 'C4', beats: 2, type: 'note' }
    ],
    focusPoints: [
      '全程指法 0，只靠氣流與舌位換音。',
      '上行時氣流加速、舌位升高（想「ee」）。',
      'E5 用輕柔的中弱音量建立。'
    ],
    pitfalls: [
      '靠壓嘴唇換到高音，音色變緊。',
      '換音處有破音或裂音。'
    ]
  },

  'unit5-ex1': {
    id: 'unit5-ex1',
    unitId: 5,
    title: '切分音與附點節奏',
    subtitle: '流行律動基礎',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 80,
    dynamics: 'mf',
    instructions: '跟節拍器，不搶拍',
    notes: [
      { pitch: 'C4', beats: 1, type: 'note' },
      { pitch: 'E4', beats: 0.5, type: 'note' },
      { pitch: 'G4', beats: 1.5, type: 'note', dotted: true },
      { pitch: 'C5', beats: 1, type: 'note' },
      { pitch: 'G4', beats: 1.5, type: 'note', dotted: true },
      { pitch: 'E4', beats: 0.5, type: 'note' },
      { pitch: 'F4', beats: 1, type: 'note' },
      { pitch: 'D4', beats: 1, type: 'note' },
      { pitch: 'C4', beats: 4, type: 'note' }
    ],
    focusPoints: [
      '附點節奏：長音佔 1.5 拍，短音佔 0.5 拍。',
      '切分音重音落在後半拍。',
      '全程跟著節拍器。'
    ],
    pitfalls: [
      '附點音符長度不夠或太長。',
      '切分位置錯誤，節奏變亂。'
    ]
  },

  'unit6-ex1': {
    id: 'unit6-ex1',
    unitId: 6,
    title: '綜合暖身練習',
    subtitle: '長音＋音階＋圓滑奏精簡版',
    key: 'C',
    timeSignature: '4/4',
    defaultBpm: 66,
    dynamics: 'mp',
    instructions: '整合練習，準備總驗收',
    notes: [
      { pitch: 'G4', beats: 4, type: 'note' },
      { pitch: 'C4', beats: 1, type: 'note' },
      { pitch: 'D4', beats: 1, type: 'note' },
      { pitch: 'E4', beats: 1, type: 'note' },
      { pitch: 'F4', beats: 1, type: 'note' },
      { pitch: 'G4', beats: 1, type: 'note' },
      { pitch: 'A4', beats: 1, type: 'note' },
      { pitch: 'B4', beats: 1, type: 'note' },
      { pitch: 'C5', beats: 1, type: 'note' },
      { pitch: 'C5', beats: 2, type: 'note' },
      { pitch: 'G4', beats: 2, type: 'note' },
      { pitch: 'E5', beats: 2, type: 'note' },
      { pitch: 'C5', beats: 2, type: 'note' },
      { pitch: 'G5', beats: 4, type: 'note' }
    ],
    focusPoints: [
      '整合長音、音階、圓滑奏技巧。',
      '確認 G5 能放鬆發出。',
      '為完整曲目演繹做準備。'
    ],
    pitfalls: [
      '高音區太緊張。',
      '各技巧切換時不連貫。'
    ]
  }
};

function getFingering(pitch) {
  return TRUMPET_FINGERINGS[pitch] || '?';
}

function getMidi(pitch) {
  return NOTE_TO_MIDI[pitch] || 60;
}

function getJianpu(pitch) {
  return JIANPU_MAPPING[pitch] || { num: '?', octave: 'mid' };
}

function getValveStates(fingering) {
  if (!fingering || fingering === '0' || fingering === '?') {
    return [false, false, false];
  }
  return [
    fingering.includes('1'),
    fingering.includes('2'),
    fingering.includes('3')
  ];
}

function flattenExerciseNotes(exercise) {
  if (exercise.notes) {
    return exercise.notes;
  }
  if (exercise.measures) {
    const allNotes = [];
    exercise.measures.forEach(measure => {
      measure.notes.forEach(note => {
        allNotes.push({
          ...note,
          measure: measure.number,
          chord: measure.chord,
          measureDynamics: measure.dynamics
        });
      });
    });
    return allNotes;
  }
  return [];
}

function getExerciseNotesForSection(exercise, sectionName) {
  if (!exercise.sections || !exercise.measures) {
    return flattenExerciseNotes(exercise);
  }
  
  const section = exercise.sections.find(s => s.name === sectionName);
  if (!section || sectionName === '全曲') {
    return flattenExerciseNotes(exercise);
  }
  
  const allNotes = [];
  exercise.measures
    .filter(m => m.number >= section.startMeasure && m.number <= section.endMeasure)
    .forEach(measure => {
      measure.notes.forEach(note => {
        allNotes.push({
          ...note,
          measure: measure.number,
          chord: measure.chord,
          measureDynamics: measure.dynamics
        });
      });
    });
  return allNotes;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TRUMPET_FINGERINGS,
    NOTE_TO_MIDI,
    JIANPU_MAPPING,
    UNITS_DATA,
    EXERCISES_DATA,
    getFingering,
    getMidi,
    getJianpu,
    getValveStates,
    flattenExerciseNotes,
    getExerciseNotesForSection
  };
}
