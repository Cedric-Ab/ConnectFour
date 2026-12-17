class StorageHandler {
    async has(key) {
        throw new Error("StorageHandler.has() must be implemented by subclasses")
    }

    async load(key) {
        throw new Error("StorageHandler.load() must be implemented by subclasses")
    }

    async save(key, value) {
        throw new Error("StorageHandler.save() must be implemented by subclasses")
    }
}

class LocalStorageHandler extends StorageHandler {
    _storageMode

    constructor(storageMode = undefined) {
        super();
        this._storageMode = storageMode === undefined ? LocalStorageHandler.getDefaultStorageMode() : storageMode;
    }

    async has(key) {
        if (this._storageMode === null) {
            throw new Error("Storage is unavailable")
        }
        try {
            return this._storageMode.getItem(key) !== null
        } catch {
            throw new Error("Storage is unavailable")
        }
    }

    async load(key) {
        return new Promise((resolve, reject) => {
            if (this._storageMode === null) {
                return reject("Storage is unavailable")
            }
            try {
                const saved = this._storageMode.getItem(key)
                if (saved === null) {
                    reject(`No value found in storage for key: ${key}`)
                } else {
                    resolve(JSON.parse(saved))
                }
            } catch {
                reject("Storage is unavailable")
            }
        })
    }

    async save(key, value) {
        if (this._storageMode === null) {
            console.log(`Storage is unavailable, not able to save ${key}`)
            return Promise.reject("Storage is unavailable")
        }
        return new Promise((resolve) => {
            resolve(this._storageMode.setItem(key, JSON.stringify(value)))
        })
    }

    static getDefaultStorageMode() {
        try {
            return localStorage;
            // return sessionStorage
            // return null
        } catch {
            return null
        }
    }
}

class ServerStorageHandler extends StorageHandler {
    _buildUrl(path) {
        const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;
        if (!apiBaseUrl) throw new Error("Server API URL is not configured");

        const endpoint = new URL(
            `api/${path}`,
            `${apiBaseUrl.replace(/\/+$/, "")}/`
        );
        endpoint.searchParams.set("api-key", "c4game");
        return endpoint.toString();
    }

    async has(key) {
        const healthResponse = await fetch(this._buildUrl("health"), {
            method: "GET",
            headers: {"Content-Type": "application/json"}
        });
        if (healthResponse.status === 404) {
            throw new Error("Server API is unavailable");
        }
        if (!healthResponse.ok) throw new Error(`${healthResponse.status} ${healthResponse.statusText}`);

        return fetch(this._buildUrl(`data/${encodeURIComponent(key)}`), {
            method: "GET",
            headers: {"Content-Type": "application/json"}
        })
            .then(r => {
                if (r.status === 404) {
                    const contentType = (r.headers && r.headers.get("content-type")) || ""
                    if (!contentType.includes("application/json")) {
                        throw new Error("Server API is unavailable")
                    }
                    return false
                }
                if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
                return true
            })
    }

    async load(key) {
        return fetch(this._buildUrl(`data/${encodeURIComponent(key)}`), {
            method: "GET",
            headers: {"Content-Type": "application/json"}
        })
            .then(r => {
                if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
                return r
            })
            .then(r => r.json())
    }

    async save(key, value) {
        return fetch(this._buildUrl(`data/${encodeURIComponent(key)}`), {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(value)
        })
            .then(r => {
                if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
                return r
            })
    }
}

class StorageHandlerWrapper extends StorageHandler {
    constructor(handler, kill = value => value, revive = value => value) {
        super();
        if (handler === null || handler === undefined) {
            throw new Error("StorageHandlerWrapper requires a valid StorageHandler instance")
        }
        this._handler = handler
        this._kill = kill;
        this._revive = revive;
    }

    async load(key) {
        const result = await this._handler.load(key);
        return result === null ? null : this._revive(result);
    }

    async has(key) {
        return this._handler.has(key);
    }

    async save(key, value) {
        const killedValue = this._kill(value);
        return this._handler.save(key, killedValue);
    }
}

export class Persistance {
    constructor(kill = value => value, revive = value => value, storageMode = undefined) {
        this.local = new StorageHandlerWrapper(new LocalStorageHandler(storageMode), kill, revive)
        this.server = new StorageHandlerWrapper(new ServerStorageHandler(), kill, revive)
    }
}
