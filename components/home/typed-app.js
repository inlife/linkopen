import { useSyncExternalStore } from 'react'

// The app link typed in the converter, for the display on the apps board further down the
// page: { scheme, label } while there is an app link to copy, null otherwise.

let typed = null
const listeners = new Set()

export function setTypedApp(app) {
    if (app?.scheme === typed?.scheme && app?.label === typed?.label) return
    typed = app
    listeners.forEach(listener => listener())
}

function subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export const useTypedApp = () => useSyncExternalStore(subscribe, () => typed, () => null)
