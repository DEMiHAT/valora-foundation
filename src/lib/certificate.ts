import sharp from "sharp";
import { readFile } from "node:fs/promises";
import path from "node:path";
process.env.FONTCONFIG_FILE = path.join(process.cwd(), "vendor/fonts/fonts.conf");
import type { PublicCredential } from "./models";
import { escapeHtml } from "./ecard";
export function certificateSvg(credential: PublicCredential, crestBase64: string): string {
  const date = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(credential.validUntil));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="990" viewBox="0 0 1400 990">
 <rect width="1400" height="990" fill="#f8f7f2"/>
 <rect x="30" y="30" width="1340" height="930" fill="none" stroke="#dbbd77" stroke-width="3"/>
 <rect x="42" y="42" width="1316" height="906" fill="none" stroke="#650b25" stroke-width="1"/>
 <image href="data:image/png;base64,${crestBase64}" x="630" y="70" width="140" height="132"/>
 <text x="700" y="250" text-anchor="middle" font-family="DejaVu Serif,Georgia,serif" font-size="20" letter-spacing="8" fill="#650b25">VALORA FOUNDATION</text>
 <text x="700" y="330" text-anchor="middle" font-family="DejaVu Serif,Georgia,serif" font-size="52" fill="#202220">Certificate of Participation</text>
 <text x="700" y="390" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="16" letter-spacing="2" fill="#77776d">THIS CERTIFICATE IS PRESENTED TO</text>
 <text x="700" y="470" text-anchor="middle" font-family="DejaVu Serif,Georgia,serif" font-size="56" fill="#650b25">${escapeHtml(credential.participant)}</text>
 <text x="700" y="540" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="20" fill="#44443e">for representing</text>
 <text x="700" y="585" text-anchor="middle" font-family="DejaVu Serif,Georgia,serif" font-size="30" fill="#202220">${escapeHtml(credential.portfolio)} · ${escapeHtml(credential.committee)}</text>
 <text x="700" y="630" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="20" fill="#44443e">at</text>
 <text x="700" y="672" text-anchor="middle" font-family="DejaVu Serif,Georgia,serif" font-size="28" fill="#202220">${escapeHtml(credential.event)}</text>
 <text x="700" y="712" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="16" fill="#77776d">${escapeHtml(date)}</text>
 <path d="M300 850H560" stroke="#dad5c4"/>
 <text x="430" y="880" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="13" letter-spacing="1" fill="#77776d">FOUNDER-PRESIDENT</text>
 <path d="M840 850H1100" stroke="#dad5c4"/>
 <text x="970" y="880" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="13" letter-spacing="1" fill="#77776d">FOUNDER-EXECUTIVE DIRECTOR</text>
 <text x="700" y="930" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="12" letter-spacing="2" fill="#77776d">VALORA E-ID ${escapeHtml(credential.credential_id)} · KNOWLEDGE. GROWTH. EMPATHY.</text>
 </svg>`;
}
export async function renderCertificate(credential: PublicCredential): Promise<Buffer> {
  const crest = await readFile(path.join(process.cwd(), "public/brand/crest.png"));
  return sharp(Buffer.from(certificateSvg(credential, crest.toString("base64")))).png().toBuffer();
}
