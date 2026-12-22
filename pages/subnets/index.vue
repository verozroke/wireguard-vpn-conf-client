<template>
  <dashboard-panel>
    <div>
      <page-head
        title="Subnets"
        text="Address ranges for offices, teams and equipment."
      >
        <subnet-add-button @click="showCreateModal = true" />
      </page-head>
      <SubnetAddModal
        v-model="showCreateModal"
        @add="createSubnet"
      />
      <SubnetEditModal
        v-model="showEditModal"
        :subnet="currentEditSubnet"
        @edit="editSubnet"
      />
      <n-data-table
        :columns="columns"
        :data="subnets"
        :pagination="paginationReactive"
        :row-key="rowKey"
        :scroll-x="720"
        :bordered="false"
      />
    </div>
  </dashboard-panel>
</template>

<script setup lang="ts">
import {
  NButton,
  type DataTableColumns,
  NDataTable,
  useDialog,
  useMessage,
} from 'naive-ui'
import type { RowData } from 'naive-ui/es/data-table/src/interface'
import { apiDetail } from '~/core/token'
import {
  subnetService,
  type SubnetCreateBody,
  type SubnetEditBody,
} from '~/core/services/subnet.service'
import { useUserStore } from '~/core/stores/UserStore'
import type { Subnet } from '~/core/types/subnet'

const showCreateModal = ref(false)
const showEditModal = ref(false)
const userStore = useUserStore()
const router = useRouter()
const toast = useMessage()
const dialog = useDialog()
const rowKey = (row: RowData) => row.id

const subnets = ref<Subnet[]>([])

const currentEditSubnet = ref<Subnet | null>(null)

const paginationReactive = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 30],
  onChange: (page: number) => {
    paginationReactive.page = page
  },
  onUpdatePageSize: (pageSize: number) => {
    paginationReactive.pageSize = pageSize
    paginationReactive.page = 1
  },
})

type DataTableColumnMethods = {
  goTo: (row: Subnet) => void
  confirmDeleteSubnet: (row: Subnet) => void
  editModalHandler: (row: Subnet) => void
}

const subnetNameFilterOptions = computed(() =>
  toFilterOptions(subnets.value.map((subnet) => subnet.name))
)

const subnetIpFilterOptions = computed(() =>
  toFilterOptions(subnets.value.map((subnet) => subnet.subnetIp))
)

const subnetMaskFilterOptions = computed(() =>
  toFilterOptions(subnets.value.map((subnet) => subnet.subnetMask.toString()))
)

function createColumns({
  confirmDeleteSubnet,
  goTo,
  editModalHandler,
}: DataTableColumnMethods): DataTableColumns<Subnet> {
  return [
    {
      title: 'Name',
      key: 'name',
      sorter: (row1, row2) => row1.name.localeCompare(row2.name),
      defaultFilterOptionValues: [],
      filterOptions: subnetNameFilterOptions.value,
      filter(value, row) {
        return !!~row.name.indexOf(String(value))
      },
    },
    {
      title: 'Address',
      key: 'subnetIp',
      sorter: (row1, row2) => row1.subnetIp.localeCompare(row2.subnetIp),
      filterOptions: subnetIpFilterOptions.value,
      filter(value, row) {
        return !!~row.subnetIp.indexOf(String(value))
      },
    },
    {
      title: 'Mask',
      key: 'subnetMask',
      sorter: (row1, row2) => row1.subnetMask - row2.subnetMask,
      filterOptions: subnetMaskFilterOptions.value,
      filter(value, row) {
        return !!~row.subnetMask.toString().indexOf(String(value))
      },
    },
    {
      title: 'Action',
      key: 'actions',
      render(row) {
        return h('div', { class: 'flex gap-2' }, [
          h(
            NButton,
            {
              tertiary: true,
              size: 'small',
              color: '#18a058',
              onClick: () => goTo(row),
            },
            { default: () => 'Clients' }
          ),
          h(
            NButton,
            {
              tertiary: true,
              size: 'small',
              color: '#f0a020',
              onClick: () => editModalHandler(row),
            },
            { default: () => 'Edit' }
          ),
          h(
            NButton,
            {
              tertiary: true,
              size: 'small',
              color: '#d03050',
              onClick: () => confirmDeleteSubnet(row),
            },
            { default: () => 'Delete' }
          ),
        ])
      },
    },
  ]
}

const columns = computed(() => createColumns({
  goTo(row: Subnet) {
    router.push({ path: '/clients', query: { subnet: row.id } })
  },
  confirmDeleteSubnet,
  editModalHandler,
}))

function confirmDeleteSubnet(subnet: Subnet) {
  dialog.warning({
    title: `Delete ${subnet.name}?`,
    positiveText: 'Delete',
    negativeText: 'Cancel',
    onPositiveClick: () => deleteSubnet(subnet),
  })
}

async function deleteSubnet(subnet: Subnet) {
  try {
    const message = await subnetService.delete(subnet.id)
    toast.success(message)
    subnets.value = subnets.value.filter((item) => item.id !== subnet.id)
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not delete the subnet.')
  }
}

async function editSubnet(subnet: Subnet) {
  try {
    const body: SubnetEditBody = { ...subnet }
    const data = await subnetService.edit(subnet.id, body)
    const subnetIdx = subnets.value.findIndex((subnet) => subnet.id === data.id)
    if (subnetIdx === -1) return
    subnets.value[subnetIdx] = data
    toast.success('Subnet edited successfully.')
    showEditModal.value = false
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not edit the subnet.')
  }
}

function editModalHandler(subnet: Subnet) {
  currentEditSubnet.value = subnet
  showEditModal.value = true
}

const createSubnet = async (subnet: Omit<Subnet, 'id'>) => {
  try {
    if (!userStore.user) {
      return
    }
    const body: SubnetCreateBody = {
      name: subnet.name,
      subnetIp: subnet.subnetIp,
      subnetMask: subnet.subnetMask,
      userId: userStore.user.id,
    }

    const data = await subnetService.create(body)
    subnets.value.push(data)
    showCreateModal.value = false
    toast.success('Subnet was created successfully.')
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not create the subnet.')
  }
}

const getSubnets = async () => {
  try {
    const data = await subnetService.subnets()
    subnets.value = data
  } catch {
    // toast.error('Could not fetch subne`ts')
  }
}

onMounted(async () => {
  await userStore.getUser()
  await getSubnets()
})
</script>

