# Vigyázó Mancsok — UML-diagramok

Ez a dokumentum a `VigyazoMancsokApp` TypeScript/React forráskódja alapján készült UML-diagramokat tartalmazza. Mivel a kódbázis ES `class` deklarációk helyett TypeScript interfészeket, típusaliasokat, funkcionális React-komponenseket, egyedi hookokat és szolgáltatásmodulokat használ, az egyes elemeket UML sztereotípiák (`<<interface>>`, `<<type>>`, `<<component>>`, `<<hook>>`, `<<module>>`) jelölik pontosan.

> [!NOTE]
> A forrásfájlok több helyen beágyazott koordináta-objektumtípust (`{ latitude: number; longitude: number }`) használnak; az alábbi osztálydiagramokban ezeket az olvashatóság érdekében a `Coordinates` struktúra reprezentálja. Megjegyzendő továbbá, hogy a `src/services/retriveService.ts` és a `retriveReports` név a kódbázisban szereplő pontos írásmódot követi.

---

## 1. Tartományi interfészek, típusok és szolgáltatások (Osztálydiagram)

Bemutatja a bejelentések alapmodelljét ([reports.ts](../../src/interfaces/reports.ts)), a Firebase-konfigurációt ([firebase.ts](../../src/lib/firebase.ts)), az adatszolgáltatásokat ([reportService.ts](../../src/services/reportService.ts), [retriveService.ts](../../src/services/retriveService.ts)), valamint a térképes DOM-segédfüggvényeket ([mapReportElements.ts](../../src/components/ui/mapReportElements.ts)).

```mermaid
classDiagram
    direction TB

    class IAnimalReport {
        <<interface>>
        +id?: string
        +petType: "dog" | "cat" | "other"
        +status: "healthy" | "injured" | "danger"
        +description: string
        +photoUrl: string | null
        +location: Coordinates
        +createdAt: unknown
        +createdBy: string | null
    }

    class Coordinates {
        <<beágyazott objektumtípus>>
        +latitude: number
        +longitude: number
    }

    class AnimalReport {
        <<type alias>>
    }

    class CreateReportInput {
        <<type>>
        +petType: "dog" | "cat" | "other"
        +status: "healthy" | "injured" | "danger"
        +description: string
        +photoUrl: string | null
        +location: Coordinates
    }

    class firebase {
        <<module>>
        -firebaseConfig: FirebaseOptions
        -firebaseApp: FirebaseApp
        +auth: Auth
        +db: Firestore
        +storage: FirebaseStorage
    }

    class reportService {
        <<module>>
        +createAnimalReport(input: CreateReportInput) Promise~string~
    }

    class retriveService {
        <<module>>
        -KM_PER_DEGREE: number = 111.32
        +retriveReports(cords: Coordinates, distKm: number) Promise~AnimalReport[]~
    }

    class mapReportElements {
        <<module>>
        -PET_LABELS: Record~PetType,string~
        -STATUS_LABELS: Record~PetStatus,string~
        +createReportMarkerElement(report: AnimalReport) HTMLElement
        +createReportPopupContent(report: AnimalReport) HTMLElement
    }

    IAnimalReport *-- Coordinates : location
    IAnimalReport <.. AnimalReport : aliasza
    AnimalReport <.. CreateReportInput : elhagyja az id, createdAt, createdBy mezőket
    reportService ..> CreateReportInput : fogadja
    reportService ..> firebase : használja (auth, db)
    retriveService ..> AnimalReport : visszaadja
    retriveService ..> firebase : lekérdezi (db)
    mapReportElements ..> AnimalReport : megjeleníti
```

---

## 2. React-komponensek, props-interfészek és hookok (Osztálydiagram)

Ábrázolja az összes funkcionális React-komponenst, a hozzájuk tartozó TypeScript props-interfészeket, a React HTML-attribútum interfészekből való öröklődést, valamint az egyedi PWA- és hálózati hookokat.

```mermaid
classDiagram
    direction TB

    class Page {
        <<type>>
        "map" | "report" | "settings" | "profile"
    }

    class PetType {
        <<type>>
        "dog" | "cat" | "other"
    }

    class PetStatus {
        <<type>>
        "healthy" | "injured" | "danger"
    }

    class App {
        <<component>>
        -userLocation: Coordinates | null
        -locationError: string | null
        -locationRequest: number
        -activePage: Page
        +App() JSX.Element
    }

    class ReloadPrompt {
        <<component>>
        -offlineReady: boolean
        -needRefresh: boolean
        -updateServiceWorker(reloadPage?: boolean) Promise~void~
        -close() void
        +ReloadPrompt() JSX.Element | null
    }

    class MapViewProps {
        <<interface>>
        +userLocation: Coordinates
    }

    class MapView {
        <<component>>
        -REPORT_RADIUS_KM: number = 10
        -mapContainer: RefObject~HTMLDivElement~
        -map: RefObject~maplibregl.Map~
        -userMarker: RefObject~maplibregl.Marker~
        +MapView(props: MapViewProps) JSX.Element
    }

    class ReportPageProps {
        <<interface>>
        +userLocation: Coordinates | null
        +onSubmitted() void
    }

    class ReportPage {
        <<component>>
        -location: Coordinates | null
        -photo: string | null
        -petType: PetType
        -status: PetStatus
        -description: string
        -isSubmitting: boolean
        -submitError: string | null
        -handleSubmit(event: SubmitEvent) Promise~void~
        +ReportPage(props: ReportPageProps) JSX.Element
    }

    class ReportPhotoCardProps {
        <<interface>>
        +image: string | null
        +onImageChange(image: string | null) void
    }

    class ReportPhotoCard {
        <<component>>
        -MAX_IMAGE_SIZE: number = 800
        -inputRef: RefObject~HTMLInputElement~
        -resizeImage(file: File) Promise~string~
        -handleImageChange(event: ChangeEvent) void
        +ReportPhotoCard(props: ReportPhotoCardProps) JSX.Element
    }

    class ReportLocationCardProps {
        <<interface>>
        +location: Coordinates | null
        +onEdit() void
    }

    class ReportLocationCard {
        <<component>>
        +ReportLocationCard(props: ReportLocationCardProps) JSX.Element
    }

    class ReportChoice~T~ {
        <<interface>>
        +value: T
        +label: string
        +icon?: ReactNode
    }

    class ReportChoiceGroupProps~T~ {
        <<interface>>
        +title: string
        +name: string
        +value: T
        +choices: ReportChoice~T~[]
        +onChange(value: T) void
        +tone?: "pet" | "status"
    }

    class ReportChoiceGroup~T~ {
        <<component>>
        +ReportChoiceGroup(props: ReportChoiceGroupProps~T~) JSX.Element
    }

    App --> Page : activePage
    App *-- MapView : térkép nézetben rendereli
    App *-- ReportPage : bejelentés nézetben rendereli
    App *-- ReloadPrompt : rendereli
    MapView ..> MapViewProps : fogadja
    ReportPage ..> ReportPageProps : fogadja
    ReportPage --> PetType : petType
    ReportPage --> PetStatus : status
    ReportPage *-- ReportPhotoCard : rendereli
    ReportPage *-- ReportLocationCard : rendereli
    ReportPage *-- ReportChoiceGroup : rendereli
    ReportPhotoCard ..> ReportPhotoCardProps : fogadja
    ReportLocationCard ..> ReportLocationCardProps : fogadja
    ReportChoiceGroup ..> ReportChoiceGroupProps : fogadja
    ReportChoiceGroupProps *-- ReportChoice : choices
```

### Újrafelhasználható UI-elemek és hookok

```mermaid
classDiagram
    direction TB

    class ButtonHTMLAttributes {
        <<React interfész>>
    }

    class HTMLAttributes_Div {
        <<React HTMLAttributes~HTMLDivElement~>>
    }

    class Event {
        <<DOM interfész>>
    }

    class ButtonProps {
        <<interface>>
        +variant?: "primary" | "secondary" | "outline" | "ghost" | "danger"
        +size?: "sm" | "md" | "lg"
        +children: ReactNode
    }

    class Button {
        <<component>>
        +Button(props: ButtonProps) JSX.Element
    }

    class CardProps {
        <<interface>>
        +children: ReactNode
    }

    class CardModule {
        <<components>>
        +Card(props: CardProps) JSX.Element
        +CardHeader(props: HTMLAttributes~HTMLDivElement~) JSX.Element
        +CardTitle(props: HTMLAttributes~HTMLHeadingElement~) JSX.Element
        +CardDescription(props: HTMLAttributes~HTMLParagraphElement~) JSX.Element
        +CardContent(props: HTMLAttributes~HTMLDivElement~) JSX.Element
    }

    class NavbarProps {
        <<interface>>
        +isOnline: boolean
        +canInstall: boolean
        +isInstalled: boolean
        +onInstall() void
        +activeTab?: string
        +onTabChange?(tab: string) void
    }

    class Navbar {
        <<component>>
        -mobileMenuOpen: boolean
        +Navbar(props: NavbarProps) JSX.Element
    }

    class CameraCardProps {
        <<interface>>
        +onImageChange?(image: string | null) void
    }

    class CameraCard {
        <<component>>
        -cameraInputRef: RefObject~HTMLInputElement~
        -capturedImage: string | null
        -cameraError: string | null
        +CameraCard(props: CameraCardProps) JSX.Element
    }

    class GpsCardProps {
        <<interface>>
        +userLocation: Coordinates | null
        +locationError: string | null
        +onRetry() void
    }

    class GpsCard {
        <<component>>
        +GpsCard(props: GpsCardProps) JSX.Element
    }

    class BeforeInstallPromptEvent {
        <<interface>>
        +prompt() Promise~void~
        +userChoice: Promise~InstallOutcome~
    }

    class usePWAInstall {
        <<hook>>
        -installPrompt: BeforeInstallPromptEvent | null
        -isInstalled: boolean
        +canInstall: boolean
        +promptToInstall() Promise~void~
    }

    class useNetworkStatus {
        <<hook>>
        -isOnline: boolean
        +useNetworkStatus() boolean
    }

    ButtonHTMLAttributes <|-- ButtonProps
    HTMLAttributes_Div <|-- CardProps
    Event <|-- BeforeInstallPromptEvent

    Button ..> ButtonProps : fogadja
    CardModule ..> CardProps : fogadja
    Navbar ..> NavbarProps : fogadja
    Navbar ..> Button : használja
    CameraCard ..> CameraCardProps : fogadja
    CameraCard ..> Button : használja
    CameraCard ..> CardModule : használja (Card, CardContent, CardTitle)
    GpsCard ..> GpsCardProps : fogadja
    GpsCard ..> CardModule : használja (Card, CardContent, CardTitle)
    usePWAInstall ..> BeforeInstallPromptEvent : figyeli
```

---

## 3. Modulok közötti függőségek (Architektúra folyamatábra)

Megmutatja, hogyan kapcsolódnak egymáshoz a belépési pontok, a UI-komponensek, a szolgáltatások és a külső könyvtárak. A szaggatott nyilak olyan, a `src/` könyvtárban meglévő újrafelhasználható UI- és hook-modulokat jelölnek, amelyeket az `App.tsx` jelenleg közvetlenül nem importál.

```mermaid
flowchart LR
    Main["main.tsx"] --> App["App.tsx"]

    App --> MapView["ui/MapView.tsx"]
    App --> ReportPage["report/ReportPage.tsx"]
    App --> ReloadPrompt["ReloadPrompt.tsx"]

    MapView --> RetriveService["services/retriveService.ts"]
    MapView --> MapElems["ui/mapReportElements.ts"]
    MapView --> MapLibre["maplibre-gl"]

    ReportPage --> PhotoCard["report/ReportPhotoCard.tsx"]
    ReportPage --> LocationCard["report/ReportLocationCard.tsx"]
    ReportPage --> ChoiceGroup["report/ReportChoiceGroup.tsx"]
    ReportPage --> ReportService["services/reportService.ts"]

    PhotoCard --> Card["ui/Card.tsx"]
    LocationCard --> Card

    ReportService --> Firebase["lib/firebase.ts"]
    RetriveService --> Firebase
    ReportService --> ReportsIface["interfaces/reports.ts"]
    RetriveService --> ReportsIface
    MapElems --> ReportsIface

    subgraph Standalone_UI_And_Hooks["Önálló, újrafelhasználható UI-komponensek és hookok"]
        Navbar["ui/Navbar.tsx"] --> Button["ui/Button.tsx"]
        CameraCard["ui/CameraCard.tsx"] --> Button
        CameraCard --> Card
        GpsCard["ui/GpsCard.tsx"] --> Card
        UseNet["hooks/useNetworkStatus.ts"]
        UsePWA["hooks/usePWAInstall.ts"]
    end

    Navbar -.-> UseNet
    Navbar -.-> UsePWA
```

---

## 4. Fő futásidejű folyamatok (Szekvenciadiagramok)

### 4.1 Állatbejelentés beküldése

```mermaid
sequenceDiagram
    actor User as Felhasználó
    participant RPC as ReportPhotoCard
    participant RLC as ReportLocationCard
    participant RP as ReportPage
    participant RS as reportService
    participant Auth as Firebase Auth
    participant DB as Cloud Firestore

    User->>RPC: Képfájl kiválasztása / fotózás
    RPC->>RPC: resizeImage(file) Canvas-szal (max. 800 px, JPEG 0.7)
    RPC-->>RP: onImageChange(dataUrl)

    opt GPS-koordináták frissítése
        User->>RLC: Kattintás a "Módosít" gombra
        RLC->>RP: onEdit()
        RP->>RP: navigator.geolocation.getCurrentPosition()
    end

    User->>RP: Állat típusa, állapota, leírás megadása és beküldés
    RP->>RS: createAnimalReport(input)
    RS->>Auth: authStateReady()
    alt Nincs bejelentkezett felhasználó (currentUser)
        RS->>Auth: signInAnonymously(auth)
        Auth-->>RS: user (uid)
    end
    RS->>DB: addDoc(collection(db, "reports"), adatok + serverTimestamp)
    Note over RS,DB: 15 000 ms-os időkorláttal versenyeztetve
    DB-->>RS: DocumentReference (id)
    RS-->>RP: reportReference.id
    RP-->>User: onSubmitted() -> visszanavigál a MapView nézetre
```

### 4.2 A térkép és a közeli bejelentések betöltése

```mermaid
sequenceDiagram
    actor User as Felhasználó
    participant App
    participant MV as MapView
    participant ML as MapLibre GL
    participant RS as retriveService
    participant DB as Cloud Firestore
    participant MRE as mapReportElements

    User->>App: Alkalmazás megnyitása
    App->>App: navigator.geolocation.getCurrentPosition()
    App->>MV: MapView(userLocation) renderelése

    MV->>ML: new maplibregl.Map(...)
    ML-->>MV: "load" esemény
    MV->>ML: "openfreemap" vektorforrás és "3d-buildings" réteg hozzáadása
    MV->>ML: userMarker elhelyezése és watchPosition() indítása

    MV->>RS: retriveReports(coords, 10)
    RS->>RS: latDelta és lonDelta számítása KM_PER_DEGREE (111.32) alapján
    RS->>DB: getDocs(query a location.latitude tartományra)
    DB-->>RS: QuerySnapshot
    RS->>RS: Hosszúság (longitude <= lonDelta) szűrése kliensoldalon
    RS-->>MV: AnimalReport[]

    loop Minden egyes bejelentésre
        MV->>MRE: createReportMarkerElement(report)
        MV->>MRE: createReportPopupContent(report)
        MV->>ML: Marker + Popup hozzáadása a térképhez
    end
```
