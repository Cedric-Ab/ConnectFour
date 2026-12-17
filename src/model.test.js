import React from "react";
import {render, screen} from "@testing-library/react";
import {Board} from "./board";
import {ControlBar} from "./controlBar";
import {Model} from "./model";
import {BLUE, RED} from "./player";

const createHarness = (initialBoard = new Board()) => {
    let board = initialBoard;
    const undo = [];
    const redo = [];
    const persistance = {
        local: {load: jest.fn(), save: jest.fn().mockResolvedValue()},
        server: {load: jest.fn(), save: jest.fn().mockResolvedValue()}
    };

    return {
        get board() {
            return board;
        },
        persistance,
        model: (availability = {local: "checking", server: "checking"}, onSuccessfulSave = () => {}, onServerSaveError = () => {}) =>
            new Model(board, newBoard => board = newBoard, persistance, undo, redo, availability, onSuccessfulSave, onServerSaveError)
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

    it("enables each load action only when its own storage is available", () => {
        const localAvailable = createHarness().model({local: "available", server: "empty"});
        expect(localAvailable.loadLocal.isEnabled()).toBe(true);
        expect(localAvailable.loadServer.isEnabled()).toBe(false);

        const serverAvailable = createHarness().model({local: "empty", server: "available"});
        expect(serverAvailable.loadLocal.isEnabled()).toBe(false);
        expect(serverAvailable.loadServer.isEnabled()).toBe(true);
    });

    it("keeps load actions disabled while availability is checking or has errored", () => {
        const model = createHarness().model({local: "checking", server: "error"});

        expect(model.loadLocal.isEnabled()).toBe(false);
        expect(model.loadServer.isEnabled()).toBe(false);
    });

    it("enables server save only when the server is reachable", () => {
        const checking = createHarness().model({local: "empty", server: "checking"});
        const unreachable = createHarness().model({local: "empty", server: "error"});
        const reachableAndEmpty = createHarness().model({local: "empty", server: "empty"});

        expect(checking.saveServer.isEnabled()).toBe(false);
        expect(unreachable.saveServer.isEnabled()).toBe(false);
        expect(reachableAndEmpty.saveServer.isEnabled()).toBe(true);
    });

    it("notifies storage state after a successful save to the matching store", async () => {
        const onSuccessfulSave = jest.fn();
        const model = createHarness().model({local: "empty", server: "empty"}, onSuccessfulSave);

        await model.saveLocal.action();
        await model.saveServer.action();

        expect(onSuccessfulSave).toHaveBeenNthCalledWith(1, "local");
        expect(onSuccessfulSave).toHaveBeenNthCalledWith(2, "server");
    });

    it("reports a failed server save so its availability can be disabled", async () => {
        const harness = createHarness();
        const availability = {local: "empty", server: "empty"};
        const onServerSaveError = jest.fn(() => availability.server = "error");
        harness.persistance.server.save.mockRejectedValue(new Error("Network error"));
        const model = harness.model(availability, () => {}, onServerSaveError);

        expect(model.saveServer.isEnabled()).toBe(true);

        await expect(model.saveServer.action()).rejects.toThrow("Network error");

        expect(onServerSaveError).toHaveBeenCalledWith(expect.any(Error));
        expect(model.saveServer.isEnabled()).toBe(false);
    });

    it("renders unavailable load actions as disabled buttons", () => {
        const model = createHarness().model({local: "empty", server: "available"});

        render(React.createElement(ControlBar, {model}));

        expect(screen.getByRole("button", {name: "Load Local"}).disabled).toBe(true);
        expect(screen.getByRole("button", {name: "Load Server"}).disabled).toBe(false);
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