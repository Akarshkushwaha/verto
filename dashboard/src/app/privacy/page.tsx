import Link from 'next/link';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-6">
      <div className="max-w-3xl mx-auto bg-white p-10 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-8">Last updated: June 2026</p>
        
        <div className="space-y-6 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Information We Collect</h2>
            <p>Verto is built with privacy in mind. We only request read and write access to your Pull Requests. We do not download or store your entire codebase. When a Pull Request is opened, we temporarily process the code diff to provide automated feedback and agentic suggestions.</p>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. How We Use Your Data</h2>
            <p>The code diffs are sent securely to our AI partner (Groq) exclusively for the purpose of analyzing the specific Pull Request. Your code is <strong>never</strong> used to train our AI models or any third-party models.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Data Retention</h2>
            <p>We do not persistently store raw code diffs in our database. We only store analytical metadata (such as the repository name, pull request number, and the pass/fail status of our checks) to display in your dashboard history.</p>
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
