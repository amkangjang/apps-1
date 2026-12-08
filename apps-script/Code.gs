/**
 * 마음챙김: 학생이 보낸 오늘의 기분을 구글 스프레드시트에 저장합니다.
 * 처음 한 번 setup 함수를 실행하면 내 드라이브에 '마음챙김' 파일이 만들어집니다.
 */
const FILE_NAME = '마음챙김';
const SHEET_NAME = '마음기록';
const TIME_ZONE = 'Asia/Seoul';
const HEADERS = ['제출 시각', '학년', '반', '번호', '이름', '기분', '이유'];
const MOODS = ['기뻐요', '편안해요', '그저 그래요', '지쳤어요', '걱정돼요', '속상해요'];

/** 편집기에서 직접 실행하세요. 이미 파일이 있으면 새로 만들지 않습니다. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SPREADSHEET_ID');
  let book = null;
  if (id) {
    try { book = SpreadsheetApp.openById(id); } catch (e) { book = null; }
  }
  if (!book) book = createBook_();
  console.log('마음챙김 파일 주소: ' + book.getUrl());
}

function doGet() {
  return json_({ ok: true, message: '마음챙김이 연결되어 있습니다.' });
}

function doPost(e) {
  let entry;
  try {
    entry = validate_(JSON.parse(e.postData.contents));
  } catch (err) {
    return json_({ ok: false, code: 'INVALID' });
  }

  // 한 반이 동시에 보내도 기록이 섞이지 않게 차례로 저장합니다.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, code: 'BUSY' });
  try {
    // 응답이 끊겨 같은 내용을 다시 보낸 경우 한 번만 저장합니다.
    const cache = CacheService.getScriptCache();
    if (cache.get(entry.id)) return json_({ ok: true });

    getSheet_().appendRow([
      new Date(), entry.grade, entry.classNo, entry.number,
      asText_(entry.name), entry.mood, asText_(entry.reason)
    ]);
    SpreadsheetApp.flush();
    cache.put(entry.id, '1', 21600);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, code: 'SAVE_FAILED' });
  } finally {
    lock.releaseLock();
  }
}

function validate_(d) {
  const int = (v, max) => {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > max) throw new Error('범위 오류');
    return n;
  };
  const text = (v, max) => {
    const s = String(v == null ? '' : v).trim();
    if (!s || s.length > max) throw new Error('글자 수 오류');
    return s;
  };
  if (MOODS.indexOf(d.mood) === -1) throw new Error('기분 오류');
  return {
    id: text(d.id, 64),
    grade: int(d.grade, 3),
    classNo: int(d.classNo, 7),
    number: int(d.number, 32),
    name: text(d.name, 20),
    mood: d.mood,
    reason: text(d.reason, 500)
  };
}

/** 학생이 쓴 글이 수식이나 날짜로 바뀌지 않고 글자 그대로 저장되게 합니다. */
function asText_(s) {
  return "'" + s;
}

function getSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  const book = id ? SpreadsheetApp.openById(id) : createBook_();
  return book.getSheetByName(SHEET_NAME) || prepareSheet_(book.insertSheet(SHEET_NAME));
}

function createBook_() {
  const book = SpreadsheetApp.create(FILE_NAME);
  book.setSpreadsheetTimeZone(TIME_ZONE);
  prepareSheet_(book.getSheets()[0].setName(SHEET_NAME));
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', book.getId());
  return book;
}

function prepareSheet_(sheet) {
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#FFE1D6');
  sheet.setFrozenRows(1);
  sheet.getRange('A2:A').setNumberFormat('yyyy-mm-dd hh:mm');
  sheet.getRange('G2:G').setWrap(true);
  sheet.setColumnWidth(1, 140);
  sheet.setColumnWidth(7, 480);
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
