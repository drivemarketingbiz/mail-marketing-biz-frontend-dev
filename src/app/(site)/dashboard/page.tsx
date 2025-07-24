'use client';

import { KPICard } from '@/components/KPICard';
import PageHeader from '@/components/pageheader';
import { TbMessageCircle } from 'react-icons/tb';
import { RiContactsLine } from 'react-icons/ri';
import { MdOutlineAttachEmail, MdOutlineDescription } from 'react-icons/md';
import { FiMessageSquare } from 'react-icons/fi';
import { ContactsTable } from '@/app/(site)/dashboard/_components/contactsTable';
import { ConversationsTable } from '@/app/(site)/dashboard/_components/conversationsTable';
import { useApiQuery } from '@/hooks/useApi';
import { Response } from '@/interfaces/response';

interface StatWithChange {
  count: number;
  change: number;
}

interface UserStats {
  formEntries: StatWithChange;
  conversations: StatWithChange;
  emailsSent: StatWithChange;
  smsSent: StatWithChange;
  totalContacts: StatWithChange;
}

export default function Dashboard() {
  const { data: stats, isFetching: isFetchingStats } = useApiQuery<Response<UserStats>>(
    ['stats'],
    '/users/stats',
  );

  const KPIs = [
    {
      label: 'Form Entries',
      value: stats?.data.formEntries.count ?? 0,
      change: stats?.data.formEntries.change ?? 0,
      icon: MdOutlineDescription,
    },
    {
      label: 'Conversations',
      value: stats?.data.conversations.count ?? 0,
      change: stats?.data.conversations.change ?? 0,
      icon: TbMessageCircle,
    },
    {
      label: 'Emails Sent',
      value: stats?.data.emailsSent.count ?? 0,
      change: stats?.data.emailsSent.change ?? 0,
      icon: MdOutlineAttachEmail,
    },
    {
      label: 'SMS Sent',
      value: stats?.data.smsSent.count ?? 0,
      change: stats?.data.smsSent.change ?? 0,
      icon: FiMessageSquare,
    },
    {
      label: 'Total Contacts',
      value: stats?.data.totalContacts.count ?? 0,
      change: stats?.data.totalContacts.change ?? 0,
      icon: RiContactsLine,
    },
  ];

  return (
    <div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
      <PageHeader title="Dashboard" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 w-full">
        {KPIs.map((kpi, index) => (
          <KPICard kpi={kpi} key={index} loading={isFetchingStats} />
        ))}
      </div>

      <div className="flex flex-col gap-4 sm:gap-6 w-full">
        <ContactsTable />
        <ConversationsTable />
      </div>
    </div>
  );
}
