<script setup lang="ts">
// `null` is the option described by `nullLabel`; `undefined`, a missing number.
const model = defineModel<number | null | undefined>({ required: true })
const props = defineProps<{ label: string, nullLabel: string, suggested: number }>()

const usesNull = computed({
	get: () => model.value === null,
	set: (checked) => {
		model.value = checked ? null : props.suggested
	},
})
</script>

<template>
	<fieldset class="space-y-2">
		<legend class="text-sm font-medium text-highlighted">
			{{ label }}
		</legend>
		<UCheckbox v-model="usesNull" :label="nullLabel" />
		<UInputNumber
			v-if="model !== null"
			:model-value="model"
			:min="0"
			:max="MAX_QUOTA"
			:format-options="{ maximumFractionDigits: 0 }"
			:aria-label="label"
			class="w-full"
			@update:model-value="value => model = Number.isFinite(value) ? value : undefined"
		/>
		<p v-if="model === 0" class="text-xs text-warning">
			Con 0 se rechazan todas las peticiones.
		</p>
	</fieldset>
</template>
