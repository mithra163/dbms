import { useState } from "react";
import { motion } from "framer-motion";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { AITeacherButton, AITeacherPanel } from "@/features/ai-teacher";
import type { HealthCheckState } from "@/hooks/useHealthCheck";

interface AppLayoutProps {
  health: HealthCheckState;
}

export function AppLayout({ health }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const isDedicatedAiPage = pathname === "/ai-teacher";

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobile={() => setMobileOpen(true)} health={health} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="mx-auto max-w-6xl"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {!isDedicatedAiPage ? (
        <>
          <AITeacherButton />
          <AITeacherPanel variant="drawer" />
        </>
      ) : null}
    </div>
  );
}
