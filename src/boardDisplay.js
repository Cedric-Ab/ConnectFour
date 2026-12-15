import {sjdon} from "./sjdon";
import {height, width} from "./board";

const Cell = sjdon(({value, onClick}) => {
    return ["td", {className: "cell"},
        ["div", {className: "piece", onClick: onClick, "data-state": value},
            value === null ? "O" : value
        ]
    ]
})

export const BoardDisplay = sjdon(({board, setBoard}) => {

    const setCell = (row, col, value = undefined) => {
        if (value === undefined) {
            value = board.getCurrentPlayer()
        }
        if (value != null) {
            setBoard(board.withCell(row, col, value));
        } else {
            console.log(`Cannot set cell at (${row}, ${col}) because there is no current player`)
        }
    }

    const onClick = (col) => {
        const row = board.getFirstEmptyFieldInCol(col)
        if (row !== null) {
            setCell(row, col)
        }
    }

    const content = ["tbody"]
    for (let row = 0; row < height; row++) {
        const row_content = ["tr"]
        for (let col = 0; col < width; col++) {
            row_content.push([Cell, {value: board.get(row, col), onClick: () => onClick(col)}])
        }
        content.push(row_content)
    }

    return ["table", {className: "board"}, content]
})
