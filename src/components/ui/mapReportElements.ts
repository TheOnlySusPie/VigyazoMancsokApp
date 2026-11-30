import type { AnimalReport } from "../../interfaces/reports";

const PET_LABELS: Record<AnimalReport['petType'], string> = {
    dog: 'Kutya',
    cat: 'Macska',
    other: 'Egyéb állat',
};

const STATUS_LABELS: Record<AnimalReport['status'], string> = {
    healthy: 'Jól van',
    injured: 'Sérült',
    danger: 'Veszélyben',
};

export function createReportMarkerElement(report: AnimalReport): HTMLElement {
    const element = document.createElement('div');
    element.className = `report-marker report-marker-${report.status}`;
    element.setAttribute('role', 'img');
    element.setAttribute('aria-label', `${PET_LABELS[report.petType]} - ${STATUS_LABELS[report.status]}`);
    return element;
}

export function createReportPopupContent(report: AnimalReport): HTMLElement {
    const container = document.createElement('div');
    container.className = 'report-popup';

    if (report.photoUrl) {
        const image = document.createElement('img');
        image.src = report.photoUrl;
        image.alt = 'A bejelentett állat fotója';
        container.appendChild(image);
    }

    const title = document.createElement('strong');
    title.textContent = `${PET_LABELS[report.petType]} · ${STATUS_LABELS[report.status]}`;
    container.appendChild(title);

    if (report.description) {
        const description = document.createElement('p');
        description.textContent = report.description;
        container.appendChild(description);
    }

    return container;
}
