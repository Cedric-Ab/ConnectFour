import React from "react";
import {sjdon} from "./sjdon";
import {Board} from "./board";
import {BoardDisplay} from "./boardDisplay";
import {StateDisplay} from "./stateDisplay";
import {ControlBar} from "./controlBar";
import {Persistance} from "./storage";
import {Model} from "./model";
import {PLAYERS} from "./player";

const Main = sjdon(function ({model}) {
    return ["main", {className: "gameLayout"},
        [StateDisplay, {board: model}],
        [BoardDisplay, {board: model}],
        [ControlBar, {model}]
    ]
})

const kill = board => board._state.map(row =>
    row.map(value => value === null ? null : PLAYERS.indexOf(value))
)
const revive = state => {
    if (!Board._isValidBoardGrid(state)) return null
    state = state.map(row =>
        row.map(value => value === null ? null : PLAYERS[value] ?? undefined)
    )
    if (!Board._isValidBoardContent(state)) return null
    return new Board(state)
}

const BoardState = sjdon(({persistance, availability, onSuccessfulSave, onServerSaveError}) => {
    const [state, setState] = React.useState(new Board())
    const undo = React.useRef([]).current
    const redo = React.useRef([]).current

    const model = new Model(state, setState, persistance, undo, redo, availability, onSuccessfulSave, onServerSaveError)
    return ["div", {className: "boardState"},
        [Main, {model}],
        availability.server === "error"
            ? ["p", {className: "storageError", role: "status"}, "Server storage is unavailable. Check REACT_APP_API_BASE_URL and ensure the API is running."]
            : null
    ]
})

const StorageState = sjdon(() => {
    const [localAvailability, setLocalAvailability] = React.useState("checking")
    const [serverAvailability, setServerAvailability] = React.useState("checking")
    const [persistance] = React.useState(() => new Persistance(kill, revive))

    React.useEffect(() => {
        let isMounted = true
        const checkAvailability = (handler, setAvailability) => {
            handler.has("board").then(
                exists => {
                    if (isMounted) {
                        setAvailability(current => current === "checking" ? (exists ? "available" : "empty") : current)
                    }
                },
                () => {
                    if (isMounted) {
                        setAvailability(current => current === "checking" ? "error" : current)
                    }
                }
            )
        }

        checkAvailability(persistance.local, setLocalAvailability)
        checkAvailability(persistance.server, setServerAvailability)

        return () => {
            isMounted = false
        }
    }, [persistance])

    const onSuccessfulSave = storage => {
        if (storage === "local") setLocalAvailability("available")
        if (storage === "server") setServerAvailability("available")
    }
    const onServerSaveError = () => setServerAvailability("error")
    const availability = {local: localAvailability, server: serverAvailability}

    return [BoardState, {persistance, availability, onSuccessfulSave, onServerSaveError}]
})

export const App = sjdon(() => ["div", {className: "appShell"},
    ["h1", "Connect Four"],
    [StorageState],
    ["footer", {className: "appFooter"},
        ["a", {className: "documentationLink", href: `${process.env.PUBLIC_URL}/documentation.html`}, "Project documentation"]
    ]
])
