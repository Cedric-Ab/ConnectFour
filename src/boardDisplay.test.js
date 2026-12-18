import React from "react";
import {fireEvent, render, waitFor} from "@testing-library/react";
import {BoardDisplay} from "./boardDisplay";
import {Board} from "./board";

const TestBoard = () => {
    const [board, setBoard] = React.useState(new Board());
    const model = {
        get: board.get.bind(board),
        getCurrentPlayer: board.getCurrentPlayer.bind(board),
        getFirstEmptyFieldInCol: board.getFirstEmptyFieldInCol.bind(board),
        set: (row, col, value) => setBoard(current => current.with(row, col, value))
    };

    return React.createElement(BoardDisplay, {board: model});
};

const firePointer = (element, type, pointerType = "touch") => {
    const event = new Event(type, {bubbles: true});
    Object.defineProperties(event, {
        pointerId: {value: 1},
        pointerType: {value: pointerType},
        clientX: {value: 0},
        clientY: {value: 0}
    });
    fireEvent(element, event);
};

describe("BoardDisplay touch input", () => {
    it("does not play a second move when the synthesized click arrives after the touch", async () => {
        const {container} = render(React.createElement(TestBoard));
        const bottomLeftPiece = container.querySelector("tbody tr:last-child td:first-child .piece");

        firePointer(bottomLeftPiece, "pointerdown");
        firePointer(bottomLeftPiece, "pointerup");
        await waitFor(() => expect(bottomLeftPiece.dataset.state).toBe("r"));
        await new Promise(resolve => window.setTimeout(resolve, 10));
        fireEvent.click(bottomLeftPiece);

        expect(container.querySelectorAll('.piece[data-state="r"]')).toHaveLength(1);
        expect(container.querySelectorAll('.piece[data-state="b"]')).toHaveLength(0);
    });

    it("allows a new mouse click after a touch with no synthesized click", async () => {
        const {container} = render(React.createElement(TestBoard));
        const firstColumnPiece = container.querySelector("tbody tr:last-child td:first-child .piece");
        const secondColumnPiece = container.querySelector("tbody tr:last-child td:nth-child(2) .piece");

        firePointer(firstColumnPiece, "pointerdown");
        firePointer(firstColumnPiece, "pointerup");
        await waitFor(() => expect(firstColumnPiece.dataset.state).toBe("r"));

        firePointer(secondColumnPiece, "pointerdown", "mouse");
        fireEvent.click(secondColumnPiece);

        expect(container.querySelectorAll('.piece[data-state="r"]')).toHaveLength(1);
        expect(container.querySelectorAll('.piece[data-state="b"]')).toHaveLength(1);
    });
});