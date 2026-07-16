# AGENT.md — Heinz Fest - À LA CONQUÊTE DE LA JUNGLE

## 1. Mission

Construire rapidement un mini-jeu musical web pour le Heinz Fest.

Nom officiel du jeu :

> Heinz Fest - À LA CONQUÊTE DE LA JUNGLE

Le joueur doit toucher au bon endroit et au bon moment des objets de la jungle qui apparaissent à l’écran au rythme de la musique.

Exemples d’objets :

- banane ;
- noix de coco ;
- ananas ;
- mangue ;
- autres fruits ou objets tropicaux.

Le jeu doit fonctionner :

- sur smartphone ;
- sur écran tactile ;
- à la souris sur ordinateur ;
- depuis une URL publique ;
- sans création de compte.

---

## 2. Priorité absolue — Sprint express

Ce projet est un prototype à produire rapidement.

La priorité absolue est :

> Obtenir une version complète, jouable et amusante le plus vite possible.

Toujours choisir la solution :

1. la plus simple ;
2. la plus rapide à implémenter ;
3. suffisamment fiable pour jouer ;
4. facilement modifiable ;
5. sans architecture inutile.

Ne jamais ralentir le projet pour :

- préparer une future évolution ;
- sécuriser un prototype ;
- respecter une architecture théorique ;
- couvrir tous les cas limites ;
- produire une documentation excessive ;
- créer des composants génériques non indispensables ;
- créer des tests.

Le fonctionnement réel du jeu est plus important que la perfection du code.

---

## 3. Aucun test automatisé

Ne créer aucun :

- test unitaire ;
- test d’intégration ;
- test end-to-end ;
- mock de test ;
- fichier `.test.ts` ;
- fichier `.spec.ts` ;
- configuration Vitest ;
- configuration Jest ;
- configuration Playwright ;
- configuration Cypress ;
- script de couverture de code.

La validation se fait manuellement dans le navigateur.

La seule vérification technique obligatoire est :

```bash
npm run build

Ne pas considérer qu’une fonctionnalité fonctionne uniquement parce que le build réussit.

4. Aucun garde-fou inutile

Ne pas développer :

d’authentification ;
de compte utilisateur ;
d’anti-triche ;
de signature cryptographique du score ;
de CAPTCHA ;
de limitation de requêtes ;
de validation serveur complexe ;
de système de rôles ;
d’administration ;
de modération avancée ;
de télémétrie ;
de monitoring ;
de système de logs sophistiqué ;
de reprise automatique complexe ;
de fonctionnement hors ligne avancé.

Supabase peut être appelé directement depuis le navigateur.

Le classement peut autoriser :

la lecture publique ;
l’insertion publique.
5. Nouveau projet indépendant

Ce projet est distinct du précédent jeu de course dans la jungle.

Ne pas reprendre les anciennes mécaniques :

personnage qui court ;
déplacement gauche et droite ;
trois voies ;
saut ;
obstacles à éviter ;
rivière à traverser ;
Temple du Drop de l’ancien runner ;
anciennes collisions ;
ancienne chronologie de niveau.

Il est possible de reprendre uniquement des éléments génériques utiles :

structure React ;
intégration Phaser ;
connexion Supabase ;
écran d’accueil ;
écran de résultat ;
classement ;
gestion du pseudo ;
styles ou fonctions génériques simples.

Ne pas transformer l’ancien runner.

Créer un nouveau projet propre.

6. Parcours utilisateur obligatoire

Le parcours minimum est :

Accueil
→ Musique d’attente
→ Jouer
→ Compte à rebours
→ Musique principale complète
→ Apparition des cibles
→ Toucher au bon endroit et au bon moment
→ Score et combo
→ Fin de la musique
→ Musique de fin
→ Résultats
→ Saisie du pseudo
→ Classement
→ Rejouer ou Accueil

Le gameplay doit rester utilisable même si Supabase, la musique d’attente ou la musique de fin ne sont pas encore configurés.

7. Technologies imposées

Utiliser :

React ;
TypeScript ;
Vite ;
Phaser ;
Supabase ;
CSS simple.

Ne pas ajouter :

Redux ;
Zustand ;
React Query ;
NestJS ;
Express ;
Prisma ;
Docker ;
ORM ;
Tailwind, sauf s’il est déjà installé ;
bibliothèque UI lourde ;
bibliothèque de formulaire ;
bibliothèque de validation ;
bibliothèque d’animation externe si Phaser ou CSS suffisent ;
moteur audio générique ;
architecture hexagonale ;
Domain-Driven Design ;
système de plugins.
8. Répartition des responsabilités
React

React gère :

l’écran d’accueil ;
le bouton Jouer ;
le compte à rebours, si cela simplifie l’implémentation ;
le conteneur Phaser ;
l’écran de résultat ;
la saisie du pseudo ;
le classement ;
les boutons Rejouer et Accueil ;
le cycle de vie général de la partie.
Phaser

Phaser gère :

la zone de jeu ;
les fruits ;
les cercles d’approche ;
les interactions tactiles et souris ;
les animations ;
les effets visuels ;
le score visible ;
le combo visible ;
la barre de progression ;
la beatmap.
Supabase

Supabase conserve :

le pseudo ;
le score ;
la précision ;
le meilleur combo ;
la date du score.
9. Architecture minimale

Structure recommandée :

src/
├── assets/
│   ├── audio/
│   │   ├── waiting-theme.mp3
│   │   ├── gameplay-theme.mp3
│   │   └── victory-theme.mp3
│   └── images/
├── components/
│   ├── StartScreen.tsx
│   ├── GameScreen.tsx
│   ├── ResultScreen.tsx
│   └── Leaderboard.tsx
├── game/
│   ├── Game.ts
│   ├── RhythmScene.ts
│   ├── beatmap.ts
│   ├── positions.ts
│   └── gameEvents.ts
├── services/
│   ├── audioService.ts
│   ├── scoreService.ts
│   └── supabase.ts
├── types/
│   └── game.ts
├── App.tsx
├── main.tsx
└── styles.css

Cette structure peut être simplifiée.

Ne pas créer un fichier par fonction si cela n’apporte rien.

10. Musiques

Le jeu utilise trois pistes distinctes.

10.1 Musique d’attente

Chemin prévu :

src/assets/audio/waiting-theme.mp3

Utilisation :

écran d’accueil ;
classement ;
attente entre les parties.

Comportement :

boucle ;
volume modéré ;
arrêt avant le lancement du jeu ;
reprise lors du retour à l’accueil.

Si cette musique n’est pas encore disponible, continuer sans elle.

Elle ne doit jamais bloquer le gameplay.

10.2 Musique principale

Chemin obligatoire :

src/assets/audio/gameplay-theme.mp3

Fichier source fourni :

Heinz Fest 7 — À LA CONQUÊTE DE LA JUNGLE.mp3

Décision validée :

Utiliser le morceau complet.

Ne pas :

raccourcir la musique ;
modifier sa vitesse ;
modifier son tempo ;
couper automatiquement une partie ;
ajouter un fondu qui masque sa vraie fin.

La durée réelle doit être lue depuis le fichier audio lorsque cela est possible.

10.3 Musique de fin

Chemin prévu :

src/assets/audio/victory-theme.mp3

Utilisation :

après la fin de la musique principale ;
pendant l’affichage des résultats ;
lecture unique.

Si cette musique n’est pas encore disponible, afficher les résultats sans musique et continuer.

11. Gestion audio

Utiliser un service audio simple et centralisé.

Le service doit pouvoir :

lancer la musique d’attente ;
arrêter la musique d’attente ;
lancer la musique principale depuis zéro ;
lire le temps actuel de la musique principale ;
arrêter la musique principale ;
remettre la musique principale à zéro ;
lancer la musique de fin ;
arrêter la musique de fin ;
arrêter toutes les pistes.

Ne pas créer plusieurs instances concurrentes de la même piste.

La musique principale est la source de vérité temporelle.

Utiliser une référence équivalente à :

gameplayAudio.currentTime * 1000

Ne pas synchroniser la beatmap uniquement avec :

Date.now() ;
le nombre d’images par seconde ;
un compteur augmenté dans update() ;
un timer lancé avant le démarrage réel du son.
12. Déverrouillage audio

Les navigateurs mobiles peuvent bloquer la lecture automatique.

Le clic sur Jouer doit servir à :

déverrouiller l’audio ;
arrêter la musique d’attente ;
préparer la musique principale ;
lancer le compte à rebours ;
démarrer la partie.

Ne pas tenter de lancer automatiquement une musique avant toute interaction utilisateur si le navigateur l’interdit.

13. Écran d’accueil

Afficher :

le titre Heinz Fest - À LA CONQUÊTE DE LA JUNGLE ;
une phrase explicative ;
le bouton Jouer ;
un bouton ou accès au classement ;
la musique d’attente si disponible.

Instruction recommandée :

Touche les fruits au bon endroit et au bon moment. Enchaîne les réussites pour faire monter ton combo.

Le bouton Jouer doit être immédiatement visible.

14. Compte à rebours

Afficher :

3
2
1
GO !

Après GO :

la musique principale démarre depuis zéro ;
la beatmap commence ;
le temps audio devient la référence du jeu.

Le compte à rebours ne doit pas être inclus dans le temps musical, sauf décision explicite contraire.

15. Principe du gameplay

Des fruits apparaissent à différents endroits de l’écran.

Chaque fruit possède :

une position ;
un moment cible ;
une taille ;
un cercle d’approche ;
un type visuel ;
un état de traitement.

Le cercle d’approche se referme vers le fruit.

Le meilleur moment pour toucher est lorsque le cercle rejoint la cible.

Le joueur doit toucher :

le bon fruit ;
au bon endroit ;
au bon moment.

Le joueur ne perd jamais avant la fin de la musique.

16. Types de cibles

Types initiaux :

type TargetType =
  | "banana"
  | "coconut"
  | "pineapple"
  | "mango";

Représentations temporaires autorisées :

🍌
🥥
🍍
🥭

Tous les fruits utilisent initialement la même mécanique :

un toucher simple.

Ne pas ajouter pour la première version :

double toucher ;
toucher long ;
glissement ;
fruit interdit ;
bombe ;
cible mouvante ;
geste directionnel ;
cible à plusieurs étapes.
17. Positions à l’écran

Utiliser des positions exprimées en pourcentage.

Type recommandé :

type TargetPosition = {
  xPercent: number;
  yPercent: number;
};

Préparer environ neuf positions sûres :

haut gauche
haut centre
haut droite
milieu gauche
centre
milieu droite
bas gauche
bas centre
bas droite

Prévoir des marges.

Ne pas placer les fruits :

sous le score ;
sous le combo ;
sous la barre de progression ;
trop près du bord ;
sous les éléments du navigateur mobile ;
dans une zone difficile à toucher.
18. Beatmap

La beatmap est déterministe.

Tous les joueurs doivent jouer la même séquence.

Type recommandé :

type BeatTarget = {
  id: string;
  timeMs: number;
  xPercent: number;
  yPercent: number;
  type: TargetType;
  size?: number;
  approachTimeMs?: number;
};

Exemple :

{
  id: "target-001",
  timeMs: 4200,
  xPercent: 50,
  yPercent: 50,
  type: "banana",
  size: 1,
  approachTimeMs: 900
}

Ne pas utiliser Math.random() pendant la partie.

Les positions peuvent être générées depuis des patterns prédéfinis.

19. Beatmap provisoire

Ne pas attendre une analyse parfaite de la musique pour créer la première version.

Créer une beatmap déterministe basée sur des sections temporelles.

Exemple de densité initiale :

Début :
une cible toutes les 1 500 à 1 800 ms

Première montée :
une cible toutes les 1 100 à 1 300 ms

Milieu :
une cible toutes les 850 à 1 000 ms

Partie intense :
une cible toutes les 650 à 800 ms

Final :
une cible toutes les 500 à 700 ms

Conserver des respirations.

Ne pas remplir tous les battements.

Utiliser des patterns prédéfinis :

centre
gauche → droite
haut gauche → bas droite
haut droite → bas gauche
gauche → centre → droite
haut → centre → bas
cercle autour de l’écran
zigzag

La synchronisation fine sera ajustée après l’obtention de la première version jouable.

20. Progression de difficulté

La musique principale est utilisée intégralement.

La difficulté doit augmenter progressivement.

Phase 1 — Découverte

Début du morceau.

Caractéristiques :

grandes cibles ;
positions centrales ;
une cible à la fois ;
temps d’approche généreux ;
rythme lent ;
peu de déplacements visuels.
Phase 2 — Mise en rythme

Caractéristiques :

utilisation des côtés ;
alternances gauche et droite ;
séquences simples ;
cibles un peu plus fréquentes.
Phase 3 — Exploration intense

Caractéristiques :

utilisation des coins ;
rythme plus dense ;
enchaînements ;
déplacements importants du regard et des mains.
Phase 4 — Approche du final

Caractéristiques :

cibles plus rapprochées ;
patterns plus techniques ;
temps d’approche légèrement réduit ;
combo plus difficile à conserver.
Phase 5 — Final

Caractéristiques :

séquence spectaculaire ;
forte densité ;
effets renforcés ;
alternances rapides ;
dernière cible spéciale au centre ;
transition vers les résultats.

Les durées exactes des phases peuvent être adaptées selon le morceau réel.

21. Nombre de cibles

Objectif provisoire :

environ 140 à 220 cibles

Ce nombre n’est pas une obligation stricte.

La priorité est :

la lisibilité ;
la progression ;
le plaisir ;
la cohérence avec la musique.

Ne pas ajouter des cibles uniquement pour atteindre un nombre précis.

22. Cercle d’approche

Une cible apparaît avant le moment idéal.

Valeur initiale :

approachTimeMs = 900

Exemple :

Moment musical cible : 10 000 ms
Apparition visuelle  : 9 100 ms
Moment idéal         : 10 000 ms

Valeurs indicatives :

Début : 950 à 1 100 ms
Milieu : 800 à 900 ms
Fin : 650 à 800 ms

Ne pas rendre les cibles trop rapides sur smartphone.

23. Fenêtres de précision

Valeurs initiales :

PARFAIT : delta ≤ 90 ms
SUPER   : delta ≤ 160 ms
BIEN    : delta ≤ 250 ms
RATÉ    : delta > 250 ms

Le delta est :

Math.abs(currentAudioTimeMs - target.timeMs)

Ces valeurs sont provisoires.

Elles pourront être rendues plus généreuses si le jeu est trop difficile sur téléphone.

24. Traitement d’un toucher

Lors d’un toucher :

récupérer la position du toucher ;
chercher une cible active sous le point touché ;
vérifier que la cible n’est pas déjà traitée ;
calculer le delta temporel ;
attribuer le jugement ;
ajouter les points ;
augmenter ou remettre à zéro le combo ;
mettre à jour les statistiques ;
jouer une animation simple ;
supprimer ou désactiver la cible.

Une cible ne doit jamais être comptabilisée deux fois.

Si plusieurs cibles se chevauchent :

choisir celle dont le centre est le plus proche ;
ou choisir celle dont le moment cible est le plus proche.

Toujours choisir l’implémentation la plus simple.

25. Cible ratée

Une cible est ratée lorsqu’elle dépasse sa fenêtre de validation.

Dans ce cas :

afficher RATÉ ;
augmenter missCount ;
remettre le combo à zéro ;
supprimer la cible ;
continuer la partie.

Le joueur ne perd jamais avant la fin du morceau.

26. Mauvais toucher

Un toucher sans cible valide :

ne retire aucun point ;
remet le combo à zéro.

Ne pas ajouter d’autre pénalité dans la première version.

27. Score

Barème initial :

PARFAIT : 300 points
SUPER   : 200 points
BIEN    : 100 points
RATÉ    : 0 point

Le score ne doit jamais être négatif.

Centraliser les modifications dans une fonction simple.

Exemple :

addScore(basePoints: number)
28. Combo et multiplicateur

Valeurs initiales :

combo 0 à 9   → x1
combo 10 à 24 → x2
combo 25 à 49 → x3
combo 50 et + → x4

Une réussite augmente le combo.

Un raté remet le combo à zéro.

Un mauvais toucher remet le combo à zéro.

Calcul :

points ajoutés = points de base × multiplicateur

Conserver :

combo actuel ;
meilleur combo ;
multiplicateur actuel.
29. Statistiques

Conserver :

type GameResults = {
  score: number;
  perfectCount: number;
  superCount: number;
  goodCount: number;
  missCount: number;
  currentCombo: number;
  maxCombo: number;
  totalTargets: number;
  accuracy: number;
};

Calcul provisoire de la précision :

(
  PARFAIT × 1
  + SUPER × 0,75
  + BIEN × 0,5
)
÷ total de cibles
× 100

Arrondir à deux décimales maximum.

30. Interface en jeu

Afficher :

score ;
combo ;
multiplicateur ;
dernier jugement ;
barre de progression.

Éviter de masquer la zone de jeu.

Le score peut être placé en haut à gauche.

Le combo peut être placé en haut à droite.

La barre de progression peut être placée en haut ou en bas.

31. Effets visuels

Utiliser des effets simples.

PARFAIT
halo intense ;
agrandissement rapide ;
particules ;
texte PARFAIT.
SUPER
halo ;
texte SUPER.
BIEN
effet léger ;
texte BIEN.
RATÉ
disparition sombre ;
texte RATÉ.
Combo

Afficher un effet spécial aux seuils :

10
25
50
100

Ne pas ajouter de bibliothèque d’animation si Phaser suffit.

32. Fin de partie

La partie se termine lorsque :

la musique principale est terminée ;
les dernières cibles ont été jugées ou expirées.

À la fin :

désactiver les touchers de gameplay ;
supprimer les cibles restantes ;
arrêter la musique principale ;
lancer la musique de fin si disponible ;
transmettre les résultats à React ;
afficher l’écran de résultat.

Ne pas ajouter de bonus fixe identique à tous les joueurs.

33. Écran de résultat

Afficher :

score final ;
précision ;
meilleur combo ;
nombre de PARFAIT ;
nombre de SUPER ;
nombre de BIEN ;
nombre de RATÉ ;
champ pseudo ;
bouton Enregistrer le score ;
bouton Rejouer ;
bouton Accueil ;
classement.

Le pseudo :

ne nécessite aucun compte ;
est limité à 20 caractères ;
peut être tronqué côté client.
34. Redémarrage obligatoire

Une nouvelle partie doit toujours repartir entièrement de zéro.

Lors de Rejouer :

arrêter toutes les musiques ;
remettre leurs positions à zéro ;
détruire l’instance Phaser ;
supprimer les écouteurs ;
supprimer les timers ;
vider les cibles ;
remettre le score à zéro ;
remettre le combo à zéro ;
remettre les statistiques à zéro ;
recréer une nouvelle instance Phaser ;
relancer le compte à rebours ;
relancer la musique principale depuis zéro.

Lors de Accueil → Jouer, appliquer exactement la même réinitialisation.

Le composant Phaser doit exécuter un nettoyage équivalent à :

game.destroy(true);

Ne pas conserver une ancienne instance de Phaser.Game comme singleton global.

35. Classement Supabase

Le classement est secondaire tant que le gameplay n’est pas jouable.

Nom de table :

heinz_fest_jungle_scores

Schéma :

create table heinz_fest_jungle_scores (
  id bigint generated by default as identity primary key,
  pseudo varchar(20) not null,
  score integer not null,
  accuracy numeric(5, 2) not null default 0,
  max_combo integer not null default 0,
  created_at timestamptz not null default now()
);

Autoriser :

lecture publique ;
insertion publique.

Classement :

top 20 ;
score décroissant ;
précision décroissante en cas d’égalité ;
meilleur combo décroissant ensuite.

Colonnes visibles :

position ;
pseudo ;
score ;
précision ;
meilleur combo.

Ne pas créer :

pagination ;
mise à jour temps réel ;
compte utilisateur ;
administration ;
suppression depuis l’application ;
anti-triche.
36. Enregistrement du score

Après une partie :

le joueur saisit son pseudo ;
il clique sur Enregistrer le score ;
le score est envoyé à Supabase ;
le classement est actualisé.

Pour aller au plus vite :

aucune validation complexe ;
aucune protection serveur ;
aucune signature du score ;
aucune vérification anti-triche.

Une protection simple contre le double clic dans l’interface est facultative.

Une erreur Supabase ne doit jamais empêcher :

de voir les résultats ;
de rejouer ;
de revenir à l’accueil.
37. Variables d’environnement

Utiliser :

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

Le fichier .env ne doit pas être versionné.

Le fichier .env.example contient uniquement :

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

.gitignore doit contenir :

.env
.env.local
38. Graphismes

La jouabilité passe avant le graphisme.

Si les images finales ne sont pas disponibles, utiliser :

emojis ;
formes Phaser ;
fond CSS ;
cercles colorés ;
images temporaires.

Ne jamais arrêter le développement pour une image manquante.

Les ressources doivent être facilement remplaçables.

39. Responsive

Cible principale :

smartphone récent ;
écran tactile ;
orientation paysage recommandée.

Le jeu doit également fonctionner :

à la souris ;
sur ordinateur.

Prévoir :

positions en pourcentage ;
zone de jeu adaptative ;
textes lisibles ;
fruits suffisamment grands ;
marges de sécurité ;
interface non superposée aux cibles.

Le plein écran peut être proposé, mais ne doit pas être obligatoire.

40. Gestion des erreurs

Gérer uniquement les erreurs qui empêchent directement de jouer.

Utiliser au besoin :

console.error(error);

Afficher un message simple pour :

musique impossible à charger ;
jeu impossible à démarrer ;
classement indisponible ;
score impossible à enregistrer.

Ne pas créer de système global complexe.

41. Déploiement

Le projet produit un build statique Vite.

Commande :

npm run build

Dossier de sortie :

dist

Plateformes possibles :

Vercel ;
Netlify ;
hébergement statique.

L’URL finale doit être utilisable depuis un QR code.

42. Méthode de travail obligatoire

À chaque session, OpenCode doit :

lire entièrement AGENT.md ;
lire entièrement PROJECT_MEMORY.md ;
inspecter les fichiers réels ;
identifier la prochaine étape non terminée ;
implémenter cette étape ;
lancer npm run build ;
corriger les erreurs bloquantes ;
mettre à jour PROJECT_MEMORY.md ;
passer automatiquement à l’étape suivante.

Ne pas demander de validation après chaque étape.

Continuer jusqu’à obtenir une version complète et jouable ou jusqu’à rencontrer un véritable blocage.

43. Conditions d’arrêt

OpenCode doit s’arrêter uniquement si :

le fichier de musique principale est introuvable ;
une commande indispensable ne peut pas être exécutée ;
une erreur bloquante persiste après plusieurs corrections simples ;
une intervention manuelle Supabase ou hébergement devient indispensable ;
une opération risque de supprimer du travail existant.

Ne pas s’arrêter pour :

choisir une couleur ;
choisir une position ;
choisir une taille de fruit ;
utiliser un emoji temporaire ;
constater l’absence de musique d’attente ;
constater l’absence de musique de fin ;
ajuster une valeur de score ;
corriger une erreur TypeScript ;
décider d’un pattern provisoire.

Dans ces situations :

choisir la solution la plus simple ;
documenter le choix ;
continuer.
44. Étapes du sprint
Étape 1 — Initialisation
 Créer le nouveau projet React + TypeScript + Vite.
 Installer Phaser.
 Installer Supabase.
 Créer la structure minimale.
 Créer .env.example.
 Configurer .gitignore.
 Copier la musique principale.
 Renommer la musique en gameplay-theme.mp3.
 Vérifier npm run build.
Étape 2 — Écrans React
 Créer l’écran d’accueil.
 Afficher le titre officiel.
 Ajouter les instructions.
 Ajouter le bouton Jouer.
 Ajouter l’accès au classement.
 Créer l’écran de résultat.
 Créer la navigation minimale.
Étape 3 — Audio
 Créer le service audio.
 Charger la musique principale.
 Lire le temps audio.
 Démarrer la musique depuis zéro.
 Arrêter et remettre à zéro la musique.
 Ajouter la musique d’attente si disponible.
 Ajouter la musique de fin si disponible.
Étape 4 — Phaser
 Créer le conteneur Phaser.
 Créer RhythmScene.
 Afficher un fond temporaire.
 Afficher une cible temporaire.
 Détecter le clic.
 Détecter le toucher.
 Détruire Phaser lors du démontage.
Étape 5 — Beatmap
 Définir les types de cibles.
 Définir les positions sûres.
 Créer les patterns.
 Générer une beatmap complète provisoire.
 Faire apparaître les fruits selon le temps audio.
 Ajouter le cercle d’approche.
 Supprimer les fruits expirés.
Étape 6 — Précision
 Calculer le delta.
 Implémenter PARFAIT.
 Implémenter SUPER.
 Implémenter BIEN.
 Implémenter RATÉ.
 Empêcher le double comptage.
 Gérer le mauvais toucher.
Étape 7 — Score
 Ajouter le score.
 Ajouter le combo.
 Ajouter le multiplicateur.
 Ajouter le meilleur combo.
 Ajouter les compteurs.
 Calculer la précision.
 Afficher les données en jeu.
 Ajouter la barre de progression.
Étape 8 — Morceau complet
 Jouer le morceau entier.
 Couvrir tout le morceau avec la beatmap.
 Faire monter la difficulté.
 Ajouter des respirations.
 Ajouter une section finale intense.
 Ajouter une dernière cible spéciale.
Étape 9 — Fin de partie
 Détecter la fin réelle de la musique.
 Juger les dernières cibles.
 Désactiver les interactions.
 Transmettre les résultats à React.
 Afficher l’écran de résultat.
 Lancer la musique de fin si disponible.
Étape 10 — Redémarrage
 Implémenter Rejouer.
 Implémenter Accueil.
 Remettre l’audio à zéro.
 Détruire Phaser.
 Réinitialiser le score.
 Réinitialiser le combo.
 Réinitialiser les statistiques.
 Vérifier qu’une nouvelle partie repart à zéro.
Étape 11 — Supabase
 Configurer le client.
 Créer supabase-schema.sql.
 Créer l’insertion.
 Créer la lecture du top 20.
 Afficher le classement.
 Actualiser après insertion.
Étape 12 — Habillage minimal
 Ajouter un fond jungle.
 Ajouter les fruits.
 Ajouter les effets de précision.
 Ajouter les effets de combo.
 Optimiser l’interface mobile.
 Ajouter la musique d’attente.
 Ajouter la musique de fin.
Étape 13 — Mise en ligne
 Vérifier npm run build.
 Configurer les variables.
 Déployer.
 Vérifier l’URL publique.
 Vérifier une partie complète.
 Vérifier le classement.
 Inscrire l’URL dans PROJECT_MEMORY.md.
45. Définition de terminé

La première version est terminée lorsque :

l’écran d’accueil s’affiche ;
le bouton Jouer fonctionne ;
le compte à rebours fonctionne ;
la musique principale démarre depuis zéro ;
le morceau complet est joué ;
les fruits apparaissent ;
le cercle d’approche fonctionne ;
le toucher fonctionne ;
les jugements fonctionnent ;
le score fonctionne ;
le combo fonctionne ;
la précision fonctionne ;
la barre de progression fonctionne ;
la fin de partie fonctionne ;
les résultats s’affichent ;
Rejouer redémarre réellement à zéro ;
Accueil → Jouer redémarre réellement à zéro ;
le classement peut être affiché ;
le score peut être enregistré ;
le build fonctionne ;
le projet peut être déployé.
46. Source de vérité

Ordre de priorité :

AGENT.md définit les règles permanentes.
PROJECT_MEMORY.md décrit l’état actuel.
Les fichiers réels décrivent l’implémentation.
Les instructions explicites de l’utilisateur peuvent modifier le périmètre.
Toute modification importante doit être inscrite dans PROJECT_MEMORY.md.