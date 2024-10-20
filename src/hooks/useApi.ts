import { useQuery, useMutation, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import api from '../lib/api';
import { AxiosError, AxiosRequestConfig } from 'axios';

export function useApiQuery<TData = unknown, TError = AxiosError>(
   key: string | string[],
   url: string,
   options?: UseQueryOptions<TData, TError> & { config?: AxiosRequestConfig }
) {
   return useQuery<TData, TError>({
      queryKey: Array.isArray(key) ? key : [key],
      queryFn: async () => {
         const { data } = await api.get<TData>(url, options?.config);
         return data;
      },
      ...options,
   });
}

export function useApiMutation<TData = unknown, TVariables = unknown, TError = AxiosError>(
   url: string,
   method: 'POST' | 'PUT' | 'DELETE' | 'PATCH',
   options?: UseMutationOptions<TData, TError, TVariables> & { config?: AxiosRequestConfig }
) {
   return useMutation<TData, TError, TVariables>({
      mutationFn: async (variables) => {
         const config: AxiosRequestConfig = {
            url,
            method,
            ...(typeof variables === 'object' && !Array.isArray(variables) ? variables : { data: variables }),
            ...options?.config,
         };
         const { data } = await api(config);
         return data;
      },
      ...options,
   });
}