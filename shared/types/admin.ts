// Response shapes of the API's `/admin/users` and `/admin/roles`.
export type UserStatus = 'active' | 'suspended' | 'banned' | 'deleted' | 'pending_verification'

export interface AdminUser {
	id: string
	email: string
	role: string
	status: UserStatus
	plan: string | null
	staff_roles: string[]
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
	api_keys: unknown[]
}

export interface StaffRole {
	code: string
	name: string
	description: string | null
	permissions: string[]
}

export interface Page<T> {
	data: T[]
	meta: { total: number, skip: number, limit: number }
}
