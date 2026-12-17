import {sjdon} from "./sjdon";
import {Board} from "./board";

const Cell = sjdon(({value, onClick}) => {
    return ["td", {className: "cell"},
        ["div", {className: "piece", onClick: onClick, "data-state": value === null ? "empty" : value.shortName},
            value === null ? "O" : value.shortName
        ]
    ]
})

export const BoardDisplay = sjdon(({board}) => {

    const setCell = (row, col, value = undefined) => {
        if (value === undefined) {
            value = board.getCurrentPlayer()
        }
        if (value != null) {
            board.set(row, col, value)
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
    for (let row = 0; row < Board.HEIGHT; row++) {
        const row_content = ["tr"]
        for (let col = 0; col < Board.WIDTH; col++) {
            row_content.push([Cell, {value: board.get(row, col), onClick: () => onClick(col)}])
        }
        content.push(row_content)
    }

    return ["div", {className: "boardFrame"},
        ["table", {className: "board", onContextMenu: event => event.preventDefault()}, content]
    ]
})
