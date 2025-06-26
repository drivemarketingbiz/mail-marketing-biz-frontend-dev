import React from 'react';
import { Button } from '@/components/ui/button';

interface Subpage {
  pageName: string;
}

interface Props {
  subpages: Subpage[];
  selectedPage: string;
  setSelectedPage: (page: string) => void;
}

const CanvasTabsBar: React.FC<Props> = ({ subpages, selectedPage, setSelectedPage }) => (
  <div
    className={
      'relative z-10 flex items-center px-4 py-2 bg-background/80 backdrop-blur-sm border-b border-border/30' +
      (subpages.length <= 1 ? ' justify-end' : '')
    }
  >
    {subpages.length >= 1 && (
      <div className="flex flex-1 justify-center">
        <div className="flex flex-row gap-1 bg-muted/50 p-1 rounded-full">
          <Button
            key="main"
            variant={selectedPage === 'Main Page' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setSelectedPage('Main Page')}
            className="flex items-center gap-2 px-4 py-2 h-8 text-xs font-medium"
          >
            <span>Main Page</span>
          </Button>
          {subpages.map(({ pageName }) => (
            <Button
              key={pageName}
              variant={selectedPage === pageName ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setSelectedPage(pageName)}
              className="flex items-center gap-2 px-4 py-2 h-8 text-xs font-medium"
            >
              <span>{pageName}</span>
            </Button>
          ))}
        </div>
      </div>
    )}
  </div>
);

export default CanvasTabsBar;
