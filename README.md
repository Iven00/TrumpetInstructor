# 🎺 銅管小號流行樂訓練教材

專為回鍋學習者設計的小號流行樂訓練教材網站，純前端架構，可直接部署於 GitHub Pages。

## 功能特色

- **第一階段 6 個單元**：從核心音色重建到完整流行曲演繹
- **互動動態五線譜**：SVG 渲染、播放線同步、音符高亮、指法顯示
- **銅管小號音色合成**：Web Audio API 即時合成，支援 C/B♭ 小號切換
- **三活塞按鍵動畫**：播放時對應按鍵下沉並亮綠色
- **錄音錄影驗收**：瀏覽器內建錄製，支援送交導師
- **淺色／深色模式**：自動偵測系統偏好 + 手動切換
- **響應式設計**：手機到桌機皆適用
- **純前端**：無需後端，可直接 GitHub Pages 部署

## 快速開始

### 1. 啟用 GitHub Pages

1. 在 GitHub 上進入本專案的 **Settings** → **Pages**
2. Source 選擇 **Deploy from a branch**
3. Branch 選擇 `main`，資料夾選 `/ (root)`
4. 儲存後等待幾分鐘，即可透過 `https://你的帳號.github.io/TrumpetInstructor/` 存取

### 2. 本地預覽

由於錄音錄影功能需要 HTTPS，本地開發建議使用：

```bash
# 使用 Python
python3 -m http.server 8000
# 然後開啟 http://localhost:8000

# 或使用 Node.js
npx serve .
# 然後開啟顯示的 localhost 網址
```

## 檔案結構

```
TrumpetInstructor/
├── index.html          # 首頁（階段概覽與單元導覽）
├── unit1.html          # 第 1 單元（完整練習與錄音驗收）
├── unit2.html          # 第 2 單元
├── unit3.html          # 第 3 單元
├── unit4.html          # 第 4 單元
├── unit5.html          # 第 5 單元
├── unit6.html          # 第 6 單元（總驗收）
├── css/
│   └── style.css       # 樣式（含淺深色模式）
├── js/
│   ├── music-data.js   # 練習資料與音樂常數
│   ├── audio-engine.js # Web Audio 小號音色合成
│   ├── staff-renderer.js # SVG 五線譜渲染
│   ├── player.js       # 播放控制
│   ├── recorder.js     # 錄音錄影模組
│   └── app.js          # 主應用程式
├── gas/
│   └── Code.gs         # Google Apps Script 範本
└── README.md
```

## 串接 Google Apps Script

若要將練習錄音錄影同步到 Google Drive 並記錄於試算表，請依以下步驟設定：

### 步驟 1：建立 Google Apps Script 專案

1. 前往 [Google Apps Script](https://script.google.com/)
2. 點選「新專案」
3. 將 `gas/Code.gs` 的內容全部複製貼上，取代原有的 `Code.gs`
4. 儲存專案（Ctrl+S 或 Cmd+S）

### 步驟 2：設定 Script Properties

1. 點選左側「專案設定」（齒輪圖示）
2. 滾動到「指令碼屬性」區塊，點選「編輯指令碼屬性」
3. 新增以下屬性：

| 屬性名稱 | 說明 | 範例值 |
|---------|------|--------|
| `DRIVE_FOLDER_ID` | 存放錄音錄影的 Google Drive 資料夾 ID | `1ABC...xyz` |
| `SHEET_ID` | 記錄練習紀錄的 Google Sheet ID | `1DEF...uvw` |
| `GROK_WEBHOOK_URL` | （選填）導師通知 Webhook URL | `https://...` |

**如何取得資料夾 ID**：
- 開啟 Google Drive 資料夾
- 網址為 `https://drive.google.com/drive/folders/XXXXX`
- `XXXXX` 即為資料夾 ID

**如何取得試算表 ID**：
- 開啟 Google Sheet
- 網址為 `https://docs.google.com/spreadsheets/d/XXXXX/edit`
- `XXXXX` 即為試算表 ID

### 步驟 3：部署為 Web App

1. 點選右上角「部署」→「新增部署」
2. 選擇類型：「網頁應用程式」
3. 設定：
   - 說明：`小號訓練教材 API`
   - 執行身分：`我`
   - 存取權限：`任何人`
4. 點選「部署」
5. 授權存取（首次需要）
6. 複製「網頁應用程式網址」

### 步驟 4：在網站中設定 GAS URL

1. 開啟練習單元頁面（如 unit1.html）
2. 滾動到「練習錄音／錄影驗收區」
3. 點開「串接設定（Google Apps Script）」
4. 貼上剛才複製的 Web App 網址
5. 點選「儲存設定」

完成！之後錄製並送交的練習紀錄會自動：
- 存檔至指定的 Google Drive 資料夾
- 在 Google Sheet 中新增一列紀錄
- （若有設定 Webhook）發送通知給導師

## 技術規格

### 五線譜音高對照

| 位置 | 音高 | 簡譜 | 指法 |
|------|------|------|------|
| 上加一間 | G5 | 5̇ | 0 |
| 第五線 | F5 | 4̇ | 1 |
| 第四間 | E5 | 3̇ | 1+2 |
| 第四線 | D5 | 2̇ | 1+3 |
| 第三間 | C5 | 1̇ | 0 |
| 第三線 | B4 | 7 | 2 |
| 第二間 | A4 | 6 | 1+2 |
| 第二線 | G4 | 5 | 0 |
| 第一間 | F4 | 4 | 1 |
| 第一線 | E4 | 3 | 1+2 |
| 下加一間 | D4 | 2 | 1+3 |
| 下加一線 | C4 | 1 | 0 |
| 下加二間 | B3 | 7̣ | 2 |
| 下加二線下方 | A3 | 6̣ | 1+2 |

### 瀏覽器支援

- Chrome 80+
- Firefox 75+
- Safari 14+
- Edge 80+

錄音錄影功能需要：
- HTTPS 或 localhost
- 允許麥克風／攝影機權限

## 授權

本教材僅供個人學習使用。
