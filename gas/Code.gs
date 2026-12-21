/**
 * 銅管小號訓練教材 - Google Apps Script 後端
 * 
 * 功能：
 * 1. 接收前端 POST 的錄音／錄影 Base64 與中繼資料
 * 2. 存檔至指定的 Google Drive 資料夾
 * 3. 寫入 Google Sheet 紀錄列
 * 4. 若有設定 GROK_WEBHOOK_URL，自動發送 Webhook 通知導師
 * 
 * 設定方式：
 * 1. 在 Google Apps Script 專案中設定 Script Properties：
 *    - DRIVE_FOLDER_ID: 存放錄音錄影的 Google Drive 資料夾 ID
 *    - SHEET_ID: Google Sheet 試算表 ID
 *    - GROK_WEBHOOK_URL: (選填) 導師通知 Webhook URL
 * 
 * 2. 部署為 Web App：
 *    - 執行身分：我
 *    - 存取權限：任何人
 */

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    const unitId = data.unitId || '未指定';
    const exerciseName = data.exerciseName || '';
    const note = data.note || '';
    const recordingType = data.recordingType || 'audio';
    const recordingData = data.recordingData;
    const filename = data.filename || `recording_${Date.now()}.webm`;
    const timestamp = data.timestamp || new Date().toISOString();
    
    if (!recordingData) {
      return createResponse(false, '未收到錄音錄影資料');
    }
    
    const props = PropertiesService.getScriptProperties();
    const folderId = props.getProperty('DRIVE_FOLDER_ID');
    const sheetId = props.getProperty('SHEET_ID');
    const webhookUrl = props.getProperty('GROK_WEBHOOK_URL');
    
    if (!folderId) {
      return createResponse(false, '未設定 DRIVE_FOLDER_ID，請在 Script Properties 中設定');
    }
    
    const fileResult = saveFileToDrive(recordingData, filename, folderId, recordingType);
    
    if (sheetId) {
      appendToSheet(sheetId, {
        timestamp,
        unitId,
        exerciseName,
        note,
        recordingType,
        filename,
        fileUrl: fileResult.url,
        fileId: fileResult.id
      });
    }
    
    if (webhookUrl) {
      sendWebhook(webhookUrl, {
        event: 'practice_submission',
        timestamp,
        unitId,
        exerciseName,
        note,
        recordingType,
        filename,
        fileUrl: fileResult.url,
        fileId: fileResult.id
      });
    }
    
    return createResponse(true, '上傳成功', {
      fileUrl: fileResult.url,
      fileId: fileResult.id
    });
    
  } catch (error) {
    console.error('doPost error:', error);
    return createResponse(false, '處理失敗：' + error.message);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'ok',
    message: '小號訓練教材 API 已就緒。請使用 POST 方法送交練習紀錄。',
    version: '1.0.0'
  })).setMimeType(ContentService.MimeType.JSON);
}

function saveFileToDrive(base64Data, filename, folderId, recordingType) {
  const mimeType = recordingType === 'video' ? 'video/webm' : 'audio/webm';
  
  const decoded = Utilities.base64Decode(base64Data);
  const blob = Utilities.newBlob(decoded, mimeType, filename);
  
  const folder = DriveApp.getFolderById(folderId);
  const file = folder.createFile(blob);
  
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  
  return {
    id: file.getId(),
    url: file.getUrl(),
    name: file.getName()
  };
}

function appendToSheet(sheetId, data) {
  const ss = SpreadsheetApp.openById(sheetId);
  let sheet = ss.getSheetByName('練習紀錄');
  
  if (!sheet) {
    sheet = ss.insertSheet('練習紀錄');
    sheet.appendRow([
      '時間戳記',
      '單元',
      '練習名稱',
      '體感備註',
      '錄製類型',
      '檔案名稱',
      '檔案連結',
      '檔案 ID'
    ]);
    
    sheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#f3f4f6');
    sheet.setFrozenRows(1);
  }
  
  const localTimestamp = formatTimestamp(data.timestamp);
  
  sheet.appendRow([
    localTimestamp,
    '第 ' + data.unitId + ' 單元',
    data.exerciseName,
    data.note,
    data.recordingType === 'video' ? '錄影' : '錄音',
    data.filename,
    data.fileUrl,
    data.fileId
  ]);
  
  const lastRow = sheet.getLastRow();
  sheet.getRange(lastRow, 7).setFormula(`=HYPERLINK("${data.fileUrl}", "開啟檔案")`);
}

function sendWebhook(url, payload) {
  try {
    const options = {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };
    
    const response = UrlFetchApp.fetch(url, options);
    console.log('Webhook response:', response.getContentText());
    
  } catch (error) {
    console.error('Webhook error:', error);
  }
}

function createResponse(success, message, data = null) {
  const response = {
    success,
    message,
    timestamp: new Date().toISOString()
  };
  
  if (data) {
    response.data = data;
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

function formatTimestamp(isoString) {
  const date = new Date(isoString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 測試函數：模擬前端送交
 * 在 Apps Script 編輯器中執行此函數以測試
 */
function testDoPost() {
  const mockEvent = {
    postData: {
      contents: JSON.stringify({
        unitId: 1,
        exerciseName: '練習一｜下行長音找共鳴',
        note: '高音 C 有點緊',
        recordingType: 'audio',
        recordingData: 'SGVsbG8gV29ybGQ=',
        filename: 'Unit01_錄音_20261221_0815.webm',
        timestamp: new Date().toISOString()
      })
    }
  };
  
  const result = doPost(mockEvent);
  console.log(result.getContent());
}

/**
 * 初始設定函數
 * 第一次使用時執行此函數，會引導你設定必要的 Script Properties
 */
function initialSetup() {
  const ui = SpreadsheetApp.getUi();
  
  const props = PropertiesService.getScriptProperties();
  
  const folderResponse = ui.prompt(
    '設定 Google Drive 資料夾',
    '請輸入用來存放錄音錄影的 Google Drive 資料夾 ID：\n' +
    '（從資料夾網址中取得，例如：https://drive.google.com/drive/folders/XXXXX 中的 XXXXX）',
    ui.ButtonSet.OK_CANCEL
  );
  
  if (folderResponse.getSelectedButton() === ui.Button.OK) {
    props.setProperty('DRIVE_FOLDER_ID', folderResponse.getResponseText().trim());
  }
  
  const sheetResponse = ui.prompt(
    '設定 Google Sheet',
    '請輸入用來記錄的 Google Sheet 試算表 ID：\n' +
    '（從試算表網址中取得，例如：https://docs.google.com/spreadsheets/d/XXXXX/edit 中的 XXXXX）\n' +
    '若使用目前這份試算表，請直接按確定。',
    ui.ButtonSet.OK_CANCEL
  );
  
  if (sheetResponse.getSelectedButton() === ui.Button.OK) {
    const sheetId = sheetResponse.getResponseText().trim() || SpreadsheetApp.getActiveSpreadsheet().getId();
    props.setProperty('SHEET_ID', sheetId);
  }
  
  const webhookResponse = ui.prompt(
    '設定 Webhook（選填）',
    '若要在收到練習紀錄時發送通知，請輸入 Webhook URL：\n' +
    '（留空則跳過）',
    ui.ButtonSet.OK_CANCEL
  );
  
  if (webhookResponse.getSelectedButton() === ui.Button.OK && webhookResponse.getResponseText().trim()) {
    props.setProperty('GROK_WEBHOOK_URL', webhookResponse.getResponseText().trim());
  }
  
  ui.alert('設定完成！\n\n接下來請部署為 Web App：\n1. 點選「部署」→「新增部署」\n2. 選擇「網頁應用程式」\n3. 執行身分選「我」\n4. 存取權限選「任何人」\n5. 部署後複製網址，貼到網站的串接設定中');
}
