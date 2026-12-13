import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./base.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-montserrat",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

// viewport-fit=cover deixa o env(safe-area-inset-*) informar o recorte e a barra do iPhone.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0c0e",
};

export const metadata: Metadata = {
  title: "Gestão de oficina mecânica — demonstração | Crivo Sistemas",
  description:
    "Experimente o pátio, a ordem de serviço, o orçamento aprovado pelo celular do cliente e os lembretes em um sistema ilustrativo criado pela Crivo. Todos os dados são fictícios.",
  applicationName: "Crivo Sistemas",
  referrer: "no-referrer",
  robots: { index: false, follow: true },
  icons: {
    icon: [
      { url: `${basePath}/assets/icon-48.png`, sizes: "48x48", type: "image/png" },
      { url: `${basePath}/assets/icon-192.png`, sizes: "192x192", type: "image/png" },
    ],
    apple: { url: `${basePath}/assets/apple-icon.png`, sizes: "180x180", type: "image/png" },
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body className={`${inter.variable} ${montserrat.variable}`}>
        <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
        {children}
      </body>
    </html>
  );
}
