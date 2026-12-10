import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useLogout } from '@/features/auth/queries';
import { pageRequest } from '@/shared/api/types';
import { meApi } from './api';
import { downloadJson, exportFileName } from './model/exportFile';
import type { DeleteMyAccount } from './types';

export const useMyOverview = (enabled = true) =>
  useQuery({ queryKey: ['me', 'overview'], queryFn: meApi.getOverview, enabled });

/** Under `signals`, so following or unfollowing anywhere refreshes the list. */
export const useFollowedSignals = (page: number) =>
  useQuery({
    queryKey: ['signals', 'followed', page],
    queryFn: () => meApi.getFollowedSignals(pageRequest(page)),
    placeholderData: keepPreviousData,
  });

export const useDownloadMyData = () =>
  useMutation({
    mutationFn: meApi.getDataExport,
    onSuccess: (data) => downloadJson(exportFileName(new Date()), data),
  });

export const useDeleteAccount = () => {
  const logout = useLogout();
  return useMutation({
    mutationFn: (body: DeleteMyAccount) => meApi.deleteAccount(body),
    onSuccess: () => logout(),
  });
};
