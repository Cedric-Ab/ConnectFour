import {sjdon} from "./sjdon";
import {playerToProperName} from "./board";

const CurrentPlayerDisplay = sjdon(({board}) => {
    const currentPlayer = board.getCurrentPlayer()
    return ["div", {className: "currentPlayerDisplay"},
        `It's ${playerToProperName(currentPlayer)}s Turn`]
})

const WinnerDisplay = sjdon(({winner}) => {
    return ["div", {className: "winnerDisplay"},
        winner === null ? "It's a tie!" : `The winner is ${playerToProperName(winner)}`,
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
