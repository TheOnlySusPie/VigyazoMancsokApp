import { beforeEach, describe, expect, it, vi } from "vitest";

const firestoreMocks = vi.hoisted(() => ({
    collection: vi.fn(() => "reports-collection"),
    getDocs: vi.fn(),
    query: vi.fn(() => "reports-query"),
    where: vi.fn((...args: unknown[]) => args),
}));

vi.mock("firebase/firestore", () => firestoreMocks);
vi.mock("../lib/firebase", () => ({ db: "test-db" }));

import { retriveReports } from "./retriveService";

beforeEach(() => {
    vi.clearAllMocks();
});

describe("retriveReports", () => {
    it("queries the latitude band and filters reports outside the longitude band", async () => {
        const nearby = {
            petType: "cat",
            status: "injured",
            description: "Needs help",
            photoUrl: null,
            location: { latitude: 47.55, longitude: 19.08 },
            createdAt: null,
            createdBy: null,
        };
        const tooFarEast = {
            ...nearby,
            location: { latitude: 47.55, longitude: 19.30 },
        };

        firestoreMocks.getDocs.mockResolvedValue({
            docs: [
                { id: "nearby", data: () => nearby },
                { id: "far", data: () => tooFarEast },
            ],
        });

        const reports = await retriveReports({ latitude: 47.5, longitude: 19 }, 10);

        expect(firestoreMocks.query).toHaveBeenCalledWith(
            "reports-collection",
            [
                "location.latitude",
                ">=",
                expect.closeTo(47.4102, 4),
            ],
            [
                "location.latitude",
                "<=",
                expect.closeTo(47.5898, 4),
            ],
        );
        expect(firestoreMocks.getDocs).toHaveBeenCalledWith("reports-query");
        expect(reports).toEqual([{ id: "nearby", ...nearby }]);
    });

    it("returns an empty list when no reports match", async () => {
        firestoreMocks.getDocs.mockResolvedValue({ docs: [] });

        await expect(
            retriveReports({ latitude: 0, longitude: 0 }, 5),
        ).resolves.toEqual([]);
    });
});
