import React from "react";
import {sjdon} from "./sjdon";
import {Board} from "./board";
import {BoardDisplay} from "./boardDisplay";
import {StateDisplay} from "./stateDisplay";
import {ControlBar} from "./controlBar";
import {Model} from "./model";

const Main = sjdon(function ({model}) {
    return ["div",
        [StateDisplay, {board: model}],
        [BoardDisplay, {board: model}],
        [ControlBar, {model}]
    ]
})

const BoardState = sjdon(() => {
    const [state, setState] = React.useState(new Board())
    const model = new Model(state, setState)
    return [Main, {model}]
})

export const App = sjdon(() => ["div", ["h1", "Connect Four"], [BoardState]])
