import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'CSC Professional Reviewer', description: 'A guided Civil Service Exam Professional Level practice reviewer.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
