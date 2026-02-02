
import type { Metadata } from "next";
import "./globals.css";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { ThemeProvider } from "@/components/theme-provider"
import { ModeToggle } from "@/components/mode-toggle"
import { Toaster } from "sonner"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

export const metadata: Metadata = {
  title: "أبو يمن - لوحة التحكم",
  description: "لوحة تحكم احترافية لإدارة نظام أبو يمن",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="mesh-bg min-h-screen font-arabic" suppressHydrationWarning>
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <SidebarProvider suppressHydrationWarning>
              <AppSidebar />
              <main className="flex-1 relative min-w-0">
                <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border/40 px-4 sticky top-0 bg-background/50 backdrop-blur-md z-10">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1 hover:bg-primary/10 transition-colors" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <Breadcrumb>
                            <BreadcrumbList suppressHydrationWarning>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="/" suppressHydrationWarning className="font-semibold text-primary">المشرف</BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="hidden md:block" />
                                <BreadcrumbItem>
                                    <BreadcrumbPage className="font-bold">لوحة التحكم</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                    <div className="px-4">
                        <ModeToggle />
                    </div>
                </header>
                <div className="p-4 md:p-8 animate-fade-in relative z-0">
                    {children}
                </div>
              </main>
              <Toaster richColors position="top-center" dir="rtl" />
            </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
