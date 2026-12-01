/**
 * Classroom Observation Form – Google Sheets backend.
 * Bind this script to the Sheet (Extensions → Apps Script) and set Script Property SECRET.
 */

var OBS_SHEET = 'Observations';
var RATINGS_SHEET = 'Ratings';
var LOCK_TIMEOUT_MS = 20000;

var OBS_HEADERS = [
  'submission_id', 'server_timestamp_ist', 'observer_name', 'observer_email', 'teacher_name', 'teacher_email',
  'school', 'grade', 'section', 'subject', 'lesson_objective', 'observation_date', 'start_time', 'end_time',
  'observation_type', 'students_present', 'CM_avg', 'CEC_avg', 'LP_avg', 'LI_avg', 'overall_avg', 'rated_count',
  'not_observed_count', 'glows', 'grows', 'priority_focus_code', 'action_step', 'follow_up_date', 'app_version'
];

var RATING_HEADERS = [
  'submission_id', 'observation_date', 'observer_email', 'teacher_name', 'school', 'grade', 'subject',
  'domain_code', 'subdomain_code', 'subdomain_title', 'statement_statuses', 'suggested_rating', 'final_rating',
  'score', 'override_reason', 'evidence'
];

/** Health check: GET the /exec URL. */
function doGet() {
  return json_({ ok: true, service: 'observation-form' });
}

function doPost(e) {
  var req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'Invalid JSON' });
  }

  var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret || req.secret !== secret) return json_({ ok: false, error: 'Unauthorized' });

  var p = req.payload;
  if (!p || !p.submissionId || !p.observation || !Array.isArray(p.ratings)) {
    return json_({ ok: false, error: 'Invalid payload' });
  }

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(LOCK_TIMEOUT_MS);
  } catch (err) {
    return json_({ ok: false, error: 'Busy, try again' });
  }

  try {
    setupSheets();
    var ss = SpreadsheetApp.getActive();
    var obsSheet = ss.getSheetByName(OBS_SHEET);
    var ratingSheet = ss.getSheetByName(RATINGS_SHEET);

    // Idempotency: a retry or double-click with the same submissionId writes nothing.
    if (idExists_(obsSheet, p.submissionId)) return json_({ ok: true, duplicate: true });

    var ts = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
    var obsRow = OBS_HEADERS.map(function (h) {
      return h === 'server_timestamp_ist' ? ts : clean_(p.observation[h]);
    });
    var ratingRows = p.ratings.map(function (r) {
      return RATING_HEADERS.map(function (h) { return clean_(r[h]); });
    });

    // Ratings first, Observations last: the Observations row is the "done" marker the idempotency check reads.
    if (ratingRows.length) {
      ratingSheet.getRange(ratingSheet.getLastRow() + 1, 1, ratingRows.length, RATING_HEADERS.length).setValues(ratingRows);
    }
    obsSheet.getRange(obsSheet.getLastRow() + 1, 1, 1, OBS_HEADERS.length).setValues([obsRow]);
    SpreadsheetApp.flush();

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Creates both tabs with frozen header rows if missing. Safe to run manually any time. */
function setupSheets() {
  var ss = SpreadsheetApp.getActive();
  [[OBS_SHEET, OBS_HEADERS], [RATINGS_SHEET, RATING_HEADERS]].forEach(function (pair) {
    var sheet = ss.getSheetByName(pair[0]) || ss.insertSheet(pair[0]);
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, pair[1].length).setValues([pair[1]]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  });
}

function idExists_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return false;
  return sheet.getRange(2, 1, last - 1, 1).createTextFinder(String(id)).matchEntireCell(true).findNext() !== null;
}

/** Formula-injection guard: text starting with = + - @ is stored as plain text. */
function clean_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v;
  return v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
