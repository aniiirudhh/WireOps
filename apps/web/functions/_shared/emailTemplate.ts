// Branded login-code email for WireOps. Inline CSS only (email clients ignore
// external stylesheets), no tracking pixels, no external images.

// Single source of truth for login-code lifetime — auth.ts re-exports this so
// the email copy can never drift from the actual TTL enforced server-side.
const CODE_TTL_MINUTES = 10;

interface LoginCodeEmail {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderLoginCodeEmail(code: string): LoginCodeEmail {
  const safeCode = escapeHtml(code);
  const subject = "Your WireOps login code";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f7;">
  <div style="display:none;max-height:0;overflow:hidden;">Your WireOps login code is ${safeCode}. It expires in ${CODE_TTL_MINUTES} minutes.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f5f7;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background-color:#ffffff;border:1px solid #e4e6eb;border-radius:12px;">
          <tr>
            <td style="padding:32px 32px 24px;">
              <p style="margin:0 0 24px;font-family:Helvetica,Arial,sans-serif;font-size:18px;font-weight:700;letter-spacing:0.04em;color:#15171c;">WIRE<span style="color:#5b6cff;">OPS</span></p>
              <p style="margin:0 0 8px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#3a3f4b;">Use this code to sign in:</p>
              <p style="margin:0 0 16px;font-family:'SFMono-Regular',Menlo,Consolas,'Courier New',monospace;font-size:34px;font-weight:700;letter-spacing:0.18em;color:#15171c;">${safeCode}</p>
              <p style="margin:0 0 4px;font-family:Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;color:#6b7180;">This code expires in ${CODE_TTL_MINUTES} minutes.</p>
              <p style="margin:0;font-family:Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;color:#6b7180;">Didn't request this? You can safely ignore this email.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px;border-top:1px solid #eceef2;">
              <p style="margin:0;font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#9aa0ad;">WireOps — hands-on cloud and DevOps simulations.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    "WireOps",
    "",
    `Your login code: ${code}`,
    "",
    `This code expires in ${CODE_TTL_MINUTES} minutes.`,
    "Didn't request this? You can safely ignore this email.",
    "",
    "WireOps — hands-on cloud and DevOps simulations."
  ].join("\n");

  return { subject, html, text };
}

export { CODE_TTL_MINUTES, renderLoginCodeEmail };
export type { LoginCodeEmail };
