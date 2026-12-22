<template>
  <dashboard-panel>
    <div>
      <page-head
        title="Clients"
        text="Devices that can connect to your network."
      >
        <client-add-button @click="showCreateModal = true" />
      </page-head>
      <QRCodeModal
        v-model="qrCodeModal"
        :qrcode="qrCodeImage"
      />
      <ClientAddModal
        v-model="showCreateModal"
        @add="createClient"
      />

      <ClientEditModal
        v-model="showEditModal"
        :client="currentEditClient"
        @edit="editClient"
      />
      <p v-if="subnetName" class="mb-4 text-slate-600">
        Only {{ subnetName }}.
        <NuxtLink to="/clients" class="font-medium text-greeny"
          >Show all clients</NuxtLink
        >
      </p>
      <n-data-table
        :columns="columns"
        :data="visibleClients"
        :pagination="paginationReactive"
        :row-key="rowKey"
        :scroll-x="1100"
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
  NTag,
} from 'naive-ui'
import type { RowData } from 'naive-ui/es/data-table/src/interface'
import { apiDetail } from '~/core/token'
import {
  clientService,
  type ClientCreateBody,
  type ClientEditBody,
} from '~/core/services/client.service'
import { useUserStore } from '~/core/stores/UserStore'
import type { Client } from '~/core/types/client'
import IsEnabledToggler from '~/components/IsEnabledToggler.vue'

const showCreateModal = ref(false)
const showEditModal = ref(false)
const userStore = useUserStore()
const toast = useMessage()
const dialog = useDialog()
const rowKey = (row: RowData) => row.id

const clients = ref<Client[]>([])

// /clients?subnet=... comes from the list of subnets
const route = useRoute()
const visibleClients = computed(() =>
  route.query.subnet
    ? clients.value.filter((client) => client.subnetId === route.query.subnet)
    : clients.value
)
const subnetName = computed(() =>
  route.query.subnet ? (visibleClients.value[0]?.subnet?.name ?? 'subnet') : ''
)

const currentEditClient = ref<Client | null>(null)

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
  confirmDeleteClient: (row: Client) => void
  editModalHandler: (row: Client) => void
  getQRCode: (row: Client) => Promise<void>
  downloadConfig: (row: Client) => Promise<void>
}

const clientNameFilterOptions = computed(() =>
  toFilterOptions(clients.value.map((client) => client.name))
)

const clientIpFilterOptions = computed(() =>
  toFilterOptions(clients.value.map((client) => client.clientIp))
)

const userLoginFilterOptions = computed(() =>
  toFilterOptions(clients.value.map((client) => client.user!.login))
)

const subnetNameFilterOptions = computed(() =>
  toFilterOptions(clients.value.map((client) => client.subnet!.name))
)

function createColumns({
  confirmDeleteClient,
  editModalHandler,
  getQRCode,
  downloadConfig,
}: DataTableColumnMethods): DataTableColumns<Client> {
  return [
    {
      title: 'Name',
      key: 'name',
      sorter: (row1, row2) => row1.name.localeCompare(row2.name),
      defaultFilterOptionValues: [],
      filterOptions: clientNameFilterOptions.value,
      filter(value, row) {
        return !!~row.name.indexOf(String(value))
      },
    },
    {
      title: 'IP address',
      key: 'clientIp',
      sorter: (row1, row2) => row1.clientIp.localeCompare(row2.clientIp),
      filterOptions: clientIpFilterOptions.value,
      filter(value, row) {
        return !!~row.clientIp.indexOf(String(value))
      },
    },
    {
      title: 'Public key',
      key: 'publicKey',
      width: 200,
      ellipsis: { tooltip: true },
    },
    {
      title: 'Status',
      key: 'isEnabled',
      render(row) {
        return h(IsEnabledToggler, {
          modelValue: row.isEnabled,
          clientId: row.id,
          'onUpdate:modelValue': (value: boolean | undefined) => {
            row.isEnabled = !!value
          },
        })
      },
    },
    {
      title: 'Subnet',
      key: 'subnet.name',
      filterOptions: subnetNameFilterOptions.value,
      filter(value, row) {
        return !!~row.subnet!.name.indexOf(String(value))
      },
      render(row) {
        return h(
          NTag,
          {
            style: {
              marginRight: '6px',
            },
            type: 'info',
            bordered: false,
          },
          {
            default: () => row.subnet?.name,
          }
        )
      },
    },
    {
      title: 'User',
      key: 'user.login',
      filterOptions: userLoginFilterOptions.value,
      filter(value, row) {
        return !!~row.user!.login.indexOf(String(value))
      },
      render(row) {
        return h(
          NTag,
          {
            style: {
              marginRight: '6px',
            },
            type: 'success',
            bordered: false,
          },
          {
            default: () => row.user?.login,
          }
        )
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
              onClick: () => confirmDeleteClient(row),
            },
            { default: () => 'Delete' }
          ),
          h(
            NButton,
            {
              tertiary: true,
              size: 'small',
              color: '#18a058',
              onClick: () => downloadConfig(row),
            },
            { default: () => 'Download' }
          ),
          h(
            NButton,
            {
              tertiary: true,
              size: 'small',
              color: '#18a058',
              onClick: () => getQRCode(row),
            },
            { default: () => 'QR code' }
          ),
        ])
      },
    },
  ]
}

const columns = computed(() => createColumns({
  confirmDeleteClient,
  editModalHandler,
  getQRCode,
  downloadConfig,
}))

function confirmDeleteClient(client: Client) {
  dialog.warning({
    title: `Delete ${client.name}?`,
    positiveText: 'Delete',
    negativeText: 'Cancel',
    onPositiveClick: () => deleteClient(client),
  })
}

async function deleteClient(client: Client) {
  try {
    const message = await clientService.delete(client.id)
    toast.success(message)
    clients.value = clients.value.filter((item) => item.id !== client.id)
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not delete the client.')
  }
}

async function editClient(client: Client) {
  try {
    const body: ClientEditBody = { ...client }
    const data = await clientService.edit(client.id, body)

    const clientIdx = clients.value.findIndex((client) => client.id === data.id)
    if (clientIdx === -1) return
    clients.value[clientIdx] = data
    toast.success('Client edited successfully.')
    showEditModal.value = false
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not edit the client.')
  }
}

function editModalHandler(client: Client) {
  currentEditClient.value = client
  showEditModal.value = true
}

const createClient = async (client: Omit<Client, 'id'>) => {
  try {
    const body: ClientCreateBody = {
      name: client.name,
      clientIp: client.clientIp,
      userId: client.userId,
      subnetId: client.subnetId,
    }

    const data = await clientService.create(body)
    clients.value.push(data)
    showCreateModal.value = false
    toast.success('Client was created successfully.')
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not create the client.')
  }
}

const getClients = async () => {
  try {
    const data = await clientService.clients()
    clients.value = data
  } catch {
    toast.error('Could not fetch clients')
  }
}

const qrCodeImage = ref<string>('')
const qrCodeModal = ref(false)

async function downloadConfig(client: Client) {
  try {
    const clientId = client.id
    const message = await clientService.configuration(clientId)
    toast.success(message)
  } catch {
    toast.error('Could not download configuration.')
  }
}

async function getQRCode(client: Client) {
  try {
    const clientId = client.id
    const qrcode = await clientService.qrcode(clientId)
    qrCodeImage.value = qrcode
    qrCodeModal.value = true
  } catch {
    toast.error('Could not download configuration QR Code.')
  }
}

onMounted(async () => {
  await userStore.getUser()
  await getClients()
})
</script>

