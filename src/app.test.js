import React from "react";
import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {App} from "./app";

jest.mock("./boardDisplay", () => ({BoardDisplay: () => null}));
jest.mock("./stateDisplay", () => ({StateDisplay: () => null}));

describe("StorageState", () => {
    const originalFetch = global.fetch;
    const originalApiBaseUrl = process.env.REACT_APP_API_BASE_URL;

    beforeEach(() => {
        window.localStorage.clear();
        process.env.REACT_APP_API_BASE_URL = "https://api.example.test";
        global.fetch = jest.fn().mockImplementation((url, request) =>
            url.includes("/api/health")
                ? Promise.resolve({ok: true, status: 200})
                : request.method === "GET"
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
        if (originalApiBaseUrl === undefined) {
            delete process.env.REACT_APP_API_BASE_URL;
        } else {
            process.env.REACT_APP_API_BASE_URL = originalApiBaseUrl;
        }
        if (originalFetch === undefined) {
            delete global.fetch;
        } else {
            global.fetch = originalFetch;
        }
    });

    it("checks both stores on startup and enables each load action after its own successful save", async () => {
        render(React.createElement(App));

        await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
        expect(global.fetch.mock.calls.map(([, request]) => request.method)).toEqual(["GET", "GET"]);
        expect(global.fetch.mock.calls[0][0]).toContain("/api/health");
        await waitFor(() => expect(screen.getByRole("button", {name: "Save Server"}).disabled).toBe(false));
        expect(screen.getByRole("button", {name: "Load Local"}).disabled).toBe(true);
        expect(screen.getByRole("button", {name: "Load Server"}).disabled).toBe(true);

        fireEvent.click(screen.getByRole("button", {name: "Save Local"}));
        await waitFor(() => expect(screen.getByRole("button", {name: "Load Local"}).disabled).toBe(false));
        expect(screen.getByRole("button", {name: "Load Server"}).disabled).toBe(true);

        fireEvent.click(screen.getByRole("button", {name: "Save Server"}));
        await waitFor(() => expect(screen.getByRole("button", {name: "Load Server"}).disabled).toBe(false));
    });

    it("keeps server storage unavailable when no API URL is configured", async () => {
        delete process.env.REACT_APP_API_BASE_URL;
        render(React.createElement(App));

        expect((await screen.findByRole("status")).textContent).toContain("Server storage is unavailable");
        expect(screen.getByRole("button", {name: "Save Server"}).disabled).toBe(true);
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it("disables server storage when its startup health check fails", async () => {
        global.fetch.mockResolvedValue({
            ok: false,
            status: 404,
            statusText: "Not Found",
            headers: {get: () => "application/json; charset=utf-8"}
        });
        render(React.createElement(App));

        expect((await screen.findByRole("status")).textContent).toContain("Server storage is unavailable");
        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(global.fetch.mock.calls[0][0]).toContain("/api/health");
        expect(screen.getByRole("button", {name: "Save Server"}).disabled).toBe(true);
    });

    it("shows a failed server save instead of leaving an unhandled promise rejection", async () => {
        global.fetch = jest.fn().mockImplementation((url, request) =>
            url.includes("/api/health")
                ? Promise.resolve({ok: true, status: 200})
                : request.method === "GET"
                ? Promise.resolve({
                    ok: false,
                    status: 404,
                    statusText: "Not Found",
                    headers: {get: () => "application/json; charset=utf-8"}
                })
                : Promise.resolve({ok: false, status: 405, statusText: "Method Not Allowed"})
        );
        render(React.createElement(App));

        const saveServerButton = await screen.findByRole("button", {name: "Save Server"});
        await waitFor(() => expect(saveServerButton.disabled).toBe(false));
        fireEvent.click(saveServerButton);

        expect((await screen.findByRole("alert")).textContent).toContain("405 Method Not Allowed");
        expect(saveServerButton.disabled).toBe(true);
    });
});