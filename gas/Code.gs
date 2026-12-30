// 구글 시트에 붙여 쓰는 순위판 저장 코드입니다.
// 시트의 [확장 프로그램] → [Apps Script]에 전체를 붙여 넣고 웹 앱으로 배포합니다.

/** @OnlyCurrentDoc 이 시트에만 접근하도록 권한을 줄입니다. */

const SHEET_NAME = "순위";
const HEADERS = ["시각", "별명", "걸린 시간(초)", "숨기기"];
const MAX_NAME = 10;     // 별명의 최대 글자 수
const MAX_SECONDS = 3600; // 한 시간을 넘긴 기록은 받지 않습니다.
const MAX_ROWS = 1000;   // 장난으로 계속 보내는 것을 막는 최대 기록 수
const TOP = 10;          // 순위판에 보여 줄 사람 수

// 게임이 순위를 달라고 할 때: '숨기기'에 체크하지 않은 기록을 빠른 순서로 보냅니다.
function doGet() {
  const rows = getSheet().getDataRange().getValues().slice(1);
  const ranking = rows
    .filter(function (row) { return row[1] !== "" && row[3] !== true; })
    .map(function (row) { return { nickname: String(row[1]), seconds: Number(row[2]) }; })
    .sort(function (a, b) { return a.seconds - b.seconds; })
    .slice(0, TOP);
  return reply({ ok: true, ranking: ranking });
}

// 탈출한 사람이 기록을 보낼 때: 시트에 한 줄을 추가합니다.
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse(e.postData.contents);
    const nickname = String(data.nickname || "").trim();
    const seconds = Number(data.seconds);
    if (!nickname || nickname.length > MAX_NAME) return reply({ ok: false, message: "별명은 " + MAX_NAME + "자까지 쓸 수 있습니다." });
    if (!Number.isInteger(seconds) || seconds < 1 || seconds > MAX_SECONDS) return reply({ ok: false, message: "기록할 수 없는 시간입니다." });

    lock.waitLock(20000);
    const sheet = getSheet();
    const row = sheet.getLastRow() + 1;
    if (row > MAX_ROWS) return reply({ ok: false, message: "순위판이 가득 찼습니다. 선생님께 알려 주세요." });

    // 별명이 수식으로 실행되지 않도록 글자 형식으로 저장합니다.
    sheet.getRange(row, 2).setNumberFormat("@");
    sheet.getRange(row, 1, 1, 3).setValues([[new Date(), nickname, seconds]]);
    sheet.getRange(row, 4).insertCheckboxes();
    SpreadsheetApp.flush();
    return reply({ ok: true });
  } catch (error) {
    return reply({ ok: false, message: "저장하지 못했습니다. 잠시 뒤 다시 보내세요." });
  } finally {
    lock.releaseLock();
  }
}

// '순위' 시트를 찾고, 없으면 제목 줄과 함께 만듭니다.
function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME, 0);
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 150).setColumnWidth(2, 180).setColumnWidth(3, 130);
    sheet.getRange("A2:A").setNumberFormat("yyyy-mm-dd hh:mm");
  }
  return sheet;
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
