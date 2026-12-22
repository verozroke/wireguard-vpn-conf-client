<template>
  <dashboard-panel>
    <div>
      <page-head
        title="Users"
        text="Admins manage the panel, employees see only their own devices."
      >
        <user-add-button @click="showCreateModal = true" />
      </page-head>
      <UserAddModal
        v-model="showCreateModal"
        @add="createUser"
      />
      <UserEditModal
        v-model="showEditModal"
        :user="currentEditUser"
        @edit="editUser"
      />
      <UserChangePasswordModal
        v-model="showChangePasswordModal"
        :user="currentChangePasswordUser"
        @change-password="changePassword"
      />
      <n-data-table
        :columns="columns"
        :data="users"
        :pagination="paginationReactive"
        :row-key="rowKey"
        :scroll-x="760"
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
  authService,
  type ChangePasswordBody,
} from '~/core/services/auth.service'
import {
  userService,
  type UserCreateBody,
  type UserEditBody,
} from '~/core/services/user.service'
import { useUserStore } from '~/core/stores/UserStore'
import type { User } from '~/core/types/user'

const showCreateModal = ref(false)
const showEditModal = ref(false)
const showChangePasswordModal = ref(false)
const userStore = useUserStore()
const toast = useMessage()
const dialog = useDialog()
const rowKey = (row: RowData) => row.id

const users = ref<User[]>([])

const currentEditUser = ref<User | null>(null)
const currentChangePasswordUser = ref<User | null>(null)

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
  confirmDeleteUser: (row: User) => void
  editModalHandler: (row: User) => void
  changePasswordModalHandler: (row: User) => void
}

const loginFilterOptions = computed(() =>
  toFilterOptions(users.value.map((user) => user.login))
)

const roleFilterOptions = [
  {
    label: 'Admin',
    value: 'Admin',
  },
  {
    label: 'Employee',
    value: 'Employee',
  },
]

function createColumns({
  confirmDeleteUser,
  editModalHandler,
  changePasswordModalHandler,
}: DataTableColumnMethods): DataTableColumns<User> {
  return [
    {
      title: 'Login',
      key: 'login',
      sorter: (row1, row2) => row1.login.localeCompare(row2.login),
      defaultFilterOptionValues: [],
      filterOptions: loginFilterOptions.value,
      filter(value, row) {
        return !!~row.login.indexOf(String(value))
      },
    },
    {
      title: 'Email',
      key: 'email',
    },
    {
      title: 'Role',
      key: 'role',
      sorter: (row1, row2) => row1.role.localeCompare(row2.role),
      filterOptions: roleFilterOptions,
      filter(value, row) {
        return !!~row.role.indexOf(String(value))
      },
      render(row) {
        if (row.role == 'Admin') {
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
              default: () => row.role,
            }
          )
        }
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
            default: () => row.role,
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
              onClick: () => confirmDeleteUser(row),
            },
            { default: () => 'Delete' }
          ),
          h(
            NButton,
            {
              tertiary: true,
              size: 'small',
              color: '#18a058',
              onClick: () => changePasswordModalHandler(row),
            },
            { default: () => 'Password' }
          ),
        ])
      },
    },
  ]
}

const columns = computed(() => createColumns({
  confirmDeleteUser,
  editModalHandler,
  changePasswordModalHandler,
}))

function changePasswordModalHandler(user: User) {
  currentChangePasswordUser.value = user
  showChangePasswordModal.value = true
}

async function changePassword(
  user: User & { oldPassword: string; newPassword: string }
) {
  try {
    const body: ChangePasswordBody = {
      userId: user.id,
      newPassword: user.newPassword,
      oldPassword: user.oldPassword,
    }
    await authService.changePassword(body)
    toast.success('Password changed successfully.')
    showChangePasswordModal.value = false
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not change the password.')
  }
}

function confirmDeleteUser(user: User) {
  dialog.warning({
    title: `Delete ${user.login}?`,
    positiveText: 'Delete',
    negativeText: 'Cancel',
    onPositiveClick: () => deleteUser(user),
  })
}

async function deleteUser(user: User) {
  try {
    const message = await userService.delete(user.id)
    toast.success(message)
    users.value = users.value.filter((item) => item.id !== user.id)
  } catch (error) {
    if (
      apiDetail(error) ==
      'Error deleting user: Foreign key constraint failed on the field: `Client_userId_fkey (index)`'
    ) {
      toast.error(
        'This user still has clients. Delete them first.'
      )
      return
    }
    toast.error(apiDetail(error) ?? 'Could not delete the user.')
  }
}

async function editUser(user: User) {
  try {
    const body: UserEditBody = { login: user.login }
    const data = await userService.edit(user.id, body)
    const userIdx = users.value.findIndex((user) => user.id === data.id)
    if (userIdx === -1) return
    users.value[userIdx] = data
    toast.success('User edited successfully.')
    showEditModal.value = false
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not edit the user.')
  }
}

function editModalHandler(user: User) {
  currentEditUser.value = user
  showEditModal.value = true
}

const createUser = async (user: Omit<User, 'id'> & { password: string }) => {
  try {
    if (!userStore.user) {
      return
    }

    const body: UserCreateBody = {
      login: user.login,
      password: user.password,
      email: user.email,
      is_admin: user.role === 'Admin',
    }

    const data = await userService.create(body)
    users.value.push(data)
    showCreateModal.value = false
    toast.success('User was created successfully.')
  } catch (error) {
    toast.error(apiDetail(error) ?? 'Could not create the user.')
  }
}

const getUsers = async () => {
  try {
    const data = await userService.users()
    users.value = data
  } catch {
    toast.error('Could not fetch users')
  }
}

onMounted(async () => {
  await userStore.getUser()
  await getUsers()
})
</script>

