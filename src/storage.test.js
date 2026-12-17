import {Persistance} from "./storage";

describe("ServerStorageHandler", () => {
    const originalFetch = global.fetch;
    const originalApiBaseUrl = process.env.REACT_APP_API_BASE_URL;

    beforeEach(() => {
        process.env.REACT_APP_API_BASE_URL = "https://api.example.test";
        global.fetch = jest.fn().mockResolvedValue({ok: true});
    });

    afterEach(() => {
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

    it("uses PUT when saving to the server", async () => {
        const value = {board: "state"};

        await new Persistance().server.save("board", value);

        expect(global.fetch).toHaveBeenCalledWith(
            expect.stringContaining("https://api.example.test/api/data/board?api-key=c4game"),
            expect.objectContaining({
                method: "PUT",
                body: JSON.stringify(value)
            })
        );
    });

    it("rejects server requests when no API URL is configured", async () => {
        delete process.env.REACT_APP_API_BASE_URL;

        await expect(new Persistance().server.has("board"))
            .rejects.toThrow("Server API URL is not configured");
        expect(global.fetch).not.toHaveBeenCalled();
    });

    it("reports whether a server board exists", async () => {
        global.fetch.mockResolvedValueOnce({ok: true, status: 200});

        await expect(new Persistance().server.has("board")).resolves.toBe(true);

        global.fetch.mockResolvedValueOnce({
            ok: false,
            status: 404,
            headers: {get: () => "application/json; charset=utf-8"}
        });
        await expect(new Persistance().server.has("board")).resolves.toBe(false);
    });

    it("rejects an HTML 404 response from a static host without an API", async () => {
        global.fetch.mockResolvedValueOnce({
            ok: false,
            status: 404,
            headers: {get: () => "text/html; charset=utf-8"}
        });

        await expect(new Persistance().server.has("board")).rejects.toThrow("Server API is unavailable");
    });

    it("rejects server presence checks for HTTP and network errors", async () => {
        global.fetch.mockResolvedValueOnce({ok: false, status: 500, statusText: "Server Error"});
        await expect(new Persistance().server.has("board")).rejects.toThrow("500 Server Error");

        global.fetch.mockRejectedValueOnce(new Error("Network error"));
        await expect(new Persistance().server.has("board")).rejects.toThrow("Network error");
    });
});

describe("LocalStorageHandler", () => {
    it("reports whether a local board exists", async () => {
        const storage = {getItem: jest.fn().mockReturnValue(JSON.stringify({board: "state"}))};
        const persistance = new Persistance(undefined, undefined, storage);

        await expect(persistance.local.has("board")).resolves.toBe(true);

        storage.getItem.mockReturnValueOnce(null);
        await expect(persistance.local.has("board")).resolves.toBe(false);
    });

    it("rejects local presence checks when storage is unavailable", async () => {
        const storage = {getItem: jest.fn(() => { throw new Error("Storage error"); })};

        await expect(new Persistance(undefined, undefined, storage).local.has("board"))
            .rejects.toThrow("Storage is unavailable");
    });
});