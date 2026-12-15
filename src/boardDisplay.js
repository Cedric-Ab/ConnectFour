import {sjdon} from "./sjdon";
import {getCurrentPlayer, height, setCellOnCopy, width} from "./board";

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

export const BoardDisplay = sjdon(({board, setBoard}) => {

    const setCell = (row, col, value = undefined) => {
        if (value === undefined) {
            value = getCurrentPlayer(board)
        }
        if (value != null) {
            setBoard(setCellOnCopy(board, row, col, value));
        } else {
            console.log(`Cannot set cell at (${row}, ${col}) because there is no current player`)
        }
    }

    const onClick = (col) => {
        const row = getFirstEmptyField(board, col)
        if (row !== null) {
            setCell(row, col)
        }
    }

    const content = ["tbody"]
    for (let row = 0; row < height; row++) {
        const row_content = ["tr"]
        for (let col = 0; col < width; col++) {
            row_content.push([Cell, {value: board[row][col], onClick: () => onClick(col)}])
        }
        content.push(row_content)
    }

    return ["table", {className: "board"}, content]
})
