import "server-only";
import { nodemailerTransport, smtpConfig } from "./email";
import { escapeHtml } from "./ecard";
export async function sendDelegateLoginLink(
  to: string,
  link: string,
  from: string
) {
  smtpConfig();
  const transport = nodemailerTransport();
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto">
    <p style="font-size:12px;letter-spacing:2px;color:#650b25;font-weight:600">VALORA DELEGATE SIGN-IN</p>
    <h2 style="color:#202220">Sign in to your dashboard</h2>
    <p style="color:#44443e;line-height:1.6">Use the secure link below to sign in to your Valora delegate dashboard. This link expires in 15 minutes and can only be used once.</p>
    <p style="margin:28px 0"><a href="${escapeHtml(link)}" style="background:#650b25;color:#f8f7f2;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600">Sign in to Valora</a></p>
    <p style="font-size:13px;color:#75756d">If you didn't request this, you can safely ignore this email.</p>
    <p style="font-size:12px;color:#75756d;margin-top:28px">Knowledge. Growth. Empathy.<br>Valora Foundation</p>
  </div>`;
  await transport.send({
    from: { name: "Valora Foundation", address: from },
    to,
    subject: "Sign in to your Valora delegate dashboard",
    text: `Sign in to your Valora delegate dashboard: ${link}\n\nThis link expires in 15 minutes.`,
    html,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}
