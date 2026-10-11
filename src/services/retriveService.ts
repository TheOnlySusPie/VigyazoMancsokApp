import { db } from "../lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import type { AnimalReport } from "../interfaces/reports";

const KM_PER_DEGREE = 111.32;

export async function retriveReports(
    cords: { longitude: number, latitude: number },
    distKm: number,
): Promise<AnimalReport[]> {
    const latDelta = distKm / KM_PER_DEGREE;
    const lonDelta = distKm / (KM_PER_DEGREE * Math.max(Math.cos((cords.latitude * Math.PI) / 180), 0.01));

    const q = query(
        collection(db, "reports"),
        where("location.latitude", ">=", cords.latitude - latDelta),
        where("location.latitude", "<=", cords.latitude + latDelta),
    );

    const snapshot = await getDocs(q);

    return snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }) as AnimalReport)
        .filter((report) => Math.abs(report.location.longitude - cords.longitude) <= lonDelta);
}

