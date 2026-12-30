<script setup lang="ts">
import type { StaffRole } from '#shared/types/admin'

// Creates a role with its permissions or, given one, changes its name and
// description. `names` are the ones shown for the other roles.
const props = defineProps<{ role?: StaffRole, names: string[] }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ saved: [] }>()

const api = useApi()
const { restore } = useAuth()
const toast = useToast()
const { t } = useI18n()
const saving = ref(false)
// Message key: the text follows the language.
const errorKey = ref('')
const form = reactive({ name: '', description: '', permissions: [] as string[] })

watch(open, () => {
	Object.assign(form, { name: props.role?.name ?? '', description: props.role?.description ?? '', permissions: [] })
	errorKey.value = ''
})

const PROBLEMS: Record<string, string> = {
	'conflict': 'roleForm.taken',
	'invalid-name': 'roleForm.nameRequired',
	'forbidden': 'roleForm.forbidden',
}

function validate(): string {
	if (!form.name.trim()) {
		return 'roleForm.nameRequired'
	}
	if (isNameTaken(form.name, props.names)) {
		return 'roleForm.taken'
	}
	return props.role || form.permissions.length ? '' : 'roles.selectOne'
}

async function submit() {
	errorKey.value = validate()
	if (errorKey.value) {
		return
	}
	saving.value = true
	const texts = { name: form.name.trim(), description: form.description.trim() }
	try {
		if (props.role) {
			await api(`/api/admin/roles/${props.role.code}`, { method: 'PUT', body: texts })
			toast.add({ title: t('roleForm.saved'), color: 'success' })
			open.value = false
			emit('saved')
			// It may be one of the caller's own: refresh its name in the menu.
			await restore().catch(() => {})
		}
		else {
			const { data } = await api<{ data: StaffRole }>('/api/admin/roles', { method: 'POST', body: { ...texts, permissions: form.permissions } })
			toast.add({ title: t('roleForm.created'), color: 'success' })
			open.value = false
			// The role's page reuses the list already loaded.
			await refreshNuxtData('roles')
			await navigateTo(`/roles/${data.code}`)
		}
	}
	catch (error) {
		errorKey.value = PROBLEMS[apiProblemCode(error) ?? ''] ?? 'common.saveFailed'
	}
	finally {
		saving.value = false
	}
}
</script>

<template>
	<UModal
		v-model:open="open"
		:title="$t(role ? 'roleForm.editTitle' : 'roleForm.createTitle')"
		:description="$t(role ? 'roleForm.editIntro' : 'roleForm.createIntro')"
		:dismissible="!saving"
		:close="!saving"
		:ui="{ content: role ? undefined : 'max-w-3xl' }"
	>
		<template #body>
			<form id="role-form" class="space-y-5" @submit.prevent="submit">
				<UFormField :label="$t('roleForm.name')" name="name" required>
					<UInput v-model="form.name" :maxlength="MAX_ROLE_NAME" required autofocus icon="i-lucide-shield" class="w-full" />
				</UFormField>
				<UFormField :label="$t('roles.descriptionColumn')" name="description">
					<UTextarea v-model="form.description" :maxlength="MAX_ROLE_DESCRIPTION" :rows="2" class="w-full" />
				</UFormField>
				<PermissionPicker v-if="!role" v-model="form.permissions" />
			</form>
		</template>
		<template #footer>
			<div class="w-full space-y-3">
				<!-- Next to the button: the form is longer than the screen. -->
				<UAlert v-if="errorKey" color="error" variant="subtle" role="alert" :description="$t(errorKey)" />
				<div class="flex flex-wrap items-center justify-between gap-3">
					<PermissionCount v-if="!role" :selected="form.permissions.length" />
					<div class="ml-auto flex gap-2">
						<UButton color="neutral" variant="ghost" :disabled="saving" @click="open = false">
							{{ $t('common.cancel') }}
						</UButton>
						<UButton type="submit" form="role-form" :loading="saving">
							{{ $t(role ? 'common.save' : 'roles.create') }}
						</UButton>
					</div>
				</div>
			</div>
		</template>
	</UModal>
</template>
