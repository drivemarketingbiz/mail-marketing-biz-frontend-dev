'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Subpage {
  pageName: string;
}

interface Props {
  subpages: Subpage[];
  selectedPage: string;
  setSelectedPage: (page: string) => void;
}

const CanvasTabsBar: React.FC<Props> = ({ subpages, selectedPage, setSelectedPage }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollButtons = () => {
    const container = scrollRef.current;
    if (container) {
      const { scrollLeft, scrollWidth, clientWidth } = container;

      const scrollRightRemaining = scrollWidth - clientWidth - scrollLeft;

      setCanScrollLeft(scrollLeft > 1); // 1 instead of 0 to avoid flicker
      setCanScrollRight(scrollRightRemaining > 1); // 1 to account for precision

      console.log('HERE IN checkScrollButtons', {
        scrollLeft: container.scrollLeft,
        scrollWidth: container.scrollWidth,
        clientWidth: container.clientWidth,
      });
    }
  };

  const scrollLeft = () => {
    scrollRef.current?.scrollBy({ left: -150, behavior: 'smooth' });
    requestAnimationFrame(() => requestAnimationFrame(checkScrollButtons));
  };

  const scrollRight = () => {
    scrollRef.current?.scrollBy({ left: 150, behavior: 'smooth' });
    requestAnimationFrame(() => requestAnimationFrame(checkScrollButtons));
  };

  useEffect(() => {
    const waitForContainer = () => {
      const container = scrollRef.current;

      if (container && container.clientWidth > 0) {
        checkScrollButtons();

        const observer = new ResizeObserver(checkScrollButtons);
        observer.observe(container);

        container.addEventListener('scroll', checkScrollButtons);
        window.addEventListener('resize', checkScrollButtons);

        return () => {
          observer.disconnect();
          container.removeEventListener('scroll', checkScrollButtons);
          window.removeEventListener('resize', checkScrollButtons);
        };
      } else {
        // Retry after next frame if not ready
        requestAnimationFrame(waitForContainer);
      }
    };

    waitForContainer(); // <--- Start waiting
  }, []);

  if (!subpages.length) return null;

  return (
    <div className="relative z-10 w-full px-4 bg-background/80 backdrop-blur-sm">
      <div className="relative max-w-[500px] mx-auto w-full">
        {/* Left Button */}
        {canScrollLeft && (
          <Button
            variant="ghost"
            size="icon"
            className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 h-7 w-7 rounded-full bg-background shadow-md border hidden md:flex hover:bg-accent`}
            onClick={scrollLeft}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}

        {/* Right Button */}
        {canScrollRight && (
          <Button
            variant="ghost"
            size="icon"
            className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 h-7 w-7 rounded-full bg-background shadow-md border hidden md:flex hover:bg-accent`}
            onClick={scrollRight}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}

        {/* Scrollable Tab List */}
        <div className="md:px-10">
          <div
            ref={scrollRef}
            className="overflow-x-auto scrollbar-hide w-[300px] md:w-full"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <div className="inline-flex gap-1 bg-muted/50 p-1 rounded-full whitespace-nowrap w-max">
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
        </div>
      </div>
    </div>
  );
};

export default CanvasTabsBar;
