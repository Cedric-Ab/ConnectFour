import React from "react";
import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {App} from "./app";

jest.mock("./boardDisplay", () => ({BoardDisplay: () => null}));
jest.mock("./stateDisplay", () => ({StateDisplay: () => null}));

describe("StorageState", () => {
    const originalFetch = global.fetch;

    beforeEach(() => {
        window.localStorage.clear();
        global.fetch = jest.fn().mockImplementation((url, request) =>
            request.method === "GET"
                ? Promise.resolve({
                    ok: false,
                    status: 404,
                    statusText: "Not Found",
                    headers: {get: () => "application/json; charset=utf-8"}
                })
                : Promise.resolve({ok: true, status: 200})
        );
    });

    afterEach(() => {
        window.localStorage.clear();
        if (originalFetch === undefined) {
            delete global.fetch;
        } else {
            global.fetch = originalFetch;
        }
    });

    it("checks both stores on startup and enables each load action after its own successful save", async () => {
        render(React.createElement(App));

        await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
        expect(global.fetch.mock.calls.map(([, request]) => request.method)).toEqual(["GET"]);
        await waitFor(() => expect(screen.getByRole("button", {name: "Save Server"}).disabled).toBe(false));
        expect(screen.getByRole("button", {name: "Load Local"}).disabled).toBe(true);
        expect(screen.getByRole("button", {name: "Load Server"}).disabled).toBe(true);

        fireEvent.click(screen.getByRole("button", {name: "Save Local"}));
        await waitFor(() => expect(screen.getByRole("button", {name: "Load Local"}).disabled).toBe(false));
        expect(screen.getByRole("button", {name: "Load Server"}).disabled).toBe(true);

        fireEvent.click(screen.getByRole("button", {name: "Save Server"}));
        await waitFor(() => expect(screen.getByRole("button", {name: "Load Server"}).disabled).toBe(false));
    });
});