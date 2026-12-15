const width = 7;
const height = 6;

const red = "r"
const blue = "b"

export {width, height, red, blue}


export function createEmptyBoard() {
    return Array(height).fill('').map(el => Array(width).fill(null))
}

export function copyBoard(board) {
    return board.map(row => [...row])
}

export function setCellOnCopy(board, row, col, value) {
    const newBoard = copyBoard(board)
    newBoard[row][col] = value
    return newBoard
}

function isWinner(player, board) {
    const win_length = 4

    const num_rows = board.length
    const num_columns = board[0].length

    const isPlayer = (row, col) => {
        return col === undefined ? isPlayer(row[0], row[1]) : board[row][col] === player;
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
    for (let row = 0; row < num_rows; row++) {
        for (let col = 0; col <= num_columns - win_length; col++) {
            if (isWinningRow(row, col)) {
                return true
            }
        }
    }

    // check column winners
    for (let col = 0; col < num_columns; col++) {
        for (let row = 0; row <= num_rows - win_length; row++) {
            if (isWinningColumn(row, col)) {
                return true
            }
        }
    }

    // check right down winners
    for (let row = 0; row <= num_rows - win_length; row++) {
        for (let col = 0; col <= num_columns - win_length; col++) {
            if (isWinningRightDownDiagonal(row, col)) {
                return true
            }
        }
    }

    // check right up winners
    for (let row = win_length - 1; row < num_rows; row++) {
        for (let col = 0; col <= num_columns - win_length; col++) {
            if (isWinningRightUpDiagonal(row, col)) {
                return true
            }
        }
    }

    return false
}

export function getWinner(board) {
    if (isWinner(red, board)) {
        return red
    }
    if (isWinner(blue, board)) {
        return blue
    }
    if (isFull(board)) {
        return null
    }

    return undefined
}

export function getCurrentPlayer(board) {
    let redCount = 0
    let blueCount = 0
    for (let row = 0; row < board.length; row++) {
        for (let col = 0; col < board[row].length; col++) {
            if (board[row][col] === red) {
                redCount++
            } else if (board[row][col] === blue) {
                blueCount++
            }
        }
    }
    const currentPlayer = redCount <= blueCount ? red : blue
    if (isWinner(currentPlayer, board)) {
        return null
    } else {
        return currentPlayer
    }
}

export function boardEquals(board1, board2) {
    if (board1.length !== board2.length) {
        return false
    }
    for (let row = 0; row < board1.length; row++) {
        if (board1[row].length !== board2[row].length) {
            return false
        }
        for (let col = 0; col < board1[row].length; col++) {
            if (board1[row][col] !== board2[row][col]) {
                return false
            }
        }
    }
    return true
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

export function isEmpty(board) {
    return board.every(row => row.every(cell => cell === null))
}

export function isFull(board) {
    return board.every(row => row.every(cell => cell !== null))
}

export function printBoard(board) {
    for (const row of board) {
        let result = "";
        for (const cell of row) {
            result += cell === null ? "." : cell;
        }
        console.log(result);
    }
}
