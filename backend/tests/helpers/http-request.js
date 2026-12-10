import http from 'node:http'

class AppRequest {
    constructor(app, method, path) {
        this.app = app
        this.method = method
        this.path = path
        this.headers = {}
        this.body = undefined
        this.expectedStatus = undefined
    }

    set(name, value) {
        this.headers[name] = value
        return this
    }

    send(body) {
        this.body = body
        return this
    }

    expect(status) {
        this.expectedStatus = status
        return this
    }

    then(resolve, reject) {
        return this.execute().then(resolve, reject)
    }

    catch(reject) {
        return this.execute().catch(reject)
    }

    async execute() {
        const server = this.app.listen(0)
        await new Promise(resolve => server.once('listening', resolve))
        const address = server.address()
        const port = typeof address === 'object' && address ? address.port : address
        const payload = this.body === undefined ? undefined : JSON.stringify(this.body)

        try {
            const response = await new Promise((resolve, reject) => {
                const request = http.request({
                    hostname: '127.0.0.1',
                    port,
                    path: this.path,
                    method: this.method,
                    headers: {
                        ...this.headers,
                        ...(payload === undefined ? {} : {
                            'Content-Type': 'application/json',
                            'Content-Length': Buffer.byteLength(payload)
                        })
                    }
                }, result => {
                    let data = ''
                    result.setEncoding('utf8')
                    result.on('data', chunk => data += chunk)
                    result.on('end', () => {
                        let body = data
                        try { body = data ? JSON.parse(data) : undefined } catch { /* plain text response */ }
                        resolve({ status: result.statusCode, body, headers: result.headers })
                    })
                })
                request.on('error', reject)
                if (payload !== undefined) request.write(payload)
                request.end()
            })

            if (this.expectedStatus !== undefined && response.status !== this.expectedStatus) {
                throw new Error(`Expected HTTP ${this.expectedStatus}, received ${response.status}: ${JSON.stringify(response.body)}`)
            }
            return response
        } finally {
            await new Promise(resolve => server.close(resolve))
        }
    }
}

export const request = app => ({
    get: path => new AppRequest(app, 'GET', path),
    post: path => new AppRequest(app, 'POST', path),
    put: path => new AppRequest(app, 'PUT', path),
    patch: path => new AppRequest(app, 'PATCH', path),
    delete: path => new AppRequest(app, 'DELETE', path)
})
