import {Board} from "./board";
import {Model} from "./model";
import {BLUE, RED} from "./player";

const createHarness = (initialBoard = new Board()) => {
    let board = initialBoard;
    const undo = [];
    const redo = [];
    const persistance = {
        local: {get: jest.fn(), save: jest.fn()},
        server: {get: jest.fn(), save: jest.fn()}
    };

    return {
        get board() {
            return board;
        },
        model: () => new Model(board, newBoard => board = newBoard, persistance, undo, redo)
    };
};

describe("Model state and actions", () => {
    it("starts with an empty board and disabled restart, undo, and redo actions", () => {
        const harness = createHarness();
        const model = harness.model();

        expect(model.isEmpty()).toBe(true);
        expect(model.getCurrentPlayer()).toBe(RED);
        expect(model.restart.isEnabled()).toBe(false);
        expect(model.undo.isEnabled()).toBe(false);
        expect(model.redo.isEnabled()).toBe(false);

        model.undo.action();
        model.redo.action();

        expect(harness.board.isEmpty()).toBe(true);
    });

    it("updates the board and enables restart and undo", () => {
        const harness = createHarness();
        const row = Board.HEIGHT - 1;

        harness.model().set(row, 2, RED);

        const model = harness.model();
        expect(model.get(row, 2)).toBe(RED);
        expect(model.isEmpty()).toBe(false);
        expect(model.getCurrentPlayer()).toBe(BLUE);
        expect(model.restart.isEnabled()).toBe(true);
        expect(model.undo.isEnabled()).toBe(true);
        expect(model.redo.isEnabled()).toBe(false);
    });

    it("restarts the game and can undo the restart", () => {
        const harness = createHarness();
        const row = Board.HEIGHT - 1;

        harness.model().set(row, 0, RED);
        harness.model().restart.action();

        expect(harness.board.isEmpty()).toBe(true);
        expect(harness.model().restart.isEnabled()).toBe(false);
        expect(harness.model().undo.isEnabled()).toBe(true);
        expect(harness.model().redo.isEnabled()).toBe(false);

        harness.model().undo.action();

        expect(harness.board.get(row, 0)).toBe(RED);
    });

    it("undoes and redoes board changes", () => {
        const harness = createHarness();
        const row = Board.HEIGHT - 1;

        harness.model().set(row, 0, RED);
        harness.model().set(row, 1, BLUE);

        expect(harness.board.get(row, 1)).toBe(BLUE);
        harness.model().undo.action();

        expect(harness.board.get(row, 0)).toBe(RED);
        expect(harness.board.get(row, 1)).toBe(null);
        expect(harness.model().undo.isEnabled()).toBe(true);
        expect(harness.model().redo.isEnabled()).toBe(true);

        harness.model().redo.action();

        expect(harness.board.get(row, 1)).toBe(BLUE);
        expect(harness.model().redo.isEnabled()).toBe(false);
        expect(harness.model().undo.isEnabled()).toBe(true);
    });

    it("clears redo history when a new change follows undo", () => {
        const harness = createHarness();
        const row = Board.HEIGHT - 1;

        harness.model().set(row, 0, RED);
        harness.model().set(row, 1, BLUE);
        harness.model().undo.action();

        expect(harness.model().redo.isEnabled()).toBe(true);

        harness.model().set(row, 2, BLUE);

        expect(harness.board.get(row, 0)).toBe(RED);
        expect(harness.board.get(row, 1)).toBe(null);
        expect(harness.board.get(row, 2)).toBe(BLUE);
        expect(harness.model().redo.isEnabled()).toBe(false);

        harness.model().undo.action();
        expect(harness.board.get(row, 2)).toBe(null);
        expect(harness.board.get(row, 0)).toBe(RED);
    });
});