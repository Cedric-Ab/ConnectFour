import {Board} from "./board";

export class Model {
    _board
    _setBoard

    constructor(board, setBoard) {
        this._board = board
        this._setBoard = setBoard
    }

    get(row, col) {
        return this._board.get(row, col)
    }

    set(row, col, value) {
        this._setBoard(this._board.with(row, col, value))
    }

    clear = () => this._setBoard(new Board());

    isEmpty = () => this._board.isEmpty();
    isFull = () => this._board.isFull();
    getFirstEmptyFieldInCol = col => this._board.getFirstEmptyFieldInCol(col);
    getWinner = () => this._board.getWinner();
    getCurrentPlayer = () => this._board.getCurrentPlayer();

    log() {
        console.log("======= Board ======")
        this._board.log()
    }
}