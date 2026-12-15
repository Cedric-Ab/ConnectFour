const width = 7;
const height = 6;

const red = "r"
const blue = "b"

export {width, height, red, blue}

export class Board {
    _state

    constructor(content = undefined) {
        this._state = content ? content : Board.emptyBoard()
    }

    get(row, col) {
        return this._state[row][col]
    }

    isEmpty() {
        return this._state.every(row => row.every(cell => cell === null))
    }

    isFull() {
        return this._state.every(row => row.every(cell => cell !== null))
    }

    withCell(row, col, value) {
        const newBoard = new Board(this._state)
        newBoard[row][col] = value
        return new Board(newBoard)
    }

    _isWinner(player) {
        const win_length = 4

        const isPlayer = (row, col) => {
            return col === undefined ? isPlayer(row[0], row[1]) : this.get(row, col) === player;
        };

        function isWinningLineGenerator(transformer) {
            return (row, col) => {
                for (let i = 0; i < win_length; i++) {
                    if (!isPlayer(transformer([row, col], i))) {
                        return false
                    }
                }
                return true
            }
        }

        const isWinningRow = isWinningLineGenerator(
            (start_coords, i) => [start_coords[0], start_coords[1] + i]
        )

        const isWinningColumn = isWinningLineGenerator(
            (start_coords, i) => [start_coords[0] + i, start_coords[1]]
        )

        const isWinningRightDownDiagonal = isWinningLineGenerator(
            (start_coords, i) => [start_coords[0] + i, start_coords[1] + i]
        )

        const isWinningRightUpDiagonal = isWinningLineGenerator(
            (start_coords, i) => [start_coords[0] - i, start_coords[1] + i]
        )

        // check row winners
        for (let row = 0; row < height; row++) {
            for (let col = 0; col <= width - win_length; col++) {
                if (isWinningRow(row, col)) {
                    return true
                }
            }
        }

        // check column winners
        for (let col = 0; col < width; col++) {
            for (let row = 0; row <= height - win_length; row++) {
                if (isWinningColumn(row, col)) {
                    return true
                }
            }
        }

        // check right down winners
        for (let row = 0; row <= height - win_length; row++) {
            for (let col = 0; col <= width - win_length; col++) {
                if (isWinningRightDownDiagonal(row, col)) {
                    return true
                }
            }
        }

        // check right up winners
        for (let row = win_length - 1; row < height; row++) {
            for (let col = 0; col <= width - win_length; col++) {
                if (isWinningRightUpDiagonal(row, col)) {
                    return true
                }
            }
        }

        return false
    }

    getWinner() {
        if (this._isWinner(red)) {
            return red
        }
        if (this._isWinner(blue)) {
            return blue
        }
        if (this.isFull()) {
            return null
        }

        return undefined
    }

    getCurrentPlayer() {
        let redCount = 0
        let blueCount = 0
        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                if (this.get(row, col) === red) {
                    redCount++
                } else if (this.get(row, col) === blue) {
                    blueCount++
                }
            }
        }
        const currentPlayer = redCount <= blueCount ? red : blue
        if (this.getWinner() !== undefined) {
            return null
        } else {
            return currentPlayer
        }
    }

    equals(otherBoard) {
        if (otherBoard === undefined || !(otherBoard instanceof Board)) {
            return false
        }
        if (this._state.length !== otherBoard._state.length) {
            return false
        }
        for (let row = 0; row < this._state.length; row++) {
            if (this._state[row].length !== otherBoard._state[row].length) {
                return false
            }
            for (let col = 0; col < this._state[row].length; col++) {
                if (this._state[row][col] !== otherBoard._state[row][col]) {
                    return false
                }
            }
        }
        return true
    }

    getFirstEmptyFieldInCol(col) {
        for (let row = height - 1; row >= 0; row--) {
            if (this._state[row][col] === null) {
                return row
            }
        }
        return null;
    }

    log() {
        for (const row of this._state) {
            let result = "";
            for (const cell of row) {
                result += cell === null ? "." : cell;
            }
            console.log(result);
        }
    }

    static emptyBoard() {
        return Array(height).fill(null).map(() => Array(width).fill(null))
    }
}

export function playerToProperName(player) {
    if (player === red) {
        return "Red"
    }
    if (player === blue) {
        return "Blue"
    }
    return "Unknown"
}
