import React from "react";
import {sjdon} from "./sjdon";
import {createEmptyBoard, getCurrentPlayer, setCellOnCopy, height, width} from "./board";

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

const Main = sjdon(function ({board, setBoard}) {
    return ["div",
        [BoardDisplay, {board, setBoard: setBoard}],
    ]
})

const BoardState = sjdon(() => {
    const [board, setBoard] = React.useState(createEmptyBoard())
    return [Main, {board, setBoard}]
})

export const App = sjdon(() => ["div", ["h1", "Connect Four"], [BoardState]])
