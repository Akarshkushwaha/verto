import Link from 'next/link';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-6">
      <div className="max-w-3xl mx-auto bg-white p-10 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-8">Last updated: June 2026</p>

        <div className="space-y-6 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Introduction &amp; Scope</h2>
            <p>
              Welcome to Verto (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;). Verto provides AI-powered pre-deployment
              checks for GitHub Pull Requests. This Privacy Policy explains how we collect, use, disclose, and
              safeguard your information when you use our dashboard, GitHub App, and related services
              (collectively, the &quot;Service&quot;). By accessing or using the Service, you agree to the terms of
              this Privacy Policy. If you do not agree, please discontinue use of the Service immediately.
            </p>
            <p className="mt-2">
              This policy applies to all users of Verto, including those who access the Service via our website,
              dashboard, or the Verto GitHub App installed on their repositories.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Information We Collect</h2>
            <p>We collect the following categories of information:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>
                <strong>GitHub Data via OAuth:</strong> When you authenticate with GitHub, we receive your GitHub
                username, email address, profile avatar, and a list of repositories where the Verto GitHub App is
                installed. We request read and write access to Pull Requests on your selected repositories.
              </li>
              <li>
                <strong>Account Data via Clerk:</strong> We use Clerk as our authentication provider. Clerk
                collects and manages your account credentials, session tokens, email address, and profile
                information on our behalf.
              </li>
              <li>
                <strong>Pull Request Diffs for Analysis:</strong> When a Pull Request is opened or updated on a
                repository where Verto is installed, we temporarily retrieve the code diff (the changes introduced
                in the PR) for the sole purpose of performing automated AI-powered analysis. We do not download or
                store your entire codebase.
              </li>
              <li>
                <strong>Usage Data:</strong> We may collect information about how you interact with the Service,
                including pages visited, features used, and timestamps of activity.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Provide, operate, and maintain the Service, including running AI-powered checks on your Pull Requests.</li>
              <li>Authenticate your identity and manage your account.</li>
              <li>Display your check history, repository status, and dashboard analytics.</li>
              <li>Communicate with you about service updates, security alerts, and support inquiries.</li>
              <li>Improve and optimize the Service, including analyzing usage patterns and fixing bugs.</li>
              <li>Comply with legal obligations and enforce our Terms of Service.</li>
            </ul>
            <p className="mt-2">
              Your code is <strong>never</strong> used to train our AI models or any third-party AI models.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Third-Party Services</h2>
            <p>We rely on the following third-party services to operate Verto:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>
                <strong>Clerk</strong> — Handles user authentication, session management, and account security.
                Clerk processes your login credentials, email address, and session data. For more information, see{' '}
                <a href="https://clerk.com/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">
                  Clerk&apos;s Privacy Policy
                </a>.
              </li>
              <li>
                <strong>Groq</strong> — Powers the AI summary and fix suggestions. Check results and, for auto-fix, the flagged code snippet with a few surrounding lines are sent over HTTPS to Groq&apos;s API. Their handling of that data is governed by{' '}
                <a href="https://groq.com/privacy-policy/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">
                  Groq&apos;s Privacy Policy
                </a>.
              </li>
              <li>
                <strong>Neon</strong> — Provides our serverless PostgreSQL database infrastructure. Analytical
                metadata (repository names, PR numbers, check statuses) is stored in Neon&apos;s managed database.
              </li>
            </ul>
            <p className="mt-2">
              We do not sell, rent, or share your personal data with third parties for their own marketing purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Data Retention</h2>
            <p>
              We retain check metadata (repository names, Pull Request numbers, commit SHAs, timestamps, statuses) and the findings of each check, which can quote a single flagged line of code or a config key name. Values of secret-looking config keys are redacted before storage. We do{' '} <strong>not</strong> store full diffs or source files: they are processed in memory during analysis and discarded when the check completes.
            </p>
            <p className="mt-2">
              Account data is retained for as long as you maintain an active Verto account. If you delete your
              account, we will remove your personal data within 30 days, except where retention is required by law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Data Security</h2>
            <p>We take the security of your data seriously and implement the following measures:</p>
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>
                <strong>HTTPS Encryption:</strong> All data transmitted between your browser, our servers, and
                third-party services is encrypted using TLS/HTTPS.
              </li>
              <li>
                <strong>Encrypted Storage:</strong> The database provider encrypts data at rest. Third-party tokens you give us (such as a Vercel access token) are additionally encrypted by Verto before they are stored, and are never sent back to the browser.
              </li>
              <li>
                <strong>Access Controls:</strong> Every dashboard API request is authenticated, and data is scoped to the GitHub App installations linked to your account.
              </li>
            </ul>
            <p className="mt-2">
              While we strive to protect your information, no method of electronic transmission or storage is
              100% secure. We cannot guarantee absolute security but are committed to following industry best
              practices.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Cookies &amp; Tracking</h2>
            <p>
              Verto uses cookies primarily for authentication and session management. Specifically, Clerk sets
              session cookies to keep you logged in and to verify your identity across requests. These are
              essential cookies required for the Service to function.
            </p>
            <p className="mt-2">
              We do not use third-party advertising cookies or cross-site tracking technologies. We may use
              minimal analytics to understand Service usage, but we do not build advertising profiles from your
              data.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time to reflect changes in our practices,
              technologies, legal requirements, or other factors. When we make material changes, we will notify
              you by updating the &quot;Last updated&quot; date at the top of this page and, where appropriate, by
              sending a notification via email or through the dashboard. Your continued use of the Service after
              any changes constitutes your acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Contact Us</h2>
            <p>
              If you have any questions, concerns, or requests regarding this Privacy Policy or our data
              practices, please contact us at:
            </p>
            <p className="mt-2">
              <strong>Email:</strong>{' '}
              <a href="mailto:akarshkushwaha593@gmail.com" className="text-blue-600 hover:text-blue-700 underline">
                akarshkushwaha593@gmail.com
              </a>
            </p>
            <p className="mt-1">
              We aim to respond to all inquiries within 30 business days.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-100">
          <Link href="/" className="text-blue-600 hover:text-blue-700 font-medium">
            &larr; Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
