import { Sidebar } from "@/components/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
      <Sidebar />
      <main className="min-w-0 flex-1 lg:overflow-y-auto">
        <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-8 lg:px-12 lg:py-11">{children}</div>
      </main>
    </div>
  );
}
