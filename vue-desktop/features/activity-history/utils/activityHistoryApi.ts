import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'

export interface ActivityHistoryItem {
  Timestamp: number
  Action: string
  GuestPublicId: string
  IpAddress: string
}

export interface ActivityHistoryListResult {
  Items: ActivityHistoryItem[]
  Count: number
}

export interface ActivityHistoryResource {
  resourceType: string
  resourceId: string
}

async function postActivityHistoryMethod<Params extends Record<string, unknown>>(
  method: string,
  parameters: Params,
): Promise<unknown> {
  const response = await getAjax().post({
    module: 'ActivityHistory',
    method,
    parameters,
  })

  if (isFailedApiResult(response.Result)) {
    if (shouldDisplayApiError(response.ErrorCode)) {
      showErrorByCode(response)
    }

    throw new Error('ActivityHistory API request failed')
  }

  return response.Result
}

export async function getActivityHistoryList(
  resource: ActivityHistoryResource,
  offset: number,
  limit: number,
): Promise<ActivityHistoryListResult> {
  const result = await postActivityHistoryMethod('GetList', {
    ResourceType: resource.resourceType,
    ResourceId: resource.resourceId,
    Offset: offset,
    Limit: limit,
  })

  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    return { Items: [], Count: 0 }
  }

  const record = result as Record<string, unknown>

  return {
    Items: Array.isArray(record.Items) ? (record.Items as ActivityHistoryItem[]) : [],
    Count: Number(record.Count) || 0,
  }
}

export async function deleteActivityHistory(resource: ActivityHistoryResource): Promise<boolean> {
  const result = await postActivityHistoryMethod('Delete', {
    ResourceType: resource.resourceType,
    ResourceId: resource.resourceId,
  })

  return result === true || result === 1
}
