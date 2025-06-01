# ☁️ SkyCast – WetterApp mit Cloud-Native Microservices

SkyCast ist eine moderne Wetteranwendung, die mit einer Cloud-Native Architektur und Microservices umgesetzt wurde. Die App bietet eine personalisierte Übersicht über aktuelle Wetterdaten verschiedener Städte, unterstützt Favoriten und arbeitet mit einer skalierbaren Backend-Infrastruktur.

## Schnellstart

### Voraussetzungen

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/)

### Start der Anwendung

```bash
# 1. Repository klonen
git clone https://git.thm.de/tfsr65/wetterapp.git
cd wetterapp

# 2. Docker-Container starten
docker-compose up --build
```

## Dienste erreichbar unter

- **Frontend**: [http://localhost:5173](http://localhost:3000)
- **Backend API**: [http://localhost:3001](http://localhost:3001)
- **Pocketbase Admin UI**: [http://localhost:8090/_/](http://localhost:8090/_/)

---

## Dokumentation (Wiki)

- [App-Demo](https://git.thm.de/tfsr65/WetterApp/-/wikis/home/Demo)
- [Continuous Integration / Delivery](https://git.thm.de/tfsr65/WetterApp/-/wikis/home/CICD)
- [Systemarchitektur](https://git.thm.de/tfsr65/WetterApp/-/wikis/home/Systemarchitektur)
- [Systemspezifikation](https://git.thm.de/tfsr65/WetterApp/-/wikis/home/Systemspezifikation)
- [Quellen](https://git.thm.de/tfsr65/WetterApp/-/wikis/home/Quellen)

---

## Projektteam

**Gruppe 5 – SoSe 2025, Grundlagen des Cloud-Computing**

- Belmin Mulahusic  
- Tom Graf  
- Tim Fischer