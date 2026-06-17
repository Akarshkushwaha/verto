import Link from 'next/link';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-6">
      <div className="max-w-3xl mx-auto bg-white p-10 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Terms of Service</h1>
        <p className="text-sm text-gray-500 mb-8">Last updated: June 2026</p>
        
        <div className="space-y-6 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Acceptance of Terms</h2>
            <p>By installing the Verto GitHub App or using our dashboard, you agree to these Terms of Service. Verto is currently provided as a free tool to help developers catch pre-deployment issues.</p>
          </section>
          
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Service Description</h2>
            <p>Verto provides automated infrastructure audits and AI-generated code suggestions on your GitHub Pull Requests. While we strive for accuracy, you are ultimately responsible for reviewing and approving any code changes suggested by Verto before merging them into your production branches.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Disclaimer of Warranties</h2>
            <p>Verto is provided "as is" without warranty of any kind. We are not liable for any damages or downtime resulting from the use of our service or the implementation of our automated code suggestions.</p>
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
