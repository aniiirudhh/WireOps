import { LegalLayout } from "./LegalLayout";

const OWNER_CONTACT_EMAIL = "OWNER_CONTACT_EMAIL"; // TODO(owner): replace with a real contact address.

export function TermsPage() {
  return (
    <LegalLayout title="Terms of Use" updated="June 11, 2026">
      <p>
        By using WireOps you agree to these terms. If you do not agree, please do not use the
        service.
      </p>

      <h2>Educational simulation only</h2>
      <p>
        WireOps is a <strong>learning sandbox</strong>. Scenarios, metrics, costs, and validations
        are simplified simulations for educational purposes. They are <strong>not</strong>{" "}
        professional advice and must not be relied on for designing, operating, or securing real
        infrastructure. Always consult official vendor documentation and qualified professionals
        for production systems.
      </p>

      <h2>Accounts</h2>
      <p>
        Accounts are identified by email address. You are responsible for keeping access to your
        email secure. You may delete your account at any time from the Account panel.
      </p>

      <h2>Acceptable use</h2>
      <ul>
        <li>Do not attempt to disrupt, overload, or gain unauthorized access to the service.</li>
        <li>Do not abuse sign-in or email-delivery endpoints (e.g. automated code requests).</li>
        <li>Do not use the service to harass others or to violate any applicable law.</li>
        <li>Do not misrepresent simulated results as real-world benchmarks or guarantees.</li>
      </ul>

      <h2>No warranty</h2>
      <p>
        The service is provided <strong>“as is” and “as available”</strong>, without warranties of
        any kind, express or implied, including fitness for a particular purpose, accuracy of
        content, or uninterrupted availability. To the maximum extent permitted by law, we are not
        liable for any damages arising from your use of the service.
      </p>

      <h2>Termination</h2>
      <p>
        We may suspend or terminate accounts that violate these terms or abuse the service. You may
        stop using the service and delete your account at any time.
      </p>

      <h2>Governing law</h2>
      <p>
        GOVERNING_LAW_JURISDICTION — TODO(owner): specify the governing law and venue for disputes.
      </p>

      <h2>Contact</h2>
      <p>Questions about these terms: {OWNER_CONTACT_EMAIL}.</p>
    </LegalLayout>
  );
}
