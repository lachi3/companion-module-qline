const api = require('./api')

const METHOD_CHOICES = [
	{ id: '', label: 'Default' },
	{ id: 'jump', label: 'Jump (instant)' },
	{ id: 'scroll', label: 'Scroll (animated)' },
]

module.exports = function (self) {
	self.setActionDefinitions({
		jump_to_marker: {
			name: 'Jump to marker (by ID)',
			options: [
				{ id: 'markerId', type: 'textinput', label: 'Marker ID', useVariables: true, required: true },
				{ id: 'fileId', type: 'textinput', label: 'File ID (optional)', useVariables: true },
				{ id: 'method', type: 'dropdown', label: 'Navigation method', choices: METHOD_CHOICES, default: '' },
			],
			callback: async (event) => {
				await api.jump(self, { markerId: event.options.markerId, fileId: event.options.fileId, method: event.options.method })
			},
		},
		jump_to_marker_by_name: {
			name: 'Jump to marker (by name)',
			options: [
				{ id: 'markerName', type: 'textinput', label: 'Marker name', useVariables: true, required: true },
				{ id: 'fileId', type: 'textinput', label: 'File ID (optional)', useVariables: true },
				{ id: 'method', type: 'dropdown', label: 'Navigation method', choices: METHOD_CHOICES, default: '' },
			],
			callback: async (event) => {
				await api.jump(self, {
					markerName: event.options.markerName,
					fileId: event.options.fileId,
					method: event.options.method,
				})
			},
		},
		next_marker: {
			name: 'Next marker',
			options: [{ id: 'method', type: 'dropdown', label: 'Navigation method', choices: METHOD_CHOICES, default: '' }],
			callback: async (event) => {
				await api.next(self, event.options.method)
			},
		},
		previous_marker: {
			name: 'Previous marker',
			options: [{ id: 'method', type: 'dropdown', label: 'Navigation method', choices: METHOD_CHOICES, default: '' }],
			callback: async (event) => {
				await api.previous(self, event.options.method)
			},
		},
	})
}
