import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/layout/Sidebar"
import { UserMenu } from "@/components/layout/UserMenu"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect("/login")

  return (
    <div className="min-h-screen bg-slate-50/50">
      <Sidebar />
      <div className="pl-60">
        <header className="sticky top-0 z-30 h-14 border-b bg-background/95 backdrop-blur-sm flex items-center justify-end px-6">
          <UserMenu user={session.user} />
        </header>
        <main className="p-6 max-w-5xl">{children}</main>
      </div>
    </div>
  )
}
