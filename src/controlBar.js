import {sjdon} from "./sjdon";
import {isEmpty} from "./board";

export const ControlBar = sjdon(({board, setBoard, undo, redo, restart}) => {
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

    return ["div", {className: "controlBar"},
        ["button", {onClick: undoAction, disabled: !canUndo}, "Undo"],
        ["button", {onClick: redoAction, disabled: !canRedo}, "Redo"],
        ["button", {onClick: restart, disabled: isEmpty(board)}, "Restart"],
    ]
})
