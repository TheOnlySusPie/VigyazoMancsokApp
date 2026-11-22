import { afterEach, describe, expect, it, vi } from "vitest";
import type { CreateReportInput } from "./reportService";

const firestoreMocks = vi.hoisted(() => ({
    addDoc: vi.fn(),
    collection: vi.fn(() => "reports-collection"),
    serverTimestamp: vi.fn(() => "server-timestamp"),
}));

vi.mock("firebase/firestore", () => firestoreMocks);
vi.mock("../lib/firebase", () => ({ db: "test-db" }));

import { createAnimalReport } from "./reportService";

const validInput: CreateReportInput = {
    petType: "dog",
    status: "healthy",
    description: "  Friendly dog  ",
    photoUrl: "https://example.test/dog.jpg",
    location: {
        latitude: 47.4979,
        longitude: 19.0402,
    },
};

afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
});

describe("createAnimalReport", () => {
    it("rejects a report without coordinates", async () => {
        const input = { ...validInput, location: undefined } as unknown as CreateReportInput;

        await expect(createAnimalReport(input)).rejects.toThrow(
            "A bejelentéshez szükséges megadni a kordinátákat",
        );
        expect(firestoreMocks.addDoc).not.toHaveBeenCalled();
    });

    it("writes a normalized report and returns its document id", async () => {
        firestoreMocks.addDoc.mockResolvedValue({ id: "report-123" });

        await expect(createAnimalReport(validInput)).resolves.toBe("report-123");

        expect(firestoreMocks.collection).toHaveBeenCalledWith("test-db", "reports");
        expect(firestoreMocks.addDoc).toHaveBeenCalledWith("reports-collection", {
            petType: "dog",
            status: "healthy",
            description: "Friendly dog",
            photoUrl: "https://example.test/dog.jpg",
            location: validInput.location,
            createdAt: "server-timestamp",
            createdBy: null,
        });
    });

    it("rejects after 15 seconds when Firestore does not respond", async () => {
        vi.useFakeTimers();
        firestoreMocks.addDoc.mockImplementation(() => new Promise(() => undefined));

        const result = createAnimalReport(validInput);
        const expectation = expect(result).rejects.toThrow(
            "Időtúllépés: ellenőrizd, hogy a Firestore adatbázis létre van hozva és a szabályok engedik az írást.",
        );

        await vi.advanceTimersByTimeAsync(15_000);
        await expectation;
    });
});
