import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Device Stream Dashboard',
  description: 'Real-time dashboard for device stream data visualization',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

