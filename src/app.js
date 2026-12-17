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

const BoardState = sjdon(() => {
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

    const [state, setState] = React.useState(new Board())
    const persistance = React.useRef(new Persistance(kill, revive)).current
    const undo = React.useRef([]).current
    const redo = React.useRef([]).current

    const model = new Model(state, setState, persistance, undo, redo)
    return [Main, {model}]
})

export const App = sjdon(() => ["div", {className: "appShell"}, ["h1", "Connect Four"], [BoardState]])
