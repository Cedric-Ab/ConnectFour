import {PLAYERS} from "./player";

export class Board {
    static width = 7;
    static height = 6;

    _state

    constructor(content = undefined) {
        if (!Board._isValidBoardContent(content)) {
            content = undefined
        }
        this._state = content === undefined ? Board._emptyBoardContent() : Board._copyState(content)
    }

    get(row, col) {
        return this._state[row][col]
    }

    _copyOfStateWith(row, col, value) {
        const newState = Board._copyState(this._state)
        newState[row][col] = value
        return newState
    }

    with(row, col, value) {
        return new Board(this._copyOfStateWith(row, col, value))
    }

    _checkAllFields(checker) {
        for (let row = 0; row < Board.height; row++) {
            for (let col = 0; col < Board.width; col++) {
                if (!checker(row, col)) {
                    return false
                }
            }
        }
        return true
    }

    isEmpty() {
        return this._checkAllFields((row, col) => this.get(row, col) === null)
    }

    isFull() {
        return this._checkAllFields((row, col) => this.get(row, col) !== null)
    }

    equals(otherBoard) {
        if (otherBoard === undefined || !(otherBoard instanceof Board)) {
            return false
        }
        return this._checkAllFields((row, col) => this.get(row, col) === otherBoard.get(row, col))
    }

    getFirstEmptyFieldInCol(col) {
        for (let row = Board.height - 1; row >= 0; row--) {
            if (this.get(row, col) === null) {
                return row
            }
        }
        return null;
    }

    _isWinner(player) {
        const win_length = 4

        const isPlayer = (row, col = undefined) => {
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
        for (let row = 0; row < Board.height; row++) {
            for (let col = 0; col <= Board.width - win_length; col++) {
                if (isWinningRow(row, col)) {
                    return true
                }
            }
        }

        // check column winners
        for (let col = 0; col < Board.width; col++) {
            for (let row = 0; row <= Board.height - win_length; row++) {
                if (isWinningColumn(row, col)) {
                    return true
                }
            }
        }

        // check right down winners
        for (let row = 0; row <= Board.height - win_length; row++) {
            for (let col = 0; col <= Board.width - win_length; col++) {
                if (isWinningRightDownDiagonal(row, col)) {
                    return true
                }
            }
        }

        // check right up winners
        for (let row = win_length - 1; row < Board.height; row++) {
            for (let col = 0; col <= Board.width - win_length; col++) {
                if (isWinningRightUpDiagonal(row, col)) {
                    return true
                }
            }
        }

        return false
    }

    getWinner() {
        for (const player of PLAYERS) {
            if (this._isWinner(player)) {
                return player
            }
        }
        if (this.isFull()) {
            return null
        }

        return undefined
    }

    getCurrentPlayer() {
        const counters = []
        for (let row = 0; row < Board.height; row++) {
            for (let col = 0; col < Board.width; col++) {
                const value = this.get(row, col)
                if (value !== null) {
                    const index = PLAYERS.findIndex(player => player === value)
                    if (index !== -1) {
                        counters[index] = (counters[index] || 0) + 1
                    }
                }
            }
        }

        let currentLeastPlayerIndex = -1
        let currentLeastCount = Infinity
        for (const i in PLAYERS) {
            const count = counters[i] || 0
            if (count < currentLeastCount) {
                currentLeastCount = count
                currentLeastPlayerIndex = i
            }
        }

        if (this.getWinner() !== undefined) {
            return null
        } else {
            return PLAYERS[currentLeastPlayerIndex]
        }
    }

    log() {
        for (let row = 0; row < Board.height; row++) {
            let result = "";
            for (let col = 0; col < Board.width; col++) {
                result += this.get(row, col) === null ? "." : this.get(row, col);
            }
            console.log(result)
        }
    }

    static _copyState(state) {
        return state.map(row => row.slice())
    }

    static _emptyBoardContent() {
        return Array(this.height).fill(null).map(() => Array(this.width).fill(null))
    }

    static _isValidBoardContent(content) {
        if (!Board._isValidBoardGrid(content)) {
            return false
        }

        for (let row = 0; row < Board.height; row++) {
            for (let col = 0; col < Board.width; col++) {
                const value = content[row][col]
                if (value !== null && !PLAYERS.includes(value)) {
                    return false
                }
            }
        }
        return true
    }

    static _isValidBoardGrid(content) {
        if (content === undefined || content === null
            || !Array.isArray(content) || content.length !== Board.height) {
            return false
        }

        for (let row = 0; row < Board.height; row++) {
            if (!Array.isArray(content[row]) || content[row].length !== Board.width) {
                return false
            }
        }
        return true
    }
}
