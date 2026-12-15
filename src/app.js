import React from "react";
import {sjdon} from "./sjdon";
import {
    boardEquals,
    createEmptyBoard,
    getCurrentPlayer,
    getWinner,
    height,
    playerToProperName,
    setCellOnCopy,
    width
} from "./board";

function getFirstEmptyField(board, col) {
    for (let row = height - 1; row >= 0; row--) {
        if (board[row][col] === null) {
            return row
        }
    }
    return null;
}

const Cell = sjdon(({value, onClick}) => {
    return ["td", {className: "cell"},
        ["div", {className: "piece", onClick: onClick, "data-state": value},
            value === null ? "O" : value
        ]
    ]
})

const BoardDisplay = sjdon(({board, setBoard}) => {

    const setCell = (row, col, value) => (value === undefined) ?
        setCell(row, col, getCurrentPlayer(board)) :
        setBoard(setCellOnCopy(board, row, col, value))

    const onClick = (col) => {
        const row = getFirstEmptyField(board, col)
        if (row !== null) {
            setCell(row, col)
        }
    }

    const content = ["table"]
    for (let row = 0; row < height; row++) {
        const row_content = ["tr"]
        for (let col = 0; col < width; col++) {
            row_content.push([Cell, {value: board[row][col], onClick: () => onClick(col)}])
        }
        content.push(row_content)
    }

    return content
})

const CurrentPlayerDisplay = sjdon(({board}) => {
    const currentPlayer = getCurrentPlayer(board)
    return ["div", {className: "currentPlayerDisplay"},
        `It's ${playerToProperName(currentPlayer)}s Turn`]
})

function getUndoRedoButtons(board, setBoard, undo, redo) {
    const canUndo = undo.length > 0
    const canRedo = redo.length > 0

    const undoAction = () => {
        if (canUndo) {
            const previousBoard = undo.pop()
            redo.push(board)
            setBoard(previousBoard)
        }
    }
    const redoAction = () => {
        if (canRedo) {
            const nextBoard = redo.pop()
            undo.push(board)
            setBoard(nextBoard)
        }
    }

    return [
        ["button", {onClick: undoAction, disabled: !canUndo}, "Undo"],
        ["button", {onClick: redoAction, disabled: !canRedo}, "Redo"]
    ]
}

const UndoRedoControls = sjdon(({board, setBoard, undo, redo}) => {
    return [
        "div", {className: "undoRedoControls"},
        ...getUndoRedoButtons(board, setBoard, undo, redo)
    ]
})

const RestartButton = sjdon(({restart}) => {
    return ["button", {onClick: restart}, "Restart"]
})

const WinnerDisplay = sjdon(({winner, restart}) => {
    if (!winner) {
        throw new Error("WinnerDisplay should not be rendered if there is no winner")
    }

    return ["div", {className: "winnerDisplay"},
        `The winner is ${playerToProperName(winner)}`,
        [RestartButton, {restart}]
    ]
})

const Main = sjdon(function ({board, setBoard}) {
    const undo = React.useRef([])
    const redo = React.useRef([])

    const restart = () => {
        undo.current.length = 0
        redo.current.length = 0
        setBoard(createEmptyBoard())
    }

    const winner = getWinner(board)
    if (winner) {
        return [WinnerDisplay, {winner, restart}]
    }

    const setBoardWithHistory = (newBoard) => {
        undo.current.push(board)
        if (redo.current.length !== 0) {
            if (!boardEquals(redo.current.pop(), newBoard)) {
                redo.current.length = 0
            }
        }
        setBoard(newBoard)
    }

    return ["div",
        [CurrentPlayerDisplay, {board}],
        [BoardDisplay, {board, setBoard: setBoardWithHistory}],
        [UndoRedoControls, {board, setBoard: setBoard, undo: undo.current, redo: redo.current}],
        [RestartButton, {restart}]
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
