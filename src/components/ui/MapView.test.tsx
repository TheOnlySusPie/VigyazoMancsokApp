// @vitest-environment jsdom

import { describe, expect, it } from "vitest";
import type { AnimalReport } from "../../interfaces/reports";
import {
    createReportMarkerElement,
    createReportPopupContent,
} from "./mapReportElements";

function makeReport(overrides: Partial<AnimalReport> = {}): AnimalReport {
    return {
        id: "report-1",
        petType: "dog",
        status: "healthy",
        description: "A friendly dog",
        photoUrl: "https://example.test/dog.jpg",
        location: { latitude: 47.5, longitude: 19 },
        createdAt: null,
        createdBy: null,
        ...overrides,
    };
}

describe("MapView report elements", () => {
    it.each([
        ["dog", "healthy", "Kutya - Jól van"],
        ["cat", "injured", "Macska - Sérült"],
        ["other", "danger", "Egyéb állat - Veszélyben"],
    ] as const)("creates an accessible %s marker", (petType, status, label) => {
        const marker = createReportMarkerElement(makeReport({ petType, status }));

        expect(marker.className).toBe(`report-marker report-marker-${status}`);
        expect(marker.getAttribute("role")).toBe("img");
        expect(marker.getAttribute("aria-label")).toBe(label);
    });

    it("creates popup content from report details", () => {
        const popup = createReportPopupContent(makeReport());

        expect(popup.className).toBe("report-popup");
        expect(popup.querySelector("img")?.getAttribute("src")).toBe("https://example.test/dog.jpg");
        expect(popup.querySelector("img")?.getAttribute("alt")).toBe("A bejelentett állat fotója");
        expect(popup.querySelector("strong")?.textContent).toBe("Kutya · Jól van");
        expect(popup.querySelector("p")?.textContent).toBe("A friendly dog");
    });

    it("omits missing optional popup content", () => {
        const popup = createReportPopupContent(makeReport({
            description: "",
            photoUrl: null,
            petType: "cat",
            status: "injured",
        }));

        expect(popup.querySelector("img")).toBeNull();
        expect(popup.querySelector("p")).toBeNull();
        expect(popup.querySelector("strong")?.textContent).toBe("Macska · Sérült");
    });
});
