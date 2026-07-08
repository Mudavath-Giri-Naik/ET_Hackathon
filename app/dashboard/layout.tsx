import { Sidebar } from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[18rem_minmax(0,1fr)]">
      <Sidebar />
      <main className="min-w-0 px-4 py-6 md:px-8">{children}</main>
    </div>
  );
}
