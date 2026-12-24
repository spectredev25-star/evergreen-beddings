import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartProvider } from "@/components/cart/CartProvider";
export const metadata: Metadata = { title:{default:"Evergreen | Comfort, elevated",template:"%s | Evergreen"}, description:"Premium white bedding, bedsheets, duvets and pillows for homes and hospitality spaces. Enquire directly with Evergreen on WhatsApp.", openGraph:{title:"Evergreen | Comfort, elevated",description:"Considered comfort for every room.",type:"website"} };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><CartProvider><SiteHeader/><main>{children}</main><SiteFooter/></CartProvider></body></html>; }