import {sjdon} from "./sjdon";

const CurrentPlayerDisplay = sjdon(({board}) => {
    const currentPlayer = board.getCurrentPlayer()
    return ["div", {className: "currentPlayerDisplay", "data-player": currentPlayer ? currentPlayer.shortName : "none"},
        ["span", {className: "statusLabel"}, "Turn"],
        ["span", {className: "statusMessage"}, `${currentPlayer.longName || "No one"} to move`]
    ]
})

const WinnerDisplay = sjdon(({winner}) => {
    return ["div", {className: "winnerDisplay", "data-result": winner === null ? "tie" : "win", "data-player": winner === null ? "tie" : winner.shortName},
        ["span", {className: "statusLabel"}, winner === null ? "Game over" : "Winner"],
        ["span", {className: "statusMessage"}, winner === null ? "It's a tie!" : `The winner is ${winner.longName}`]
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
