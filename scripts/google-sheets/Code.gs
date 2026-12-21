function doPost(event) {
  const properties = PropertiesService.getScriptProperties();
  const expectedToken = properties.getProperty("WEBHOOK_SECRET");
  if (!expectedToken || !event || !event.postData || !event.postData.contents) {
    return jsonResponse({ ok: false });
  }

  let record;
  try {
    record = JSON.parse(event.postData.contents);
  } catch {
    return jsonResponse({ ok: false });
  }

  if (typeof record.token !== "string" || record.token !== expectedToken) {
    return jsonResponse({ ok: false });
  }

  const spreadsheetId = properties.getProperty("SPREADSHEET_ID");
  if (!spreadsheetId || typeof record.data !== "object" || record.data === null) {
    return jsonResponse({ ok: false });
  }

  const lock = LockService.getScriptLock();
  let lockAcquired = false;
  try {
    lock.waitLock(10000);
    lockAcquired = true;
    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName("Leads") || spreadsheet.insertSheet("Leads");
    const headers = [
      "Submitted at",
      "Lead ID",
      "Form",
      "Name",
      "Email",
      "Phone",
      "Course",
      "Campus",
      "Message",
      "Page",
      "Submission data (JSON)",
    ];

    if (sheet.getLastRow() === 0) sheet.appendRow(headers);

    const data = record.data;
    sheet.appendRow([
      record.at,
      record.id,
      record.form,
      data.applicantName || data.fullName || data.name,
      data.email,
      data.mobile || data.phone,
      data.course || data.preferredCourse,
      data.campus,
      data.message,
      record.page,
      JSON.stringify(data),
    ].map(safeCell));
    SpreadsheetApp.flush();
    return jsonResponse({ ok: true });
  } finally {
    if (lockAcquired) lock.releaseLock();
  }
}

function safeCell(value) {
  const text = value == null
    ? ""
    : typeof value === "string"
      ? value
      : JSON.stringify(value);
  return /^[\s]*[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse(body) {
  return ContentService
    .createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}
