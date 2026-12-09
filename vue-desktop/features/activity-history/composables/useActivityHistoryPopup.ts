import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'
import { ModalDismissedError } from '@/commons/store/modal.types'
import { isClientModuleAvailable } from '@/commons/utils/settings'

import ActivityHistoryPopup from '../components/ActivityHistoryPopup.vue'

export function isActivityHistoryAvailable(): boolean {
  return isClientModuleAvailable('ActivityHistory')
}

export function useActivityHistoryPopup() {
  const modal = useModal()

  async function openActivityHistoryPopup(options: {
    headingKey: string
    resourceType: string
    resourceId: string
  }): Promise<void> {
    if (!isActivityHistoryAvailable()) {
      return
    }

    try {
      await modal.openModal<void>(
        ActivityHistoryPopup,
        {
          headingKey: options.headingKey,
          resourceType: options.resourceType,
          resourceId: options.resourceId,
        },
        {
          rootClass: 'popup activity_history_popup',
          closeOnBackdropClick: true,
          closeOnEscape: true,
        },
      ).promise
    } catch (error) {
      if (error instanceof ModalDismissedError) {
        return
      }

      throw error
    }
  }

  return {
    openActivityHistoryPopup,
  }
}
