const { InstanceStatus } = require('@companion-module/base')

async function request(self, method, pathname, { query, body } = {}) {
	const base = `http://${self.config.host}:${self.config.port}`
	const url = new URL(pathname, base)
	if (query) {
		for (const [key, value] of Object.entries(query)) {
			if (value !== undefined && value !== '') url.searchParams.set(key, value)
		}
	}

	let res
	try {
		res = await fetch(url, {
			method,
			headers: body ? { 'Content-Type': 'application/json' } : undefined,
			body: body ? JSON.stringify(body) : undefined,
			signal: AbortSignal.timeout(4000),
		})
	} catch (err) {
		self.updateStatus(InstanceStatus.ConnectionFailure, err.message ?? 'request failed')
		throw err
	}

	let data = null
	try {
		data = await res.json()
	} catch {
		// no/invalid JSON body
	}

	// The server is reachable either way (a 404/409 just describes app state,
	// e.g. "no event open" or "not on Run page"), so only network-level
	// failures above should flip the connection status.
	self.updateStatus(InstanceStatus.Ok)

	if (!res.ok) {
		const message = data?.error ?? `HTTP ${res.status}`
		const err = new Error(message)
		err.status = res.status
		throw err
	}

	return data
}

module.exports = {
	getHealth: (self) => request(self, 'GET', '/health'),
	getEvent: (self) => request(self, 'GET', '/event'),
	getMarkers: (self, fileId) => request(self, 'GET', '/markers', { query: { fileId } }),
	jump: (self, { markerId, markerName, fileId, method }) =>
		request(self, 'GET', '/jump', { query: { markerId, markerName, fileId, method } }),
	next: (self, method) => request(self, 'GET', '/next', { query: { method } }),
	previous: (self, method) => request(self, 'GET', '/previous', { query: { method } }),
}
