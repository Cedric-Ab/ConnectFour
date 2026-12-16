class Player {
    longName
    shortName

    constructor(longName, shortName = undefined) {
        this.longName = longName
        this.shortName = shortName ? shortName : longName[0].toLowerCase()
    }
}

const RED = new Player("Red", "r")
const BLUE = new Player("Blue", "b")

const PLAYERS = [RED, BLUE]

export {Player, RED, BLUE, PLAYERS}
