export interface IAnimalReport {
    id?: string,
    petType: 'dog' | 'cat' | 'other',
    status: 'healthy' | 'injured' | 'danger'
    description: string
    photoUrl: string | null
    location: {
        latitude: number
        longitude: number
    }
    createdAt: unknown
    createdBy: string | null
}

export type AnimalReport = IAnimalReport;