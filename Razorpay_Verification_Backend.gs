/**
 * P tracker — Automatic Razorpay Payment Verification & Email OTP Backend
 * Deploy this in Google Apps Script (Web App -> Execute as: Me, Who has access: Anyone)
 */
const RAZORPAY_KEY_ID = "PASTE_YOUR_RAZORPAY_KEY_ID_HERE";
const RAZORPAY_KEY_SECRET = "PASTE_YOUR_RAZORPAY_KEY_SECRET_HERE";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.action === "verify_razorpay") {
      return verifyRazorpaySignature(data);
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: "Unknown action" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function verifyRazorpaySignature(data) {
  const paymentId = data.payment_id;
  if (!paymentId) {
    return ContentService.createTextOutput(JSON.stringify({ verified: false }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // Verify payment status directly from Razorpay API
  const url = "https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId);
  const authHeader = "Basic " + Utilities.base64Encode(RAZORPAY_KEY_ID + ":" + RAZORPAY_KEY_SECRET);
  const resp = UrlFetchApp.fetch(url, {
    method: "get",
    headers: { Authorization: authHeader },
    muteHttpExceptions: true
  });

  const result = JSON.parse(resp.getContentText());
  const isPaid = (result && (result.status === "captured" || result.status === "authorized"));

  return ContentService.createTextOutput(JSON.stringify({
    verified: isPaid,
    amount: result.amount || 0,
    method: result.method || ""
  })).setMimeType(ContentService.MimeType.JSON);
}
