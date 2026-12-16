import {sjdon} from "./sjdon";

const CurrentPlayerDisplay = sjdon(({board}) => {
    const currentPlayer = board.getCurrentPlayer()
    return ["div", {className: "currentPlayerDisplay"},
        `It's ${currentPlayer.longName || "no one"}s Turn`]
})

const WinnerDisplay = sjdon(({winner}) => {
    return ["div", {className: "winnerDisplay"},
        winner === null ? "It's a tie!" : `The winner is ${winner.longName}`,
    ]
})

export const StateDisplay = sjdon(({board}) => {
    const winner = board.getWinner()
    if (winner === undefined) {
        return [CurrentPlayerDisplay, {board}]
    } else {
        return [WinnerDisplay, {winner}]
    }
})
