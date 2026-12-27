export default defineAppConfig({
	ui: {
		colors: {
			primary: 'teal',
			neutral: 'slate',
		},
		switch: {
			slots: {
				// Extends the 20px track to a 28px touch target without changing its look.
				base: 'relative after:absolute after:-inset-1.5',
			},
		},
	},
})
