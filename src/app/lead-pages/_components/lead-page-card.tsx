'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { LeadPage, LeadPageStatus } from '@/interfaces/lead-page';
import {
  Eye,
  Edit,
  Copy,
  Globe,
  MoreHorizontal,
  Trash2,
  Play,
  Pause,
  BarChart3,
  ExternalLink,
  MousePointerClick,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useApiMutation } from '@/hooks/useApi';
import { useToast } from '@/components/ui/use-toast';
import { Response } from '@/interfaces/response';

interface LeadPageCardProps {
  leadPage: LeadPage;
  onRefresh?: () => void;
}

export function LeadPageCard({ leadPage, onRefresh }: LeadPageCardProps) {
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showUnpublishDialog, setShowUnpublishDialog] = useState(false);
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);

  const { mutate: publishPage, isPending: isPublishing } = useApiMutation<Response<LeadPage>, {}>(
    `/lead-pages/${leadPage.id}/publish`,
    'PATCH',
    {
      onSuccess: () => {
        toast({
          title: 'Success',
          description: 'Lead page published successfully!',
        });
        onRefresh?.();
      },
      onError: () => {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to publish lead page',
        });
      },
    },
  );

  const { mutate: unpublishPage, isPending: isUnpublishing } = useApiMutation<Response<LeadPage>, {}>(
    `/lead-pages/${leadPage.id}/unpublish`,
    'PATCH',
    {
      onSuccess: () => {
        setShowUnpublishDialog(false);
        toast({
          title: 'Success',
          description: 'Lead page unpublished successfully!',
        });
        onRefresh?.();
      },
      onError: () => {
        setShowUnpublishDialog(false);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to unpublish lead page',
        });
      },
    },
  );

  const { mutate: duplicatePage, isPending: isDuplicating } = useApiMutation<Response<LeadPage>, {}>(
    `/lead-pages/${leadPage.id}/duplicate`,
    'POST',
    {
      onSuccess: () => {
        setShowDuplicateDialog(false);
        toast({
          title: 'Success',
          description: 'Lead page duplicated successfully!',
        });
        onRefresh?.();
      },
      onError: () => {
        setShowDuplicateDialog(false);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to duplicate lead page',
        });
      },
    },
  );

  const { mutate: deletePage, isPending: isDeleting } = useApiMutation<void, {}>(
    `/lead-pages/${leadPage.id}`,
    'DELETE',
    {
      onSuccess: () => {
        setShowDeleteDialog(false);
        toast({
          title: 'Success',
          description: 'Lead page deleted successfully!',
        });
        onRefresh?.();
      },
      onError: () => {
        setShowDeleteDialog(false);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to delete lead page',
        });
      },
    },
  );

  const getStatusBadge = (status: LeadPageStatus) => {
    switch (status) {
      case LeadPageStatus.PUBLISHED:
        return <Badge variant="default">Published</Badge>;
      case LeadPageStatus.DRAFT:
        return <Badge variant="secondary">Draft</Badge>;
      case LeadPageStatus.PAUSED:
        return <Badge variant="outline">Paused</Badge>;
      case LeadPageStatus.ARCHIVED:
        return <Badge variant="destructive">Archived</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handlePublishToggle = () => {
    if (leadPage.status === LeadPageStatus.PUBLISHED) {
      setShowUnpublishDialog(true);
    } else {
      publishPage({ params: {}, body: {} });
    }
  };

  const handleDuplicate = () => {
    setShowDuplicateDialog(true);
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmUnpublish = () => {
    unpublishPage({ params: {}, body: {} });
  };

  const confirmDuplicate = () => {
    duplicatePage({ params: {}, body: {} });
  };

  const confirmDelete = () => {
    deletePage({ params: {}, body: {} });
  };

  const conversionRateColor =
    leadPage.conversionRate >= 5
      ? 'text-green-600'
      : leadPage.conversionRate >= 2
      ? 'text-yellow-600'
      : 'text-red-600';

  const isPublished = leadPage.status === LeadPageStatus.PUBLISHED;
  const publicUrl = typeof window !== 'undefined' ? `${window.location.origin}/p/${leadPage.slug}` : '';

  return (
    <div className="group relative overflow-hidden rounded-xl border bg-card transition-all duration-200 h-[320px]">
      <div className="absolute inset-x-0 top-0 h-[100px] bg-gradient-to-br from-primary/5 via-primary/10 to-transparent" />

      <div className="relative p-6 flex flex-col h-full">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Globe className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-lg truncate">{leadPage.title}</h4>
              {getStatusBadge(leadPage.status)}
            </div>
            {leadPage.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">{leadPage.description}</p>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0 shrink-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <Link href={`/lead-pages/builder?id=${leadPage.id}`}>
                <DropdownMenuItem className="flex items-center gap-2">
                  <Edit className="h-4 w-4" />
                  Edit Page
                </DropdownMenuItem>
              </Link>
              {isPublished && (
                <DropdownMenuItem
                  onClick={() => window.open(publicUrl, '_blank')}
                  className="flex items-center gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  View Live
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handlePublishToggle}
                disabled={isPublishing || isUnpublishing}
                className="flex items-center gap-2"
              >
                {isPublished ? (
                  <>
                    {isUnpublishing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Pause className="h-4 w-4" />
                    )}
                    {isUnpublishing ? 'Unpublishing...' : 'Unpublish'}
                  </>
                ) : (
                  <>
                    {isPublishing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    {isPublishing ? 'Publishing...' : 'Publish'}
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleDuplicate}
                disabled={isDuplicating}
                className="flex items-center gap-2"
              >
                {isDuplicating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
                {isDuplicating ? 'Duplicating...' : 'Duplicate'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex items-center gap-2 text-red-600 focus:text-red-600"
              >
                {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                {isDeleting ? 'Deleting...' : 'Delete'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-8">
          <div className="space-y-1 p-3 rounded-lg">
            <div className="text-2xl font-semibold">{leadPage.viewCount}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <Eye className="h-3 w-3" />
              Views
            </div>
          </div>
          <div className="space-y-1 p-3 rounded-lg">
            <div className="text-2xl font-semibold">{leadPage.submissionCount}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <MousePointerClick className="h-3 w-3" />
              Submissions
            </div>
          </div>
          <div className="space-y-1 p-3 rounded-lg">
            <div className={cn('text-2xl font-semibold', conversionRateColor)}>
              {leadPage.conversionRate}%
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <BarChart3 className="h-3 w-3" />
              Conversion
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-background to-background/50">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
            <span>
              {leadPage.publishedAt
                ? `Published ${format(new Date(leadPage.publishedAt), 'MMM d, yyyy')}`
                : `Updated ${format(new Date(leadPage.updatedAt), 'MMM d, yyyy')}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/lead-pages/builder?id=${leadPage.id}`} className="flex-1">
              <Button variant="outline" size="sm" className="w-full gap-2">
                <Edit className="h-4 w-4" />
                Edit
              </Button>
            </Link>
            {isPublished ? (
              <Button onClick={() => window.open(publicUrl, '_blank')} size="sm" className="flex-1 gap-2">
                <Eye className="h-4 w-4" />
                View Live
              </Button>
            ) : (
              <Button
                onClick={handlePublishToggle}
                disabled={isPublishing}
                size="sm"
                className="flex-1 gap-2"
              >
                <Play className="h-4 w-4" />
                {isPublishing ? 'Publishing...' : 'Publish'}
              </Button>
            )}
          </div>
        </div>
      </div>

      <AlertDialog open={showDeleteDialog} onOpenChange={(open) => !isDeleting && setShowDeleteDialog(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lead Page</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{leadPage.title}"? This action cannot be undone and will
              permanently remove the lead page and all its data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <Button
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                'Delete Lead Page'
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={showUnpublishDialog}
        onOpenChange={(open) => !isUnpublishing && setShowUnpublishDialog(open)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unpublish Lead Page</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unpublish "{leadPage.title}"? This will make the page inaccessible to
              visitors. You can republish it later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUnpublishing}>Cancel</AlertDialogCancel>
            <Button
              onClick={confirmUnpublish}
              disabled={isUnpublishing}
              className="bg-orange-600 hover:bg-orange-700 focus:ring-orange-600"
            >
              {isUnpublishing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Unpublishing...
                </>
              ) : (
                'Unpublish Page'
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={showDuplicateDialog}
        onOpenChange={(open) => !isDuplicating && setShowDuplicateDialog(open)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Duplicate Lead Page</AlertDialogTitle>
            <AlertDialogDescription>
              This will create a copy of "{leadPage.title}" with all its content and settings. The duplicated
              page will be saved as a draft.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDuplicating}>Cancel</AlertDialogCancel>
            <Button onClick={confirmDuplicate} disabled={isDuplicating}>
              {isDuplicating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Duplicating...
                </>
              ) : (
                'Duplicate Page'
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
