<script setup lang="ts">
// Password field with a button to show what is typed.
defineProps<{ autocomplete: 'current-password' | 'new-password' }>()
const password = defineModel<string>({ required: true })
const visible = ref(false)
</script>

<template>
	<UInput v-model="password" :type="visible ? 'text' : 'password'" :autocomplete="autocomplete" required icon="i-lucide-lock" class="w-full">
		<template #trailing>
			<UButton
				color="neutral"
				variant="link"
				size="sm"
				:icon="visible ? 'i-lucide-eye-off' : 'i-lucide-eye'"
				:aria-label="$t(visible ? 'login.hidePassword' : 'login.showPassword')"
				:title="$t(visible ? 'login.hidePassword' : 'login.showPassword')"
				@click="visible = !visible"
			/>
		</template>
	</UInput>
</template>
