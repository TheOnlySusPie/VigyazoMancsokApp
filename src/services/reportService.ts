import { addDoc, collection, serverTimestamp } from "firebase/firestore"
import { signInAnonymously } from "firebase/auth"
import { auth, db } from "../lib/firebase"
import type { AnimalReport } from "../interfaces/reports"

export type CreateReportInput = Omit<AnimalReport, "id" | "createdAt" | "createdBy">

export async function createAnimalReport(input: CreateReportInput) {
    if (!input.location) {
        throw new Error("A bejelentéshez szükséges megadni a kordinátákat");
    }

    await auth.authStateReady()
    const user = auth.currentUser ?? (await signInAnonymously(auth)).user

    // Az addDoc szerver-visszajelzésre vár, ezért időkorláttal védjük a UI-t a végtelen várakozástól.
    const timeout = new Promise<never>((_, reject) => {
        setTimeout(
            () => reject(new Error("Időtúllépés: ellenőrizd, hogy a Firestore adatbázis létre van hozva és a szabályok engedik az írást.")),
            15000,
        )
    })

    const reportReference = await Promise.race([
        addDoc(collection(db, 'reports'), {
            petType: input.petType,
            status: input.status,
            description: input.description.trim(),
            photoUrl: input.photoUrl,
            location: input.location,
            createdAt: serverTimestamp(),
            createdBy: user.uid,
        }),
        timeout,
    ])

    return reportReference.id;
}