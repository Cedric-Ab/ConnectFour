import React from "react";
import {sjdon} from "./sjdon";
import {Board} from "./board";
import {BoardDisplay} from "./boardDisplay";
import {StateDisplay} from "./stateDisplay";
import {ControlBar} from "./controlBar";
import {useLocalStorageState} from "./storage";

const Main = sjdon(function ({board, setBoard}) {
    const undo = React.useRef([]).current
    const redo = React.useRef([]).current

    const setBoardWithHistory = (newBoard) => {
        undo.push(board)
        if (redo.length !== 0) {
            if (!newBoard.equals(redo.pop())) {
                redo.length = 0
            }
        }
        setBoard(newBoard)
    }

    const restart = () => {
        setBoardWithHistory(new Board())
    }

    return ["div",
        [StateDisplay, {board}],
        [BoardDisplay, {board, setBoard: setBoardWithHistory}],
        [ControlBar, {board, setBoard, undo, redo, restart}]
    ]
})

const BoardState = sjdon(() => {
    const [board, setBoard] = useLocalStorageState('board', new Board())
    return [Main, {board, setBoard}]
})

export const App = sjdon(() => ["div", ["h1", "Connect Four"], [BoardState]])
