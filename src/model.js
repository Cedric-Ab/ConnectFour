import {Board} from "./board";

export class Model {
    _board
    _setBoard

    _persistance

    _undo
    _redo

    constructor(board, setBoard, persistance, undo, redo) {
        this._board = board
        this._setBoard = setBoard
        this._persistance = persistance
        this._undo = undo
        this._redo = redo
    }

    get(row, col) {
        return this._board.get(row, col)
    }

    _setBoardTracked(newBoard) {
        this._undo.push(this._board)
        if (this._redo.length !== 0) {
            if (!newBoard.equals(this._redo.pop())) {
                this._redo.length = 0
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

    canUndo = () => this._undo.length > 0;
    canRedo = () => this._redo.length > 0;

    undo = () => {
        if (!this.canUndo()) return

        const previousBoard = this._undo.pop()
        this._redo.push(this._board)
        this._setBoard(previousBoard)
    }

    redo = () => {
        if (!this.canRedo()) return

        const nextBoard = this._redo.pop()
        this._undo.push(this._board)
        this._setBoard(nextBoard)
    }

    _save = (handler) => handler.save("board", this._board)
    _load = (handler) => {
        return handler.get("board")
            .then(board => {
                if (board === null || board === undefined) {
                    throw new Error("No board found in storage")
                } else return board
            })
            .then(board => this._setBoardTracked(board))
    }

    saveLocal = () => this._save(this._persistance.local)
    loadLocal = () => this._load(this._persistance.local)

    saveServer = () => this._save(this._persistance.server)
    loadServer = () => this._load(this._persistance.server)

    log() {
        console.log("======= Board ======")
        this._board.log()

        console.log("======= Undo & Redo ======")
        console.log(`Number of undo states: ${this._undo.length}`)
        console.log(`Number of redo states: ${this._redo.length}`)
    }
}