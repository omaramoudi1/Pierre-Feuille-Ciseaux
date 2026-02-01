# Pierre – Feuille – Ciseaux (Socket.IO)

Projet universitaire consistant à développer un jeu Pierre–Feuille–Ciseaux
jouable en temps réel via Socket.IO.  
Le jeu permet soit une partie à deux joueurs humains, soit une partie contre une IA
basée sur un choix aléatoire.

Technologies utilisées : JavaScript, Node.js, Express, Socket.IO, Webpack.

---

## Structure du projet
```bash
pfc/
├── client/              Projet Node dédié au code client (Webpack)
│   ├── src/
│   │   ├── pages/       Pages HTML
│   │   ├── js/          Code JavaScript client
│   │   ├── css/         Feuilles de style
│   │   └── assets/      Images du jeu
│   ├── package.json
│   └── webpack.config.js
│
├── server/              Projet Node serveur
│   ├── src/
│   │   ├── server.js    Serveur Express
│   │   └── pfc-socket.js Logique Socket.IO du jeu
│   ├── public/          Dossier généré par Webpack
│   └── package.json
│
├── .gitignore
└── README.md
```
Le dossier server/public/ est généré automatiquement par Webpack
et ne contient aucun fichier écrit manuellement.

---

## Installation et lancement

Client :
```bash
cd pfc/client
npm install
npm run build
```
Serveur :
```bash
cd ../server
npm install
npm start
```
Le serveur est accessible à l’adresse :
http://localhost:8080

---

## Routes disponibles

/        Page d’accueil  
/about   Informations sur le projet  
/pfc     Partie à deux joueurs humains  
/pfcia   Partie contre une IA  

---

## Fonctionnement du jeu

- Un maximum de deux joueurs peut être connecté simultanément.
- Tant qu’un seul joueur est présent, il est placé en attente.
- Chaque joueur choisit Pierre, Feuille ou Ciseaux.
- Le serveur calcule le résultat et l’envoie aux clients.
- En cas de déconnexion d’un joueur, la partie est réinitialisée.

---

## Fonctionnalités supplémentaires

- Match en 5 manches.
- Chaque manche gagnée rapporte un point.
- Le score est affiché en temps réel.
- En cas d’égalité après 5 manches, une manche supplémentaire
  est jouée jusqu’à désigner un vainqueur.
- Mode IA disponible via la route /pfcia, avec affichage du coup
  choisi par l’intelligence artificielle.

---

## Gestion du versionnement

Le fichier .gitignore permet d’exclure du dépôt :
- les dossiers node_modules,
- les fichiers temporaires,
- les fichiers générés automatiquement.

Le dossier server/public/ peut être ignoré ou régénéré via Webpack
selon la politique de rendu demandée.

---

## Auteurs

Omar Amoudi 
