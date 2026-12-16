import {PLAYERS} from "./player";

export class Board {
    static width = 7;
    static height = 6;

    _state

    constructor(content = undefined) {
        if (!Board._isValidBoardContent(content)) {
            content = undefined
        }
        this._state = content || Board._emptyBoardContent()
    }

    get(row, col) {
        return this._state[row][col]
    }

    _copyOfState() {
        return this._state.map(row => row.slice())
    }

    _copyOfStateWith(row, col, value) {
        const newState = this._copyOfState()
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

    getWinner() {
        for (const player of PLAYERS) {
            if (Board._isWinner(player, (row, col) => this.get(row, col))) {
                return player
            }
        }
        if (this.isFull()) {
            return null
        }

        return undefined
    }

    getCurrentPlayer() {
        const counters = Board._countPlayerPieces((row, col) => this.get(row, col))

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
        let result = "";
        for (let row = 0; row < Board.height; row++) {
            for (let col = 0; col < Board.width; col++) {
                result += this.get(row, col) === null ? "." : this.get(row, col);
            }
            result += "\n"
        }
        console.log(result)
    }

    static _emptyBoardContent() {
        return Array(this.height).fill(null).map(() => Array(this.width).fill(null))
    }

    static _isWinner(player, getter) {
        const win_length = 4

        const isPlayer = (row, col = undefined) => {
            return col === undefined ? isPlayer(row[0], row[1]) : getter(row, col) === player;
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

    static _countPlayerPieces(getter) {
        const counters = []
        for (const plKey in PLAYERS) {
            counters[plKey] = 0
        }
        for (let row = 0; row < Board.height; row++) {
            for (let col = 0; col < Board.width; col++) {
                const value = getter(row, col)
                if (value !== null) {
                    const index = PLAYERS.findIndex(player => player === value)
                    if (index !== -1) {
                        counters[index] = counters[index] + 1
                    }
                }
            }
        }
        return counters;
    }

    static _isValidBoardContent(content) {
        function checkGravity(content) {
            for (let column = 0; column < Board.width; column++) {
                let foundEmpty = false
                for (let row = 0; row < Board.height; row++) {
                    if (content[row][column] === null) {
                        foundEmpty = true
                    } else if (foundEmpty) {
                        return false
                    }
                }
            }
            return true
        }

        function checkNumPiecesPerPlayer(content) {
            const counters = Board._countPlayerPieces((row, col) => content[row][col])
            const minCount = Math.min(...counters)
            const maxCount = Math.max(...counters)
            return maxCount - minCount <= 1
        }

        function checkMaxOneWinner(content) {
            let winnerCount = 0
            for (const player of PLAYERS) {
                if (Board._isWinner(player, (row, col) => content[row][col])) {
                    winnerCount++
                }
            }
            return winnerCount <= 1
        }

        return Board._isValidBoardGrid(content)
            && content.every(row => row.every(value => value === null || PLAYERS.includes(value)))
            && checkGravity(content)
            && checkNumPiecesPerPlayer(content)
            && checkMaxOneWinner(content)
    }

    static _isValidBoardGrid(content) {
        return content !== undefined
            && content !== null
            && Array.isArray(content) && content.length === Board.height
            && content.every(row => Array.isArray(row) && row.length === Board.width)
    }
}
