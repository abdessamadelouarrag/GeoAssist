# GeoAssist

## Diagramme de classes

```mermaid
classDiagram
    class User {
        name
        role
        isAvailable
        location
        locationUpdatedAt
    }
    class Sector {
        code
        label
        isActive
    }
    class Site {
        name
        address
        location
    }
    class Intervention {
        title
        description
        location
        status
        startedAt
        completedAt
    }
    class Event {
        status
        at
    }
    class Note {
        text
        at
    }
    User "1" --> "*" Site : possède
    Sector "1" <-- "*" Site : secteur
    Site "1" <-- "*" Intervention : site
    Sector "1" <-- "*" Intervention : secteur du signalement
    User "1" <-- "*" Intervention : client
    User "0..1" <-- "*" Intervention : technicien
    Intervention "1" *-- "1..*" Event : historique
    Intervention "1" *-- "*" Note : notes
    User "1" <-- "*" Event : acteur
    User "1" <-- "*" Note : auteur
```

## Cas d’utilisation

```mermaid
flowchart LR
    C[Client]
    T[Technicien]
    subgraph GeoAssist
        Login([Se connecter])
        Sites([Gérer ses sites])
        Report([Signaler une panne])
        Stats([Consulter ses statistiques])
        Position([Choisir sa position et sa disponibilité])
        Nearby([Chercher et prendre une intervention])
        Missions([Consulter ses missions])
        Start([Démarrer une mission])
        End([Terminer une mission])
        Journal([Consulter le journal et ajouter une note])
    end
    C --- Login
    T --- Login
    C --- Sites
    C --- Report
    C --- Stats
    C --- Journal
    T --- Position
    T --- Nearby
    T --- Missions
    T --- Start
    T --- End
    T --- Journal
```
