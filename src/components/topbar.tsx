'use client';

import { TbBasketSearch } from 'react-icons/tb';
import { Button } from './ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { sidebarGroups } from './sidebar';
import ProfileDropdown from './profileDropdown';
import NotificationsBell from './notificationsBell';
import { useApiQuery } from '@/hooks/useApi';
import { Response } from '@/interfaces/response';
import { ClipLoader } from 'react-spinners';
import { SubscriptionWithPlan } from '@/interfaces/billing';
import AccountSwitcher from './accountSwitcher';
import { useUser } from '@/providers/userProvider';
import { LightningBoltIcon } from '@radix-ui/react-icons';
import Link from 'next/link';

const Topbar = () => {
  const [open, setOpen] = useState(false);
  const { user, isLoading: loadingUser } = useUser();

  const { data: activeSubscription } = useApiQuery<Response<SubscriptionWithPlan>>(
    ['subscription'],
    '/billing/subscription',
  );

  const isFreePlan = !activeSubscription?.data || activeSubscription.data.plan?.type === 'free';

  const router = useRouter();

  const handleSearch = (command: string) => {
    setOpen(false);
    if (command.trim()) {
      router.push(command);
    }
  };

  return (
    <div className="w-full bg-secondary/50 p-4 h-16 flex items-center justify-between border-b">
      <div className="flex items-center gap-2">
        <div className="hidden md:block">
          <AccountSwitcher />
        </div>
        <div className="flex-1 max-w-xl pl-14 md:pl-0">
          <Button
            variant="outline"
            className="justify-start text-left font-normal w-full max-w-[300px]"
            onClick={() => setOpen(true)}
          >
            <TbBasketSearch className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Search...</span>
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 sm:gap-4">
        <Link href="https://www.marketing.biz/service" target="_blank">
          <Button variant="default" size="sm" icon={<LightningBoltIcon className="h-4 w-4" />}>
            Get Leads Fast
          </Button>
        </Link>
        {loadingUser ? (
          <ClipLoader size={13} />
        ) : (
          <p className="text-xs sm:text-sm font-medium hidden lg:block">Hi, {user?.firstName} 👋</p>
        )}
        <NotificationsBell />
        <ProfileDropdown user={user!} isPro={!isFreePlan} />
      </div>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {sidebarGroups.map((group) => (
            <CommandGroup key={group.name} heading={group.name}>
              {group.items.map((item) => (
                <CommandItem key={item.href || item.label} onSelect={() => handleSearch(item.href ?? '')}>
                  <item.icon className="mr-2 h-5 w-4" />
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </div>
  );
};

export default Topbar;
