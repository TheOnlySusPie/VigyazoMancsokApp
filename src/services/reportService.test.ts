import { afterEach, describe, expect, it, vi } from "vitest";
import type { CreateReportInput } from "./reportService";

const firestoreMocks = vi.hoisted(() => ({
    addDoc: vi.fn(),
    collection: vi.fn(() => "reports-collection"),
    serverTimestamp: vi.fn(() => "server-timestamp"),
}));

const authMocks = vi.hoisted(() => ({
    auth: { authStateReady: vi.fn(), currentUser: null as { uid: string } | null },
    signInAnonymously: vi.fn(),
}));

vi.mock("firebase/firestore", () => firestoreMocks);
vi.mock("firebase/auth", () => ({ signInAnonymously: authMocks.signInAnonymously }));
vi.mock("../lib/firebase", () => ({ auth: authMocks.auth, db: "test-db" }));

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
    authMocks.auth.currentUser = null;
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
        authMocks.signInAnonymously.mockResolvedValue({ user: { uid: "anonymous-user" } });

        await expect(createAnimalReport(validInput)).resolves.toBe("report-123");

        expect(firestoreMocks.collection).toHaveBeenCalledWith("test-db", "reports");
        expect(firestoreMocks.addDoc).toHaveBeenCalledWith("reports-collection", {
            petType: "dog",
            status: "healthy",
            description: "Friendly dog",
            photoUrl: "https://example.test/dog.jpg",
            location: validInput.location,
            createdAt: "server-timestamp",
            createdBy: "anonymous-user",
        });
        expect(authMocks.signInAnonymously).toHaveBeenCalledWith(authMocks.auth);
    });

    it("uses an existing authenticated user", async () => {
        authMocks.auth.currentUser = { uid: "existing-user" };
        firestoreMocks.addDoc.mockResolvedValue({ id: "report-123" });

        await createAnimalReport(validInput);

        expect(authMocks.signInAnonymously).not.toHaveBeenCalled();
        expect(firestoreMocks.addDoc).toHaveBeenCalledWith(
            "reports-collection",
            expect.objectContaining({ createdBy: "existing-user" }),
        );
    });

    it("does not write a report when anonymous sign-in fails", async () => {
        authMocks.signInAnonymously.mockRejectedValue(new Error("Sign-in failed"));

        await expect(createAnimalReport(validInput)).rejects.toThrow("Sign-in failed");
        expect(firestoreMocks.addDoc).not.toHaveBeenCalled();
    });

    it("rejects after 15 seconds when Firestore does not respond", async () => {
        vi.useFakeTimers();
        authMocks.auth.currentUser = { uid: "existing-user" };
        firestoreMocks.addDoc.mockImplementation(() => new Promise(() => undefined));

        const result = createAnimalReport(validInput);
        const expectation = expect(result).rejects.toThrow(
            "Időtúllépés: ellenőrizd, hogy a Firestore adatbázis létre van hozva és a szabályok engedik az írást.",
        );

        await vi.advanceTimersByTimeAsync(15_000);
        await expectation;
    });
});
