'use client';

import { useState } from 'react';
import { KPICard } from '@/components/KPICard';
import PageHeader from '@/components/pageheader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';
import { PlusIcon, Search, LayoutGrid, List } from 'lucide-react';
import Sidebar from '@/components/sidebar';
import Topbar from '@/components/topbar';
import SmartLeadsDialog from '@/components/smartLeadsDialog';
import { useApiQuery } from '@/hooks/useApi';
import { Response } from '@/interfaces/response';
import { LeadPage, LeadPagesResponse, LeadPageStatus } from '@/interfaces/lead-page';
import { LeadPageCard } from './_components/lead-page-card';
import { RiProgress8Fill } from 'react-icons/ri';
import { Eye, MousePointerClick, TrendingUp, FileText } from 'lucide-react';
import { DataTable } from '@/components/dataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

const LeadPages = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const limit = 20;

  const {
    data: leadPagesData,
    isFetching,
    refetch,
  } = useApiQuery<Response<LeadPagesResponse>>(
    ['lead-pages', page.toString(), limit.toString(), statusFilter, search],
    `/lead-pages?page=${page}&limit=${limit}${statusFilter !== 'all' ? `&status=${statusFilter}` : ''}${
      search ? `&search=${encodeURIComponent(search)}` : ''
    }`,
  );

  const leadPages = leadPagesData?.data?.pages || [];
  const total = leadPagesData?.data?.total || 0;
  const totalPages = leadPagesData?.data?.totalPages || 1;

  const stats = {
    totalPages: total,
    publishedPages: leadPages.filter((p) => p.status === LeadPageStatus.PUBLISHED).length,
    totalViews: leadPages.reduce((sum, p) => sum + p.viewCount, 0),
    totalSubmissions: leadPages.reduce((sum, p) => sum + p.submissionCount, 0),
    avgConversionRate:
      leadPages.length > 0 ? leadPages.reduce((sum, p) => sum + p.conversionRate, 0) / leadPages.length : 0,
  };

  const KPIs = [
    {
      label: 'Total Pages',
      value: stats.totalPages,
      change: null,
      icon: FileText,
    },
    {
      label: 'Published Pages',
      value: stats.publishedPages,
      change: null,
      icon: RiProgress8Fill,
    },
    {
      label: 'Total Views',
      value: stats.totalViews,
      change: null,
      icon: Eye,
    },
    {
      label: 'Total Submissions',
      value: stats.totalSubmissions,
      change: null,
      icon: MousePointerClick,
    },
    {
      label: 'Avg. Conversion Rate',
      value: stats.avgConversionRate,
      suffix: '%',
      change: null,
      icon: TrendingUp,
    },
  ];

  const columns: ColumnDef<LeadPage>[] = [
    {
      accessorKey: 'title',
      header: 'Title',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.title}</span>
          {row.original.description && (
            <span className="text-xs text-muted-foreground line-clamp-1">{row.original.description}</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status;
        const variant =
          status === LeadPageStatus.PUBLISHED
            ? 'default'
            : status === LeadPageStatus.DRAFT
            ? 'secondary'
            : status === LeadPageStatus.PAUSED
            ? 'outline'
            : 'destructive';
        return <Badge variant={variant}>{status}</Badge>;
      },
    },
    {
      accessorKey: 'viewCount',
      header: 'Views',
    },
    {
      accessorKey: 'submissionCount',
      header: 'Submissions',
    },
    {
      accessorKey: 'conversionRate',
      header: 'Conversion Rate',
      cell: ({ row }) => `${row.original.conversionRate}%`,
    },
    {
      accessorKey: 'updatedAt',
      header: 'Last Updated',
      cell: ({ row }) => format(new Date(row.original.updatedAt), 'MMM d, yyyy'),
    },
  ];

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  return (
    <main className="w-full h-screen flex items-start flex-col md:flex-row">
      <Sidebar />
      <div className="w-full h-full flex flex-col">
        <Topbar />
        <div className="w-full h-full overflow-y-auto overflow-x-hidden bg-background flex flex-col items-start gap-4 sm:gap-6 p-6">
          <PageHeader title="Lead Pages" description="Manage and track your lead capture pages">
            <Link href="/lead-pages/builder">
              <Button className="flex items-center" icon={<PlusIcon className="h-4 w-4" />}>
                Create Lead Page
              </Button>
            </Link>
          </PageHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full">
            {KPIs.map((kpi, index) => (
              <KPICard key={index} kpi={kpi} loading={isFetching} />
            ))}
          </div>

          <div className="w-full space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search lead pages..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value={LeadPageStatus.PUBLISHED}>Published</SelectItem>
                    <SelectItem value={LeadPageStatus.DRAFT}>Draft</SelectItem>
                    <SelectItem value={LeadPageStatus.PAUSED}>Paused</SelectItem>
                    <SelectItem value={LeadPageStatus.ARCHIVED}>Archived</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center border rounded-md">
                  <Button
                    variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-10 w-10 rounded-none rounded-l-md"
                    onClick={() => setViewMode('grid')}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-10 w-10 rounded-none rounded-r-md"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {isFetching ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <div key={`skeleton-${i}`} className="h-[320px] bg-muted animate-pulse rounded-xl" />
                  ))
                ) : leadPages.length > 0 ? (
                  leadPages.map((leadPage: LeadPage) => (
                    <LeadPageCard key={leadPage.id} leadPage={leadPage} onRefresh={refetch} />
                  ))
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No lead pages found</h3>
                    <p className="text-muted-foreground text-center mb-4">
                      {search || statusFilter !== 'all'
                        ? 'Try adjusting your filters or search term'
                        : 'Create your first lead page to get started'}
                    </p>
                    <Link href="/lead-pages/builder">
                      <Button>
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Create Lead Page
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <DataTable
                title={`Lead Pages (${leadPages.length})`}
                columns={columns}
                data={leadPages}
                loading={isFetching}
                refresh={refetch}
                pagination={{
                  currentPage: page,
                  totalPages,
                  onPageChange: handlePageChange,
                  pageSize: limit,
                  onPageSizeChange: () => {},
                }}
              />
            )}
          </div>
        </div>
      </div>
      <SmartLeadsDialog />
    </main>
  );
};

export default LeadPages;
