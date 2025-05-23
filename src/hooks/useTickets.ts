"use client";

import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import {
   Ticket,
   TicketFilters,
   TicketAnalytics,
   CreateTicketRequest,
   ResolveTicketRequest,
   AddCommentRequest
} from "@/interfaces/ticket";
import { Response } from "@/interfaces/response";

export function useTickets(filters?: TicketFilters) {
   const queryClient = useQueryClient();
   const { toast } = useToast();

   // Build query string from filters
   const buildQueryString = (filters?: TicketFilters) => {
      if (!filters) return '';

      const params = new URLSearchParams();

      if (filters.status?.length) {
         filters.status.forEach(status => params.append('status', status));
      }
      if (filters.severity?.length) {
         filters.severity.forEach(severity => params.append('severity', severity));
      }
      if (filters.category?.length) {
         filters.category.forEach(category => params.append('category', category));
      }
      if (filters.source?.length) {
         filters.source.forEach(source => params.append('source', source));
      }
      if (filters.type?.length) {
         filters.type.forEach(type => params.append('type', type));
      }
      if (filters.userId) params.append('userId', filters.userId);
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom.toISOString());
      if (filters.dateTo) params.append('dateTo', filters.dateTo.toISOString());
      if (filters.search) params.append('search', filters.search);
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.offset) params.append('offset', filters.offset.toString());

      return params.toString() ? `?${params.toString()}` : '';
   };

   // Query to get tickets
   const {
      data: ticketsData,
      isLoading: isLoadingTickets,
      error: ticketsError,
      refetch: refetchTickets
   } = useApiQuery<Response<{ tickets: Ticket[]; total: number }>>(
      ['tickets', JSON.stringify(filters)],
      `/tickets${buildQueryString(filters)}`,
      {
         refetchOnWindowFocus: false,
         refetchInterval: 30000, // Refetch every 30 seconds
      }
   );

   // Query to get analytics
   const {
      data: analyticsData,
      isLoading: isLoadingAnalytics,
      refetch: refetchAnalytics
   } = useApiQuery<Response<TicketAnalytics>>(
      ['ticket-analytics'],
      '/tickets/analytics',
      {
         refetchOnWindowFocus: false,
         refetchInterval: 60000, // Refetch every minute
      }
   );

   // Mutation to create a ticket
   const createTicketMutation = useApiMutation<Response<Ticket>, CreateTicketRequest, void>(
      '/tickets',
      'POST',
      {
         onSuccess: () => {
            toast({
               title: "Success",
               description: "Ticket created successfully",
            });
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            queryClient.invalidateQueries({ queryKey: ['ticket-analytics'] });
         },
         onError: (error) => {
            toast({
               title: "Error",
               description: `Failed to create ticket: ${error.response?.data?.meta?.errors?.[0] || error.message}`,
               variant: "destructive",
            });
         },
      }
   );

   // Mutation to resolve a ticket
   const resolveTicketMutation = useApiMutation<Response<Ticket>, ResolveTicketRequest, { ticketId: string }>(
      ({ ticketId }) => `/tickets/${ticketId}/resolve`,
      'PATCH',
      {
         onSuccess: () => {
            toast({
               title: "Success",
               description: "Ticket resolved successfully",
            });
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            queryClient.invalidateQueries({ queryKey: ['ticket-analytics'] });
         },
         onError: (error) => {
            toast({
               title: "Error",
               description: `Failed to resolve ticket: ${error.response?.data?.meta?.errors?.[0] || error.message}`,
               variant: "destructive",
            });
         },
      }
   );

   // Mutation to add a comment
   const addCommentMutation = useApiMutation<Response<void>, AddCommentRequest, { ticketId: string }>(
      ({ ticketId }) => `/tickets/${ticketId}/comments`,
      'POST',
      {
         onSuccess: () => {
            toast({
               title: "Success",
               description: "Comment added successfully",
            });
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
         },
         onError: (error) => {
            toast({
               title: "Error",
               description: `Failed to add comment: ${error.response?.data?.meta?.errors?.[0] || error.message}`,
               variant: "destructive",
            });
         },
      }
   );

   // Mutation to cleanup old tickets
   const cleanupTicketsMutation = useApiMutation<Response<{ message: string }>, { daysOld?: number }, void>(
      '/tickets/cleanup',
      'POST',
      {
         onSuccess: (data) => {
            toast({
               title: "Success",
               description: data.data?.message || "Old tickets cleaned up successfully",
            });
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            queryClient.invalidateQueries({ queryKey: ['ticket-analytics'] });
         },
         onError: (error) => {
            toast({
               title: "Error",
               description: `Failed to cleanup tickets: ${error.response?.data?.meta?.errors?.[0] || error.message}`,
               variant: "destructive",
            });
         },
      }
   );

   return {
      // Data
      tickets: ticketsData?.data?.tickets || [],
      totalTickets: ticketsData?.data?.total || 0,
      analytics: analyticsData?.data,

      // Loading states
      isLoadingTickets,
      isLoadingAnalytics,

      // Error states
      ticketsError,

      // Actions
      createTicket: (data: CreateTicketRequest) =>
         createTicketMutation.mutate({ params: undefined as any, body: data }),
      resolveTicket: (ticketId: string, data: ResolveTicketRequest) =>
         resolveTicketMutation.mutate({ params: { ticketId }, body: data }),
      addComment: (ticketId: string, data: AddCommentRequest) =>
         addCommentMutation.mutate({ params: { ticketId }, body: data }),
      cleanupTickets: (daysOld?: number) =>
         cleanupTicketsMutation.mutate({ params: undefined as any, body: { daysOld } }),

      // Refetch functions
      refetchTickets,
      refetchAnalytics,

      // Mutation states
      isCreating: createTicketMutation.isPending,
      isResolving: resolveTicketMutation.isPending,
      isAddingComment: addCommentMutation.isPending,
      isCleaningUp: cleanupTicketsMutation.isPending,
   };
} 