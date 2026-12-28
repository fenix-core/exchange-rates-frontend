// Texts for the codes the API returns; unknown codes show the API's own text.
export function useApiTexts() {
	const { t } = useI18n()
	const translated = (key: string | undefined) => (key ? t(key) : undefined)

	return {
		eventLabel: (event: string) => translated(EVENT_TEXTS[event]?.label) ?? event,
		eventDescription: (event: string) => translated(EVENT_TEXTS[event]?.description),
		channelLabel: (channel: string) => translated(CHANNEL_TEXTS[channel]) ?? CHANNEL_BRANDS[channel] ?? channel,
		roleName: (code: string, fallback = code) => translated(ROLE_TEXTS[code]?.name) ?? fallback,
		roleDescription: (code: string, fallback: string | null) => translated(ROLE_TEXTS[code]?.description) ?? fallback ?? undefined,
		permissionModule: (module: string) => translated(PERMISSION_MODULES[module]?.label) ?? module,
		permissionAction: (action: string) => translated(PERMISSION_ACTIONS[action]) ?? action,
		permissionDescription: (permission: string, fallback?: string) => translated(PERMISSION_DESCRIPTIONS[permission]) ?? fallback,
	}
}
