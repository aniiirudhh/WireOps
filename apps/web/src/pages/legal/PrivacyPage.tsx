import { LegalLayout } from "./LegalLayout";

const OWNER_CONTACT_EMAIL = "OWNER_CONTACT_EMAIL"; // TODO(owner): replace with a real contact address.

export function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" updated="June 11, 2026">
      <p>
        WireOps is a client-side learning sandbox for cloud and DevOps simulations. We collect as
        little data as possible. This policy explains exactly what we store, where, and why.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Email address</strong> — only if you create an account. It is used solely to send
          you a sign-in code and to identify your account. Guest mode requires no email.
        </li>
        <li>
          <strong>Learning progress</strong> — XP events, scenario completion, and saved canvases.
          For guests this lives entirely in your browser (IndexedDB and localStorage) and never
          leaves your device. For signed-in users a copy is synced to our database so you can
          continue on another device.
        </li>
        <li>
          <strong>Auth audit log</strong> — security events around sign-in (e.g. code requested,
          code verified) with a hashed IP address. When you delete your account, audit entries are
          anonymized so they no longer reference you.
        </li>
      </ul>
      <p>
        We do <strong>not</strong> use analytics trackers, advertising, third-party cookies, or
        fingerprinting. A small crash-free-session counter runs locally in your browser only and
        contains no personal data.
      </p>

      <h2>Cookies</h2>
      <p>
        WireOps sets a <strong>single, strictly necessary session cookie</strong>{" "}
        (<code>wireops_session</code>) when you sign in. It keeps you logged in and does nothing
        else. There are no analytics, advertising, or third-party cookies. Because we use no
        non-essential cookies, no cookie consent banner is required.
      </p>

      <h2>Where your data lives</h2>
      <ul>
        <li>
          <strong>Your browser</strong> — progress, theme, and telemetry counters (IndexedDB /
          localStorage). You can clear these at any time via your browser settings.
        </li>
        <li>
          <strong>Cloudflare</strong> — the site is hosted on Cloudflare Pages and account data is
          stored in Cloudflare D1.
        </li>
        <li>
          <strong>Resend</strong> — our email delivery processor, used only to send sign-in codes
          to your address.
        </li>
      </ul>

      <h2>Your rights</h2>
      <ul>
        <li>
          <strong>Export</strong> — open the Account panel and choose “Export my data” to download
          everything we hold about you, including your account details, sessions, progress, XP
          events, and auth event history.
        </li>
        <li>
          <strong>Deletion</strong> — open the Account panel and choose “Delete account”. Your
          account, sessions, progress, and rate-limit records are purged immediately, and audit-log
          entries are anonymized.
        </li>
        <li>
          <strong>Contact</strong> — questions or requests: {OWNER_CONTACT_EMAIL}.
        </li>
      </ul>

      <h2>Retention</h2>
      <p>
        Account data is kept only while your account exists. Sign-in codes expire within minutes.
        Sessions expire automatically. Local data stays on your device until you clear it.
      </p>

      <h2>Changes</h2>
      <p>
        If this policy changes materially, we will update the date above and note the change on
        this page.
      </p>
    </LegalLayout>
  );
}
