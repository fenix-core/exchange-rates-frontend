// Response shapes of the API's `/admin/users`, `/admin/roles` and `/admin/plans`.
export type UserStatus = 'active' | 'suspended' | 'banned' | 'deleted' | 'pending_verification'

export interface AdminUser {
	id: string
	email: string
	role: string
	status: UserStatus
	plan: string | null
	staff_roles: string[]
	default_role: string | null
	last_login_at: string | null
	created_at: string
}

export interface AdminUserDetail {
	id: string
	email: string
	role: string
	status: UserStatus
	locale: string
	email_verified_at: string | null
	last_login_at: string | null
	created_at: string
	staff_roles: string[]
	// Role the account starts with after signing in.
	default_role: string | null
	limits: UserLimits | null
	api_keys: ApiKey[]
}

export type ApiKeyStatus = 'active' | 'revoked' | 'expired' | 'suspended'

export interface ApiKey {
	id: string
	prefix: string
	name: string
	status: ApiKeyStatus
	expires_at: string | null
	last_used_at: string | null
	created_at: string
	// The key's own caps; `null` leaves only the account's limits. APIs that do
	// not send them cannot have them edited here: saving replaces both.
	daily_quota?: number | null
	monthly_quota?: number | null
}

// Quotas are requests per period; `null` means unlimited.
export interface Plan {
	code: string
	name: string
	daily_quota: number | null
	monthly_quota: number | null
	trial_days: number
	is_default: boolean
	price_usd: string | null
}

// Effective limits: the user's own value or, without one, the plan's.
export interface UserLimits {
	plan_code: string | null
	plan_name: string | null
	daily_quota: number | null
	monthly_quota: number | null
	trial_ends_at: string | null
}

export interface StaffRole {
	code: string
	name: string
	description: string | null
	// Built in: it cannot be renamed nor deleted.
	is_system: boolean
	permissions: string[]
}

export interface Permission {
	code: string
	description: string
}

export interface Page<T> {
	data: T[]
	meta: { total: number, skip: number, limit: number }
}

// Empty filters mean "everything".
export interface Webhook {
	id: number
	name: string
	url: string
	events: string[]
	providers: string[]
	currencies: string[]
	is_active: boolean
	created_at: string
}

export type DeliveryResult = 'pending' | 'retrying' | 'success' | 'dead_letter'

export interface WebhookDelivery {
	id: number
	event_type: string
	result: DeliveryResult
	attempts: number
	next_attempt_at: string
	last_response_code: number | null
	last_response_body: string | null
	last_error: string | null
	delivered_at: string | null
	created_at: string
}

export interface WebhookTestResult {
	success: boolean
	response_code: number | null
	response_body: string | null
	error: string | null
}

export interface NotificationPolicy {
	global: { channels?: string[], events?: string[] }
	available_channels: string[]
	known_channels: string[]
	known_events: string[]
}
