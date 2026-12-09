import { useMutation } from '@tanstack/vue-query'

import { getAjax } from '@/api/ajax'
import { isFailedApiResult } from '@/api/processApiResponse'

import { isActivityHistoryAvailable } from '../composables/useActivityHistoryPopup'

export interface CreateActivityHistoryFromHashParams {
  Hash: string
  EventName: string
}

export function useCreateActivityHistoryFromHashMutation() {
  return useMutation({
    mutationFn: async (params: CreateActivityHistoryFromHashParams) => {
      if (!isActivityHistoryAvailable()) {
        return false
      }

      const response = await getAjax().post({
        module: 'ActivityHistory',
        method: 'CreateFromHash',
        parameters: params,
      })

      if (isFailedApiResult(response.Result)) {
        return false
      }

      return response.Result === true || response.Result === 1
    },
  })
}
