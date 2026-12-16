import {Board} from "./board";
import {BLUE, RED} from "./player";

const emptyContent = () => Array(Board.HEIGHT).fill(null).map(() => Array(Board.WIDTH).fill(null));

const fullContent = () => {
    const redFirstRow = [RED, RED, BLUE, BLUE, RED, BLUE, BLUE];
    const blueFirstRow = redFirstRow.map(player => player === RED ? BLUE : RED);
    return Array(Board.HEIGHT).fill(null).map((_, row) => row % 2 === 0 ? redFirstRow : blueFirstRow);
};

const contentWithPieces = pieces => {
    const content = emptyContent();
    pieces.forEach(([row, col, player]) => content[row][col] = player);
    return content;
};

describe("Board state", () => {
    it("starts empty and selects the first player", () => {
        const board = new Board();

        expect(board.isEmpty()).toBe(true);
        expect(board.isFull()).toBe(false);
        expect(board.getCurrentPlayer()).toBe(RED);
        expect(board.getFirstEmptyFieldInCol(3)).toBe(Board.HEIGHT - 1);
    });

    it("selects the player with fewer pieces and finds the next empty row", () => {
        const board = new Board()
            .with(Board.HEIGHT - 1, 0, RED)
            .with(Board.HEIGHT - 1, 1, BLUE)
            .with(Board.HEIGHT - 2, 0, RED);

        expect(board.getCurrentPlayer()).toBe(BLUE);
        expect(board.getFirstEmptyFieldInCol(0)).toBe(Board.HEIGHT - 3);
    });

    it("returns a new board without changing the original", () => {
        const board = new Board();
        const updatedBoard = board.with(Board.HEIGHT - 1, 2, RED);

        expect(board.get(Board.HEIGHT - 1, 2)).toBe(null);
        expect(updatedBoard.get(Board.HEIGHT - 1, 2)).toBe(RED);
        expect(board.isEmpty()).toBe(true);
        expect(updatedBoard.isEmpty()).toBe(false);
    });

    it("recognizes a valid full board and a full column", () => {
        const board = new Board(fullContent());

        expect(board.isFull()).toBe(true);
        expect(board.isEmpty()).toBe(false);
        expect(board.getFirstEmptyFieldInCol(0)).toBe(null);
    });
});

describe("getWinner", () => {
    it("returns undefined when there is no winner", () => {
        const content = contentWithPieces([
            [Board.HEIGHT - 1, 0, RED],
            [Board.HEIGHT - 1, 1, BLUE]
        ]);

        expect(new Board(content).getWinner()).toBeUndefined();
    });

    it("returns null for a full board without a winner", () => {
        expect(new Board(fullContent()).getWinner()).toBe(null);
    });

    it.each([
        ["horizontal line", [
            [5, 0, BLUE], [5, 1, BLUE], [5, 2, BLUE], [4, 2, BLUE],
            [5, 3, RED], [5, 4, RED], [5, 5, RED], [5, 6, RED]
        ]],
        ["vertical line", [
            [5, 0, BLUE], [5, 1, BLUE], [5, 2, BLUE],
            [5, 6, RED], [4, 6, RED], [3, 6, RED], [2, 6, RED]
        ]],
        ["down-right diagonal", [
            [5, 0, RED], [5, 1, RED], [5, 3, BLUE], [5, 4, BLUE], [5, 5, BLUE],
            [4, 3, BLUE], [4, 4, BLUE], [3, 3, BLUE],
            [2, 3, RED], [3, 4, RED], [4, 5, RED], [5, 6, RED]
        ]],
        ["up-right diagonal", [
            [5, 0, RED], [4, 1, RED], [3, 2, RED], [2, 3, RED],
            [5, 1, BLUE], [4, 2, BLUE], [5, 2, BLUE],
            [3, 3, BLUE], [4, 3, BLUE], [5, 3, BLUE],
            [5, 4, RED], [5, 6, RED]
        ]]
    ])("detects a win on the %s", (_, pieces) => {
        const content = contentWithPieces(pieces);

        expect(Board._isValidBoardContent(content)).toBe(true);
        expect(new Board(content).getWinner()).toBe(RED);
    });
});

describe("Board content validation", () => {
    it("accepts empty and valid full board content", () => {
        expect(Board._isValidBoardContent(emptyContent())).toBe(true);
        expect(Board._isValidBoardContent(fullContent())).toBe(true);
    });

    it("rejects content with invalid dimensions", () => {
        const shortRowContent = emptyContent();
        shortRowContent[0].pop();

        expect(Board._isValidBoardContent(undefined)).toBe(false);
        expect(Board._isValidBoardContent(null)).toBe(false);
        expect(Board._isValidBoardContent([])).toBe(false);
        expect(Board._isValidBoardContent(shortRowContent)).toBe(false);
    });

    it("rejects unknown player values", () => {
        const content = emptyContent();
        content[Board.HEIGHT - 1][0] = "green";

        expect(Board._isValidBoardContent(content)).toBe(false);
    });

    it("rejects pieces floating above an empty cell", () => {
        const content = emptyContent();
        content[Board.HEIGHT - 2][0] = RED;

        expect(Board._isValidBoardContent(content)).toBe(false);
    });

    it("rejects boards with an invalid player-count difference", () => {
        const content = emptyContent();
        content[Board.HEIGHT - 1][0] = RED;
        content[Board.HEIGHT - 1][1] = RED;

        expect(Board._isValidBoardContent(content)).toBe(false);
    });

    it("replaces invalid constructor content with an empty board", () => {
        const content = emptyContent();
        content[Board.HEIGHT - 2][0] = RED;
        const board = new Board(content);

        expect(board.isEmpty()).toBe(true);
    });
});