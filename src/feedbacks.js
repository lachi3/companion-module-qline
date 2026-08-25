function hexToNumber(colour) {
	if (!colour) return undefined
	const value = parseInt(colour.replace('#', ''), 16)
	return Number.isNaN(value) ? undefined : value
}

// The /markers endpoint doesn't return a fileId per marker (see QLine's
// electron/httpServer.ts), so lookups here match by id, or by name across
// the whole event if the name isn't scoped to a single file.
function findMarker(self, options) {
	const markerId = options.markerId
	const markerName = options.markerName
	if (!markerId && !markerName) return undefined
	return self.markers.find((m) => {
		if (markerId) return m.id === markerId
		return m.name?.toLowerCase() === markerName.toLowerCase()
	})
}

const MARKER_LOOKUP_OPTIONS = [
	{ id: 'markerId', type: 'textinput', label: 'Marker ID (leave blank to use name)', useVariables: true },
	{ id: 'markerName', type: 'textinput', label: 'Marker name (leave blank to use ID)', useVariables: true },
]

module.exports = function (self) {
	self.setFeedbackDefinitions({
		connected: {
			type: 'boolean',
			name: 'Connected to QLine',
			description: 'True when the QLine HTTP trigger server is reachable',
			defaultStyle: {
				bgcolor: 0x00c800,
				color: 0x000000,
			},
			options: [],
			callback: () => {
				return self.isConnected === true
			},
		},
		event_open: {
			type: 'boolean',
			name: 'Event open',
			description: 'True when QLine has an event open',
			defaultStyle: {
				bgcolor: 0x00c800,
				color: 0x000000,
			},
			options: [],
			callback: () => {
				return self.isConnected && self.eventId != null
			},
		},
		marker_exists: {
			type: 'boolean',
			name: 'Marker exists',
			description: 'True when the given marker ID or name is present in the currently open event',
			defaultStyle: {
				bgcolor: 0x00c800,
				color: 0x000000,
			},
			options: MARKER_LOOKUP_OPTIONS,
			callback: (feedback) => {
				return findMarker(self, feedback.options) !== undefined
			},
		},
		marker_color: {
			type: 'advanced',
			name: 'Marker colour',
			description: "Sets the button's background colour to match the marker's colour in QLine",
			options: MARKER_LOOKUP_OPTIONS,
			affectedProperties: ['bgcolor'],
			callback: (feedback) => {
				const marker = findMarker(self, feedback.options)
				const bgcolor = marker ? hexToNumber(marker.colour) : undefined
				return bgcolor === undefined ? {} : { bgcolor }
			},
		},
	})
}
