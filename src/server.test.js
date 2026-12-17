/** @jest-environment node */
const http = require("http")
const app = require("../server")

let server
let baseUrl

beforeAll(async () => {
    server = await new Promise(resolve => {
        const instance = app.listen(0, () => resolve(instance))
    })
    baseUrl = `http://127.0.0.1:${server.address().port}`
})

afterAll(() => new Promise(resolve => server.close(resolve)))

const request = (method, id, value) => new Promise((resolve, reject) => {
    const req = http.request(`${baseUrl}/api/data/${id}?api-key=c4game`, {
        method,
        headers: {"Content-Type": "application/json"}
    }, response => {
        let body = ""
        response.setEncoding("utf8")
        response.on("data", chunk => body += chunk)
        response.on("end", () => resolve({
            status: response.statusCode,
            body: body ? JSON.parse(body) : undefined
        }))
    })
    req.on("error", reject)
    if (value !== undefined) req.write(JSON.stringify(value))
    req.end()
})

const healthRequest = apiKey => new Promise((resolve, reject) => {
    const req = http.get(`${baseUrl}/api/health?api-key=${apiKey}`, response => {
        let body = ""
        response.setEncoding("utf8")
        response.on("data", chunk => body += chunk)
        response.on("end", () => resolve({
            status: response.statusCode,
            body: body ? JSON.parse(body) : undefined
        }))
    })
    req.on("error", reject)
})

test("health endpoint confirms that the API is available", async () => {
    const response = await healthRequest("c4game")

    expect(response.status).toBe(200)
    expect(response.body).toEqual({status: "ok"})
})

test("PUT creates and replaces data that can be read back", async () => {
    const id = `put-test-${Date.now()}`
    const initialValue = {turn: 1}
    const updatedValue = {turn: 2}

    const created = await request("PUT", id, initialValue)
    expect(created.status).toBe(200)
    expect(created.body).toEqual(initialValue)

    const updated = await request("PUT", id, updatedValue)
    expect(updated.status).toBe(200)
    expect(updated.body).toEqual(updatedValue)

    const loaded = await request("GET", id)
    expect(loaded.status).toBe(200)
    expect(loaded.body).toEqual(updatedValue)
})

test("GET returns 404 when the requested data does not exist", async () => {
    const missing = await request("GET", `missing-test-${Date.now()}`)

    expect(missing.status).toBe(404)
})