export default defineAppConfig({
	ui: {
		colors: {
			primary: 'teal',
			neutral: 'slate',
		},
		checkbox: {
			slots: {
				// Extends the 16px box to a 28px touch target without changing its look.
				// The theme clips the box, so the fill takes over its rounded corners.
				base: 'relative overflow-visible after:absolute after:-inset-1.5',
				indicator: 'rounded-[inherit]',
			},
		},
	},
})
