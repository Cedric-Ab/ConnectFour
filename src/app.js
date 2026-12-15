import React from "react";
import {sjdon} from "./sjdon";
import {
    boardEquals,
    createEmptyBoard,
    getCurrentPlayer,
    getWinner,
    height, isEmpty,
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

    const setCell = (row, col, value = undefined) => {
        if (value === undefined) {
            value = getCurrentPlayer(board)
        }
        if (value != null) {
            setBoard(setCellOnCopy(board, row, col, value));
        } else {
            console.log(`Cannot set cell at (${row}, ${col}) because there is no current player`)
        }
    }

    const onClick = (col) => {
        const row = getFirstEmptyField(board, col)
        if (row !== null) {
            setCell(row, col)
        }
    }

    const content = ["tbody"]
    for (let row = 0; row < height; row++) {
        const row_content = ["tr"]
        for (let col = 0; col < width; col++) {
            row_content.push([Cell, {value: board[row][col], onClick: () => onClick(col)}])
        }
        content.push(row_content)
    }

    return ["table", {className: "board"}, content]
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

function createControlBar(...elements) {
    return ["div", {className: "controlBar"}, ...elements]
}

const RestartButton = sjdon(({board, restart}) => {
    return ["button", {onClick: restart, disabled: isEmpty(board)}, "Restart"]
})

const WinnerDisplay = sjdon(({winner}) => {
    let content = winner === null ?
        "It's a tie!" :
        `The winner is ${playerToProperName(winner)}`

    return ["div", {className: "winnerDisplay"},
        content,
    ]
})

const StateDisplay = sjdon(({board}) => {
    const winner = getWinner(board)
    if (winner !== undefined) {
        return [WinnerDisplay, {winner}]
    }
    const currentPlayer = getCurrentPlayer(board)
    if (currentPlayer) {
        return [CurrentPlayerDisplay, {board}]
    }
})

const Main = sjdon(function ({board, setBoard}) {
    const undo = React.useRef([])
    const redo = React.useRef([])

    const restart = () => {
        undo.current.length = 0
        redo.current.length = 0
        setBoard(createEmptyBoard())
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
        [StateDisplay, {board}],
        [BoardDisplay, {board, setBoard: setBoardWithHistory}],
        createControlBar(
            ...getUndoRedoButtons(board, setBoard, undo.current, redo.current),
            [RestartButton, {board, restart}],
        )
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
