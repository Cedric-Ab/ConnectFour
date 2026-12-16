
class StorageHandler {
    async get(key) {
        throw new Error("StorageHandler.get() must be implemented by subclasses")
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

    async get(key) {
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
    constructor() {
        super();
    }

    async get(key) {
        throw new Error("ServerStorageHandler.get() is not implemented yet")
    }

    async save(key, value) {
        throw new Error("ServerStorageHandler.save() is not implemented yet")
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

    async get(key) {
        const result = await this._handler.get(key);
        return result === null ? null : this._revive(result);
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
