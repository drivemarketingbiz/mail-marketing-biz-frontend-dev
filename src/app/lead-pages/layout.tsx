import React from 'react';
import Topbar from '@/components/topbar';

export default function LeadPagesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="w-full h-screen flex flex-col items-start justify-start overflow-hidden">
      <div className="w-full h-full flex flex-col">
        <Topbar />
        <div className="w-full h-full overflow-y-auto overflow-x-hidden bg-background p-6">{children}</div>
      </div>
    </main>
  );
}
