import React from "react";

const STORAGE_MODE = localStorage
// const STORAGE_MODE = sessionStorage
// const STORAGE_MODE = null

function getFromStorage(key, fallback) {
    if (STORAGE_MODE === null) {
        console.log(`Storage is unavailable, using fallback value for ${key}`)
        return fallback
    }
    try {
        const saved = STORAGE_MODE.getItem(key)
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

function saveToStorage(key, value) {
    if (STORAGE_MODE === null) {
        console.log(`Storage is unavailable, not saving ${key}`)
        return
    }
    try {
        STORAGE_MODE.setItem(key, JSON.stringify(value))
    } catch {
        // Storage may be unavailable or full.
        console.log(`Failed to save ${key} to storage`)
    }
}

export function useLocalStorageState(key, initialValue, kill = value => value, revive = value => value) {
    const [value, setValue] = React.useState(
        () => revive(getFromStorage(key, kill(initialValue)))
    )
    React.useEffect(() => saveToStorage(key, kill(value)), [key, value, kill])
    return [value, setValue]
}
