import React from "react";
import {sjdon} from "./sjdon";
import {Board} from "./board";
import {BoardDisplay} from "./boardDisplay";
import {StateDisplay} from "./stateDisplay";
import {ControlBar} from "./controlBar";
import {useLocalStorageState} from "./storage";
import {Model} from "./model";

const Main = sjdon(function ({model}) {
    return ["div",
        [StateDisplay, {board: model}],
        [BoardDisplay, {board: model}],
        [ControlBar, {model}]
    ]
})

const BoardState = sjdon(() => {
    const [state, setState] = useLocalStorageState('board', new Board(),
        board => board._state, state => new Board(state))
    const undo = React.useRef([]).current
    const redo = React.useRef([]).current

    const model = new Model(state, setState, undo, redo)
    return [Main, {model}]
})

export const App = sjdon(() => ["div", ["h1", "Connect Four"], [BoardState]])
