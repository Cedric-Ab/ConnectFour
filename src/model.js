import {Board} from "./board";

class ModelAction {
    constructor(isEnabled, action) {
        this.isEnabled = isEnabled
        this.action = action
    }
}

export class Model {
    _board
    _setBoard

    _persistance

    _storageAvailability
    _onSuccessfulSave
    _onServerSaveError

    _undoStack
    _redoStack

    constructor(board, setBoard, persistance, undo, redo, storageAvailability = {}, onSuccessfulSave = () => {}, onServerSaveError = () => {}) {
        this._board = board
        this._setBoard = setBoard
        this._persistance = persistance
        this._storageAvailability = storageAvailability
        this._onSuccessfulSave = onSuccessfulSave
        this._onServerSaveError = onServerSaveError
        this._undoStack = undo
        this._redoStack = redo

        this.loadLocal = new ModelAction(
            () => this._storageAvailability.local === "available",
            this._load.bind(this, this._persistance.local)
        )
        this.saveLocal = new ModelAction(
            () => true,
            this._save.bind(this, this._persistance.local, "local")
        )

        this.loadServer = new ModelAction(
            () => this._storageAvailability.server === "available",
            this._load.bind(this, this._persistance.server)
        )
        this.saveServer = new ModelAction(
            () => this._storageAvailability.server === "available" || this._storageAvailability.server === "empty",
            this._save.bind(this, this._persistance.server, "server")
        )
    }

    get(row, col) {
        return this._board.get(row, col)
    }

    _setBoardTracked(newBoard) {
        this._undoStack.push(this._board)
        if (this._redoStack.length !== 0) {
            if (!newBoard.equals(this._redoStack.pop())) {
                this._redoStack.length = 0
            }
        }
        this._setBoard(newBoard)
    }

    set(row, col, value) {
        this._setBoardTracked(this._board.with(row, col, value))
    }

    clear = () => this._setBoardTracked(new Board());

    isEmpty = () => this._board.isEmpty();
    isFull = () => this._board.isFull();
    getFirstEmptyFieldInCol = col => this._board.getFirstEmptyFieldInCol(col);
    getWinner = () => this._board.getWinner();
    getCurrentPlayer = () => this._board.getCurrentPlayer();

    restart = new ModelAction(
        () => !this.isEmpty(),
        this.clear.bind(this)
    )

    _undo = () => {
        if (this._undoStack.length === 0) return

        const previousBoard = this._undoStack.pop()
        this._redoStack.push(this._board)
        this._setBoard(previousBoard)
    }
    _redo = () => {
        if (this._redoStack.length === 0) return

        const nextBoard = this._redoStack.pop()
        this._undoStack.push(this._board)
        this._setBoard(nextBoard)
    }

    undo = new ModelAction(
        () => this._undoStack.length > 0,
        this._undo.bind(this)
    )
    redo = new ModelAction(
        () => this._redoStack.length > 0,
        this._redo.bind(this)
    )

    _load = (handler) => {
        return handler.load("board")
            .then(board => {
                if (board === null || board === undefined) {
                    throw new Error("No board found in storage")
                } else return board
            })
            .then(board => this._setBoardTracked(board))
    }
    _save = (handler, storage) => handler.save("board", this._board)
        .then(result => {
            this._onSuccessfulSave(storage)
            return result
        })
        .catch(error => {
            if (storage === "server") this._onServerSaveError(error)
            throw error
        })

    log() {
        console.log("======= Board ======")
        this._board.log()

        console.log("======= Undo & Redo ======")
        console.log(`Number of undo states: ${this._undoStack.length}`)
        console.log(`Number of redo states: ${this._redoStack.length}`)
    }
}
