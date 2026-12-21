import '../src/index.css';
export const metadata = { title: 'FIA - Financial intelligence agency', description: 'Compare tax regimes and explore deductions.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
