import { Sidebar } from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-950">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8 relative">
        <div className="absolute inset-0 bg-mesh opacity-20 pointer-events-none" />
        <div className="relative z-10 max-w-6xl mx-auto space-y-8 animate-fade-in-up">
          {children}
        </div>
      </main>
    </div>
  );
}
