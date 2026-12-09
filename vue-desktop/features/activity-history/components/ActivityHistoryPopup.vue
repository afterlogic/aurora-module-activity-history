<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import { useModalInstance } from '@/commons/composables/useModalInstance'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'
import { formatFileDate } from '@/features/files/utils/formatFileDate'

import {
  deleteActivityHistory,
  getActivityHistoryList,
  type ActivityHistoryItem,
} from '../utils/activityHistoryApi'

const props = defineProps<{
  headingKey: string
  resourceType: string
  resourceId: string
}>()

const { reject } = useModalInstance()
const modal = useModal()
const { showReport } = useReportPanel()

const eventsPerPage = 10
const currentPage = ref(1)
const totalCount = ref(0)
const historyItems = ref<ActivityHistoryItem[]>([])
const isLoading = ref(true)

const isEmptyHistory = computed(
  () => !isLoading.value && historyItems.value.length === 0,
)

const totalPages = computed(() =>
  totalCount.value > 0 ? Math.ceil(totalCount.value / eventsPerPage) : 0,
)

function formatEventTime(timestamp: number): string {
  return formatFileDate(timestamp)
}

async function requestEvents(): Promise<void> {
  isLoading.value = true

  try {
    const result = await getActivityHistoryList(
      {
        resourceType: props.resourceType,
        resourceId: props.resourceId,
      },
      (currentPage.value - 1) * eventsPerPage,
      eventsPerPage,
    )

    historyItems.value = result.Items
    totalCount.value = result.Count
  } catch {
    historyItems.value = []
    totalCount.value = 0
  } finally {
    isLoading.value = false
  }
}

function goToPage(page: number): void {
  if (page < 1 || (totalPages.value > 0 && page > totalPages.value)) {
    return
  }

  currentPage.value = page
  void requestEvents()
}

async function confirmClearHistory(): Promise<void> {
  try {
    await modal.confirm({
      message: t('ACTIVITYHISTORY/CONFIRM_CLEAR_HISTORY'),
      okText: t('ACTIVITYHISTORY/ACTION_CLEAR_HISTORY'),
    })
  } catch {
    return
  }

  try {
    const success = await deleteActivityHistory({
      resourceType: props.resourceType,
      resourceId: props.resourceId,
    })

    if (success) {
      historyItems.value = []
      totalCount.value = 0
      showReport(t('ACTIVITYHISTORY/REPORT_CLEAR_HISTORY'))
    }
  } catch {
    // handled by API wrapper
  }
}

function close(): void {
  reject()
}

onMounted(() => {
  void requestEvents()
})
</script>

<template>
  <div class="fields">
    <div class="popup_heading">{{ t(props.headingKey) }}</div>

    <div class="items_list simple_list simple_list_history_activity">
      <div class="item heading">
        <span class="event_date">{{ t('ACTIVITYHISTORY/LABEL_DATE') }}</span>
        <span class="event_action">{{ t('ACTIVITYHISTORY/LABEL_ACTION') }}</span>
        <span class="event_ip">{{ t('ACTIVITYHISTORY/LABEL_IP') }}</span>
        <span class="event_user">{{ t('ACTIVITYHISTORY/LABEL_USER') }}</span>
      </div>

      <div v-if="isEmptyHistory || isLoading" class="item item_info">
        <span v-if="isEmptyHistory">{{ t('ACTIVITYHISTORY/LABEL_NO_HISTORY') }}</span>
        <span v-if="isLoading">{{ t('COREWEBCLIENT/INFO_LOADING') }}</span>
      </div>

      <div v-for="(item, index) in historyItems" :key="`${item.Timestamp}-${index}`" class="item">
        <span class="event_date">{{ formatEventTime(item.Timestamp) }}</span>
        <span class="event_action">{{ item.Action }}</span>
        <span class="event_ip">{{ item.IpAddress }}</span>
        <span class="event_user">{{ item.GuestPublicId }}</span>
      </div>
    </div>

    <div v-if="totalPages > 1" class="pageswitcher">
      <span
        class="item prev"
        :class="{ disabled: currentPage <= 1 }"
        @click="goToPage(currentPage - 1)"
      ></span>
      <span class="pages">
        <span
          v-for="page in totalPages"
          :key="page"
          class="item"
          :class="{ selected: page === currentPage }"
          @click="goToPage(page)"
        >
          {{ page }}
        </span>
      </span>
      <span
        class="item next"
        :class="{ disabled: currentPage >= totalPages }"
        @click="goToPage(currentPage + 1)"
      ></span>
    </div>

    <div class="buttons">
      <span class="button contour_button" @click="confirmClearHistory">
        {{ t('ACTIVITYHISTORY/ACTION_CLEAR_HISTORY') }}
      </span>
      <span class="button secondary_button" @click="close">
        {{ t('COREWEBCLIENT/ACTION_CLOSE') }}
      </span>
    </div>
  </div>
</template>
