import {sjdon} from "./sjdon";
import {Board} from "./board";

const setCurrentPlayerPiece = (board, row, col) => {
    const value = board.getCurrentPlayer()
    if (value != null) {
        board.set(row, col, value)
    }
}

const getColumnAtPoint = (boardElement, event) => {
    const target = document.elementFromPoint?.(event.clientX, event.clientY) || event.target
    const cell = target?.closest?.(".cell")
    return cell && boardElement.contains(cell) ? cell.cellIndex : null
}

const clearTouchClickPending = boardElement => {
    if (boardElement.dataset.touchClickTimeout !== undefined) {
        window.clearTimeout(Number(boardElement.dataset.touchClickTimeout))
        delete boardElement.dataset.touchClickTimeout
    }
    delete boardElement.dataset.touchClickPending
}

const setTouchClickPending = boardElement => {
    clearTouchClickPending(boardElement)
    boardElement.dataset.touchClickPending = "true"
    boardElement.dataset.touchClickTimeout = window.setTimeout(() => clearTouchClickPending(boardElement), 750)
}

const Cell = sjdon(({board, row, col}) => {
    const value = board.get(row, col)

    const dataState = value === null ? "empty" : value.shortName
    const displayValue = value === null ? "O" : value.shortName

    const targetRow = board.getFirstEmptyFieldInCol(col)
    const isTargetCell = targetRow === row

    const onClick = (event) => {
        const boardElement = event.currentTarget.closest(".board")
        if (boardElement?.dataset.touchClickPending === "true") {
            clearTouchClickPending(boardElement)
            return
        }

        if (event.button === 0 && targetRow !== null) {
            setCurrentPlayerPiece(board, targetRow, col)
        }
    }

    return ["td", {className: "cell"},
        ["div",
            {
                className: "piece",
                onClick,
                "data-state": dataState,
                "data-target": isTargetCell
            },
            displayValue
        ]
    ]
})

export const BoardDisplay = sjdon(({board}) => {
    const content = ["tbody"]
    for (let row = 0; row < Board.HEIGHT; row++) {
        const row_content = ["tr"]
        for (let col = 0; col < Board.WIDTH; col++) {
            row_content.push([Cell, {board, row, col}])
        }
        content.push(row_content)
    }

    const onPointerDown = event => {
        const boardElement = event.currentTarget
        clearTouchClickPending(boardElement)
        if (event.pointerType !== "touch") {
            delete boardElement.dataset.touchInput
            return
        }

        boardElement.dataset.touchInput = "true"
        const col = getColumnAtPoint(boardElement, event)
        if (col !== null) {
            boardElement.dataset.activeColumn = col + 1
            boardElement.dataset.activePointer = event.pointerId
        }
    }

    const onPointerMove = event => {
        const boardElement = event.currentTarget
        if (event.pointerType !== "touch") {
            delete boardElement.dataset.touchInput
            return
        }
        if (boardElement.dataset.activePointer !== String(event.pointerId)) {
            return
        }

        const col = getColumnAtPoint(boardElement, event)
        if (col === null) {
            delete boardElement.dataset.activeColumn
        } else {
            boardElement.dataset.activeColumn = col + 1
        }
    }

    const onPointerUp = event => {
        const boardElement = event.currentTarget
        if (event.pointerType !== "touch") {
            return
        }

        if (boardElement.dataset.activePointer !== String(event.pointerId)) {
            return
        }

        const col = getColumnAtPoint(boardElement, event)
        delete boardElement.dataset.activeColumn
        delete boardElement.dataset.activePointer
        setTouchClickPending(boardElement)

        if (col !== null) {
            const row = board.getFirstEmptyFieldInCol(col)
            if (row !== null) {
                setCurrentPlayerPiece(board, row, col)
            }
        }
    }

    const onPointerCancel = event => {
        const boardElement = event.currentTarget
        if (event.pointerType === "touch" && boardElement.dataset.activePointer === String(event.pointerId)) {
            delete boardElement.dataset.activeColumn
            delete boardElement.dataset.activePointer
        }
    }

    return ["div", {className: "boardFrame"},
        ["table", {
            className: "board",
            onContextMenu: event => event.preventDefault(),
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel
        }, content]
    ]
})
