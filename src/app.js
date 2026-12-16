import React from "react";
import {sjdon} from "./sjdon";
import {Board} from "./board";
import {BoardDisplay} from "./boardDisplay";
import {StateDisplay} from "./stateDisplay";
import {ControlBar} from "./controlBar";
import {useLocalStorageState} from "./storage";
import {Model} from "./model";
import {PLAYERS} from "./player";

const Main = sjdon(function ({model}) {
    return ["div",
        [StateDisplay, {board: model}],
        [BoardDisplay, {board: model}],
        [ControlBar, {model}]
    ]
})

const BoardState = sjdon(() => {
    const kill = board => board._state.map(row =>
        row.map(value => value === null ? null : PLAYERS.indexOf(value))
    )
    const revive = state => Board._isValidBoardGrid(state) ?
        new Board(state.map(row =>
            // undefined values make the Board constructor create a new empty board
            row.map(value => value === null ? null : PLAYERS[value] ?? undefined)
        )) :
        new Board()

    const [state, setState] = useLocalStorageState('board', new Board(), kill, revive)
    const undo = React.useRef([]).current
    const redo = React.useRef([]).current

    const model = new Model(state, setState, undo, redo)
    return [Main, {model}]
})

export const App = sjdon(() => ["div", ["h1", "Connect Four"], [BoardState]])
