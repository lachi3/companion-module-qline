const { InstanceBase, Regex, InstanceStatus } = require('@companion-module/base')
const UpgradeScripts = require('./upgrades')
const UpdateActions = require('./actions')
const UpdateFeedbacks = require('./feedbacks')
const UpdateVariableDefinitions = require('./variables')
const api = require('./api')

const POLL_INTERVAL_MS = 5000

class QLineInstance extends InstanceBase {
	constructor(internal) {
		super(internal)
		this.isConnected = false
		this.eventId = null
		this.markers = []
	}

	async init(config, _isFirstInit, _secrets) {
		this.config = config

		this.updateStatus(InstanceStatus.Connecting)

		this.updateActions()
		this.updateFeedbacks()
		this.updateVariableDefinitions()

		this.startPolling()
	}

	async destroy() {
		this.stopPolling()
	}

	async configUpdated(config, _secrets) {
		this.config = config
		this.stopPolling()
		this.startPolling()
	}

	getConfigFields() {
		return [
			{
				type: 'textinput',
				id: 'host',
				label: 'QLine host / IP',
				width: 8,
				default: '127.0.0.1',
				regex: Regex.HOSTNAME,
			},
			{
				type: 'textinput',
				id: 'port',
				label: 'QLine HTTP trigger port',
				width: 4,
				default: '4848',
				regex: Regex.PORT,
			},
		]
	}

	updateActions() {
		UpdateActions(this)
	}

	updateFeedbacks() {
		UpdateFeedbacks(this)
	}

	updateVariableDefinitions() {
		UpdateVariableDefinitions(this)
	}

	startPolling() {
		this.pollTimer = setInterval(() => this.poll(), POLL_INTERVAL_MS)
		this.poll()
	}

	stopPolling() {
		if (this.pollTimer) {
			clearInterval(this.pollTimer)
			this.pollTimer = undefined
		}
	}

	async poll() {
		try {
			const health = await api.getHealth(this)
			this.isConnected = true
			this.eventId = health.eventId ?? null

			let eventName = ''
			let fileCount = 0
			let markers = []
			if (this.eventId) {
				try {
					const event = await api.getEvent(this)
					eventName = event?.name ?? ''
					fileCount = event?.files?.length ?? 0
					markers = await api.getMarkers(this)
				} catch {
					// event may have closed between calls; ignore and keep eventId only
				}
			}
			this.markers = markers

			this.setVariableValues({
				connected: 1,
				event_id: this.eventId ?? '',
				event_name: eventName,
				file_count: fileCount,
			})
		} catch {
			this.isConnected = false
			this.eventId = null
			this.markers = []
			this.setVariableValues({
				connected: 0,
				event_id: '',
				event_name: '',
				file_count: 0,
			})
		}
		this.checkFeedbacks('connected', 'event_open', 'marker_exists', 'marker_color')
	}
}

// companion-module-base v2 dropped runEntrypoint() in favour of a plain
// default export (module.exports here, since this file stays CommonJS);
// upgradeScripts is attached as a named property for the host to pick up.
module.exports = QLineInstance
module.exports.upgradeScripts = UpgradeScripts
