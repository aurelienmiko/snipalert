import type { Metadata, Viewport } from "next";
import { Inter, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { CheckoutRiskDialog } from "@/components/checkout/checkout-risk-dialog";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";

const inter = Inter({ subsets: ["latin"] });
const brandFont = Schibsted_Grotesk({
    subsets: ["latin"],
    variable: "--font-schibsted",
});

export const metadata: Metadata = {
    metadataBase: new URL("http://localhost:3000"),
    title: "SnipAlert",
    description: "Les bonnes affaires, avant tout le monde.",
    robots: {
        index: false,
        follow: false,
    },
    applicationName: "SnipAlert",
    appleWebApp: {
        capable: true,
        title: "SnipAlert",
        statusBarStyle: "default",
    },
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#14161f" },
    ],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="fr" suppressHydrationWarning>
            <body
                className={`${inter.className} ${brandFont.variable} min-h-screen antialiased`}
            >
                <ThemeProvider>
                    {children}
                    <CheckoutRiskDialog />
                    <Toaster position="top-right" richColors />
                    <ServiceWorkerRegistration />
                </ThemeProvider>
            </body>
        </html>
    );
}
