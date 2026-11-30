/**
 * Google Apps Script Web App untuk sinkronisasi live Gmail -> FAHRI AGENT OFFICE
 * Cara pasang singkat (sekali saja):
 * 1. Buka https://script.google.com memakai akun fahriramaramadhan@gmail.com
 * 2. Buat New Project, tempel seluruh kode ini, lalu simpan.
 * 3. Klik Deploy -> New deployment -> Web app:
 *    - Execute as: Me (fahriramaramadhan@gmail.com)
 *    - Who has access: Anyone
 * 4. Salin Web app URL dan tempel ke kolom "Link Apps Script Gmail" di FAHRI AGENT OFFICE.
 */
function doGet(e) {
  var query =
    '("Pikiran Rakyat" OR "Koran Jakarta" OR "Project Arek" OR Projects.co.id OR PerspektifSpace OR honor OR invoice OR diterima) newer_than:14d';
  var threads = GmailApp.search(query, 0, 10);
  var items = [];

  for (var i = 0; i < threads.length; i++) {
    var t = threads[i];
    var msgs = t.getMessages();
    var last = msgs[msgs.length - 1];
    items.push({
      id: t.getId(),
      subject: t.getFirstMessageSubject() || '(Tanpa Subjek)',
      from: last.getFrom(),
      date: Utilities.formatDate(last.getDate(), 'Asia/Jakarta', 'dd MMM HH:mm'),
      snippet: last.getPlainBody().replace(/\s+/g, ' ').trim().slice(0, 140),
    });
  }

  var payload = {
    account: Session.getEffectiveUser().getEmail() || 'fahriramaramadhan@gmail.com',
    syncedAt: Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd MMM yyyy HH:mm') + ' WIB',
    threads: items,
  };

  var json = JSON.stringify(payload);
  var callback = e && e.parameter && e.parameter.callback ? e.parameter.callback : '';
  if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ')').setMimeType(
      ContentService.MimeType.JAVASCRIPT
    );
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
