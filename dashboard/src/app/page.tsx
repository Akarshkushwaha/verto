export default function Dashboard() {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
        <p className="text-gray-400 mt-2">Overview of your recent deployment checks.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Total Deploy Checks</h3>
          <p className="text-3xl font-semibold text-white">128</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Safe to Deploy</h3>
          <p className="text-3xl font-semibold text-emerald-400">94</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-sm font-medium text-gray-400 mb-2">Blocked / Danger</h3>
          <p className="text-3xl font-semibold text-red-400">12</p>
        </div>
      </div>
      
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Checks</h2>
        <div className="text-gray-400 text-sm">
          No recent checks found. Connect your GitHub App to start analyzing PRs.
        </div>
      </div>
    </div>
  );
}
