import React from "react";
import {sjdon} from "./sjdon";
import {boardEquals, createEmptyBoard} from "./board";
import {BoardDisplay} from "./boardDisplay";
import {StateDisplay} from "./stateDisplay";
import {ControlBar} from "./controlBar";

const Main = sjdon(function ({board, setBoard}) {
    const undo = React.useRef([]).current
    const redo = React.useRef([]).current

    const setBoardWithHistory = (newBoard) => {
        undo.push(board)
        if (redo.length !== 0) {
            if (!boardEquals(redo.pop(), newBoard)) {
                redo.length = 0
            }
        }
        setBoard(newBoard)
    }

    const restart = () => {
        setBoardWithHistory(createEmptyBoard())
    }

    return ["div",
        [StateDisplay, {board}],
        [BoardDisplay, {board, setBoard: setBoardWithHistory}],
        [ControlBar, {board, setBoard, undo, redo, restart}]
    ]
})

function useLocalStorageState(key, initialValue) {
    const [value, setValue] = React.useState(() => {
        try {
            const saved = localStorage.getItem(key)
            if (saved === null) {
                console.log(`No saved value for ${key}, using initial value`)
                return initialValue
            } else {
                return JSON.parse(saved)
            }
        } catch {
            console.log(`Failed to load ${key} from localStorage, using initial value`)
            return initialValue
        }
    })

    React.useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value))
        } catch {
            // Storage may be unavailable or full.
            console.log(`Failed to save ${key} to localStorage`)
        }
    }, [key, value])

    return [value, setValue]
}

const BoardState = sjdon(() => {
    const [board, setBoard] = useLocalStorageState('board', createEmptyBoard())
    return [Main, {board, setBoard}]
})

export const App = sjdon(() => ["div", ["h1", "Connect Four"], [BoardState]])
