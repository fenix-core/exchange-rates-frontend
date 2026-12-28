export default defineAppConfig({
	ui: {
		colors: {
			primary: 'teal',
			neutral: 'slate',
		},
		modal: {
			slots: {
				// A long body must not squash the header, nor its text run under the close button.
				header: 'shrink-0 pe-14',
			},
		},
		switch: {
			slots: {
				// Extends the 20px track to a 28px touch target without changing its look.
				base: 'relative after:absolute after:-inset-1.5',
			},
		},
	},
})
