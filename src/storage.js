import React from "react";

function getStorageMode() {
    try {
        return localStorage;
        // return sessionStorage
        // return null
    } catch {
        return null
    }
}


function getFromStorage(key, fallback, storageMode = null) {
    if (storageMode === null) {
        console.log(`Storage is unavailable, using fallback value for ${key}`)
        return fallback
    }
    try {
        const saved = storageMode.getItem(key)
        if (saved === null) {
            console.log(`No saved value for ${key}, using fallback value`)
            return fallback
        } else {
            return JSON.parse(saved)
        }
    } catch {
        console.log(`Failed to load ${key} from storage, using fallback value`)
        return fallback
    }
}

function saveToStorage(key, value, storageMode = null) {
    if (storageMode === null) {
        console.log(`Storage is unavailable, not saving ${key}`)
        return
    }
    try {
        storageMode.setItem(key, JSON.stringify(value))
    } catch {
        // Storage may be unavailable or full.
        console.log(`Failed to save ${key} to storage`)
    }
}

export function useLocalStorageState(key, initialValue, kill = value => value, revive = value => value) {
    const storageMode = getStorageMode();

    const [value, setValue] = React.useState(
        () => revive(getFromStorage(key, kill(initialValue), storageMode))
    )
    React.useEffect(() => saveToStorage(key, kill(value), storageMode), [key, value])
    return [value, setValue]
}
