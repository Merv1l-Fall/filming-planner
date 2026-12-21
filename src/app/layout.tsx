import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import AuthGate from "@/components/AuthGate";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
	title: "Filming planner",
	description: "Plan shots by story part and tick them off on the day.",
};

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	themeColor: "#1e1f22",
};

// Wraps every page: font, styles and sign-in
export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body className={inter.className}>
				<AuthGate>{children}</AuthGate>
			</body>
		</html>
	);
}
