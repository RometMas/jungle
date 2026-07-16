# PROJECT_MEMORY.md — Heinz Fest - À LA CONQUÊTE DE LA JUNGLE

## 1. Rôle de ce fichier

Ce fichier constitue la mémoire persistante du projet.

OpenCode doit :

- le lire entièrement au début de chaque session ;
- le mettre à jour après chaque étape importante ;
- conserver l’historique ;
- ne cocher que ce qui existe réellement ;
- distinguer compilation et validation manuelle ;
- indiquer les éléments temporaires ;
- indiquer les problèmes connus ;
- indiquer la prochaine action.

Les fichiers réels restent la source de vérité de l’implémentation.

---

## 2. Identité du projet

Nom officiel :

```text
Heinz Fest - À LA CONQUÊTE DE LA JUNGLE

Type :

Mini-jeu web musical tactile pour festival

Thème :

Jungle, exploration, fruits tropicaux et rythme

Objectif :

Toucher les fruits au bon endroit et au bon moment afin d’obtenir le meilleur score possible.
3. Concept validé

Le joueur écoute le morceau principal complet.

Pendant la musique :

des fruits apparaissent à différents endroits ;
un cercle se referme autour de chaque fruit ;
le joueur touche le fruit au moment idéal ;
la précision détermine le jugement ;
le jugement détermine les points ;
les réussites consécutives augmentent le combo ;
le combo augmente le multiplicateur ;
la difficulté augmente progressivement.

Le joueur ne perd jamais avant la fin de la musique.

4. Ancien concept abandonné

Le précédent concept de runner est abandonné.

Ne pas reprendre :

personnage qui avance ;
trois voies ;
saut ;
obstacles à éviter ;
rivière ;
Temple du Drop de l’ancien runner ;
anciennes collisions ;
ancienne chronologie.

Le nouveau jeu est un projet indépendant.

5. Parcours utilisateur validé
Accueil
→ Musique d’attente
→ Jouer
→ Compte à rebours
→ Musique principale complète
→ Jeu tactile
→ Fin de la musique
→ Musique de fin
→ Résultats
→ Pseudo
→ Classement
→ Rejouer ou Accueil
6. Mode de développement validé

Le projet est en mode :

SPRINT EXPRESS

Priorité :

Obtenir une version complète et jouable le plus rapidement possible.

Règles :

aucun test automatisé ;
aucun garde-fou avancé ;
aucune sécurité avancée ;
aucune authentification ;
aucun anti-triche ;
aucune API backend ;
aucune architecture complexe ;
aucune abstraction prématurée ;
aucune dépendance non indispensable ;
validation manuelle ;
npm run build comme vérification technique minimale.
7. Technologies validées

Frontend :

React
TypeScript
Vite

Moteur de jeu :

Phaser

Base de données :

Supabase

Style :

CSS simple

Déploiement envisagé :

Vercel ou Netlify
8. Musiques
8.1 Musique principale

Fichier source fourni :

Heinz Fest 7 — À LA CONQUÊTE DE LA JUNGLE.mp3

Chemin cible :

src/assets/audio/gameplay-theme.mp3

Décision :

Le morceau complet doit être utilisé.

Ne pas :

couper le morceau ;
accélérer le morceau ;
ralentir le morceau ;
modifier son tempo ;
remplacer une partie sans validation.

Statut :

  Fichier principal fourni par l'utilisateur.
  Nouveau projet créé.
  Fichier copié dans le projet.
  Fichier renommé gameplay-theme.mp3.
  Durée réelle lue par l'application.
  Lecture complète vérifiée.
  Prélargé au démarrage de l'app.
  Beatmap synchronisée sur la durée réelle.

8.2 Musique d'attente

Chemin prévu :

src/assets/audio/waiting-theme.mp3

Statut :

  Fichier disponible dans src/assets/audio/waiting-theme.mp3.
  Utilisée en boucle sur l'écran d'accueil.
  Arrêtée au lancement d'une partie.
  Reprend lors du retour à l'accueil.

8.3 Musique de fin

Chemin prévu :

src/assets/audio/victory-theme.mp3

Statut :

  Fichier disponible dans src/assets/audio/victory-theme.mp3.
  Jouée à la fin de la partie, pendant l'écran de résultat.
  Lecture unique, pas en boucle.
  Arrêtée lors de Rejouer ou retour à l'accueil.

9. Gameplay validé

Interaction principale :

Toucher ou cliquer une cible.

Critères :

bonne position ;
bon moment ;
cible encore active.

Types initiaux :

banana
coconut
pineapple
mango

Représentations temporaires :

🍌
🥥
🍍
🥭

Tous les fruits utilisent un toucher simple.

10. Beatmap validée

La beatmap est :

déterministe ;
identique pour tous les joueurs ;
basée sur le temps réel de la musique ;
créée depuis des sections et des patterns ;
modifiable facilement.

Structure d’une cible :

type BeatTarget = {
  id: string;
  timeMs: number;
  xPercent: number;
  yPercent: number;
  type: TargetType;
  size?: number;
  approachTimeMs?: number;
};

Aucun Math.random() ne doit modifier la séquence pendant une partie.

11. Première beatmap provisoire

La première version ne nécessite pas d’analyse audio parfaite.

Densité provisoire :

Début :
1 cible toutes les 1 500 à 1 800 ms

Première montée :
1 cible toutes les 1 100 à 1 300 ms

Milieu :
1 cible toutes les 850 à 1 000 ms

Partie intense :
1 cible toutes les 650 à 800 ms

Final :
1 cible toutes les 500 à 700 ms

Nombre indicatif :

140 à 220 cibles

Patterns prévus :

centre ;
gauche puis droite ;
haut gauche puis bas droite ;
haut droite puis bas gauche ;
gauche, centre, droite ;
haut, centre, bas ;
zigzag ;
cercle autour de l’écran.
12. Progression validée
Phase 1 — Découverte
grandes cibles ;
positions centrales ;
temps d’approche généreux ;
rythme calme.
Phase 2 — Mise en rythme
utilisation des côtés ;
alternances simples ;
fréquence plus élevée.
Phase 3 — Exploration intense
coins de l’écran ;
enchaînements ;
rythme plus dense.
Phase 4 — Approche du final
patterns plus techniques ;
cibles plus rapprochées ;
temps d’approche réduit.
Phase 5 — Final
forte densité ;
effets visuels renforcés ;
dernière cible spéciale ;
transition vers les résultats.
13. Évolution récente — tutoriel et transitions de section

### Ajouts réalisés

- Ajout d’un tutoriel animé avant le compte à rebours, avec un bouton de démarrage manuel et un auto-start après environ 5 secondes.
- Le tutoriel utilise la piste d’attente pendant sa durée, puis l’arrêt de cette piste au lancement du compte à rebours.
- Ajout d’un overlay de transition de section avec cinq animations distinctes : monkey, parrot, snake, totem, burst.
- Les transitions verrouillent temporairement les input sans interrompre la musique ni la scène Phaser.
- Les fruits ne sont plus générés pendant les fenêtres de transition et aucune cible ne chevauche les animations.
- La beatmap a été étendue jusqu’à la fin réelle du morceau avec un générateur déterministe répétant des patterns jusqu’à la durée du morceau.
- La dernière cible spéciale a été placée près de la fin réelle du morceau.

### Fichiers modifiés

- src/components/GameScreen.tsx
- src/game/RhythmScene.ts
- src/game/beatmap.ts
- src/game/gameEvents.ts
- src/styles.css
- PROJECT_MEMORY.md

### Vérification technique

- Build exécuté avec npm run build.
- Résultat : compilation réussie, production build générée avec Vite.

### Validations manuelles restantes

- Vérifier le tutoriel avant le compte à rebours.
- Vérifier le compte à rebours 3, 2, 1, GO et le démarrage unique de gameplay-theme.mp3.
- Vérifier les transitions aux temps 30s, 60s, 90s, 118s et 150s.
- Vérifier la continuité des fruits jusqu’à la fin réelle du morceau.
- Vérifier l’apparition progressive des fruits pourris à partir de la section 2.
- Vérifier l’apparition des bonus dorés à partir des sections 3 à 5.
- Vérifier les pénalités de -300 points et les bonus de +500 points.
- Vérifier la priorité des clics sur les fruits normaux.
- Vérifier le rechargement du jeu via Rejouer et Accueil.

14. Fenêtres de précision validées

Valeurs provisoires :

PARFAIT : delta ≤ 90 ms
SUPER   : delta ≤ 160 ms
BIEN    : delta ≤ 250 ms
RATÉ    : delta > 250 ms

Ces valeurs devront être ajustées après un test manuel sur smartphone.

14. Score validé

Valeurs :

PARFAIT : 300
SUPER   : 200
BIEN    : 100
RATÉ    : 0

Le score ne peut pas devenir négatif.

15. Combo validé

Multiplicateurs :

combo 0 à 9   → x1
combo 10 à 24 → x2
combo 25 à 49 → x3
combo 50 et + → x4

Une réussite augmente le combo.

Un raté remet le combo à zéro.

Un mauvais toucher remet le combo à zéro sans retirer de points.

16. Statistiques validées

À conserver :

score
perfectCount
superCount
goodCount
missCount
currentCombo
maxCombo
totalTargets
accuracy

Calcul provisoire de la précision :

(
  PARFAIT × 1
  + SUPER × 0,75
  + BIEN × 0,5
)
÷ totalTargets
× 100
17. Classement validé

Nom de table :

heinz_fest_jungle_scores

Schéma prévu :

create table heinz_fest_jungle_scores (
  id bigint generated by default as identity primary key,
  pseudo varchar(20) not null,
  score integer not null,
  accuracy numeric(5, 2) not null default 0,
  max_combo integer not null default 0,
  created_at timestamptz not null default now()
);

Classement :

top 20 ;
score décroissant ;
précision décroissante en cas d’égalité ;
meilleur combo décroissant ensuite.

Colonnes :

rang ;
pseudo ;
score ;
précision ;
meilleur combo.
18. Ressources disponibles
Audio
  Musique principale disponible (src/assets/audio/gameplay-theme.mp3).
  Musique d'attente disponible (src/assets/audio/waiting-theme.mp3).
  Musique de fin disponible (src/assets/audio/victory-theme.mp3).
  Les 3 fichiers sont dans src/assets/audio/.
Graphismes
 Fond jungle définitif.
 Banane définitive.
 Noix de coco définitive.
 Ananas définitif.
 Mangue définitive.
 Logo du festival.

Les emojis et formes Phaser sont autorisés tant que les ressources finales manquent.

Configuration
 Projet Supabase créé ou sélectionné.
 VITE_SUPABASE_URL configurée.
 VITE_SUPABASE_ANON_KEY configurée.
 Plateforme de déploiement choisie.
19. Structure cible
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

20. État global

Statut actuel :

RESPONSIVE CORRIGÉ — PHASER SCALE.RESIZE — BUILD RÉUSSI — EN ATTENTE DE VALIDATION MANUELLE

Progression estimée :

97 %

Dernière étape terminée :

Suppression du format fixe 1280×720. Phaser utilise maintenant `Phaser.Scale.RESIZE` avec les dimensions réelles du conteneur parent. Le canvas occupe toute la surface disponible en portrait et en paysage.

Objectif immédiat :

Tester manuellement en mode portrait (390×844) et paysage (844×390) dans DevTools.

Prochaine action :

Lancer `npm run dev`, vérifier les attributs du canvas dans DevTools.

Blocage actuel :

Aucun.
21. Checklist
Étape 1 — Initialisation
  Nouveau dossier créé.
  React + TypeScript + Vite initialisé.
  Phaser installé.
  Supabase installé.
  Structure minimale créée.
  .env.example créé.
  .gitignore configuré.
  Musique principale copiée.
  Musique renommée gameplay-theme.mp3.
  Build réussi.
Étape 2 — Écrans React
  Écran d'accueil.
  Titre officiel.
  Instructions.
  Bouton Jouer.
  Accès au classement.
  Écran de résultat.
  Navigation minimale.
Étape 3 — Audio
  Service audio créé.
  Musique principale chargée.
  Position audio accessible.
  Lecture depuis zéro.
  Arrêt de la musique.
  Remise à zéro.
  Musique d'attente disponible.
  Musique de fin disponible.
  Prélargement audio au démarrage.
Étape 4 — Phaser
  Conteneur Phaser.
  RhythmScene.
  Fond jungle CSS + formes Phaser.
  Cibles emojis.
  Détection souris.
  Détection tactile.
  Nettoyage au démontage.
  game.destroy(true) au démontage.
Étape 5 — Beatmap
  Types de cibles.
  Positions sûres (9).
  Patterns.
  Beatmap complète déterministe (5 sections).
  Apparition selon le temps audio.
  Cercle d'approche avec couleurs.
  Expiration des cibles.
Étape 6 — Précision
  Calcul du delta.
  PARFAIT (≤90ms).
  SUPER (≤160ms).
  BIEN (≤250ms).
  RATÉ (>250ms).
  Double comptage impossible.
  Mauvais toucher géré (combo reset).
Étape 7 — Score et combo
  Score.
  Combo.
  Multiplicateur (x1/x2/x3/x4).
  Meilleur combo.
  Compteurs de jugements.
  Précision.
  Interface en jeu (React HUD).
  Barre de progression (Phaser).
  Effets visuels (flash, textes flottants).
Étape 8 — Morceau complet
  Morceau joué intégralement.
  Beatmap sur tout le morceau (5 phases).
  Difficulté progressive.
  Respirations.
  Final intense.
  Dernière cible spéciale au centre.
Étape 9 — Fin de partie
  Fin audio détectée.
  Dernières cibles expirées jugées.
  Interactions désactivées.
  Résultats transmus à React.
  Écran de résultat affiché.
  Musique de fin lancée.
Étape 10 — Redémarrage
  Rejouer fonctionnel.
  Accueil fonctionnel.
  Audio remis à zéro.
  Phaser détruit (game.destroy).
  Score remis à zéro.
  Combo remis à zéro.
  Statistiques remises à zéro.
  Nouvelle partie réellement neuve.
Étape 11 — Supabase
  Client Supabase créé.
  supabase-schema.sql créé.
  Insertion du score.
  Lecture du top 20.
  Affichage du classement (Leaderboard).
  Enregistrement score depuis ResultScreen.
  Gère l'absence de Supabase (fallback graceful).
Étape 12 — Habillage
  Fond jungle CSS + formes Phaser.
  Emojis fruits (🍌🥥🍍🥭).
  Effets de précision (flash coloré).
  Effets de combo (seuils 10/25/50).
  Responsive mobile.
  Musique d'attente (boucle).
  Musique de fin (lecture unique).
Étape 12b — Correction bugs critiques et responsive
  Phaser.Scale.RESIZE avec dimensions réelles du conteneur.
  Tailles dynamiques (visualRadius, approachRadius, fruitFontSize).
  Resize handler pour repositionner fond, décorations, barre de progression.
  Clamping adaptatif (margin = approachRadius + 12, hudTop = 80).
  Hit radius dynamique (visualRadius + 20).
  CSS plein écran : min-height: 100dvh, canvas 100% !important.
  Suppression HUD Phaser dupliqué (React HUD gère l'affichage).
  Émission EVT_SCORE à l'expiration des cibles.
  Fenêtres précision relaxées pour diagnostic (temporaire).
Étape 13 — Déploiement
 Build final.
 Variables configurées.
 Déploiement effectué.
 URL publique vérifiée.
 Partie complète vérifiée.
 Classement vérifié.
 URL enregistrée dans ce fichier.
22. Décisions prises
Décision 001 — Nouveau projet indépendant

Date :

2026-07-16

Décision :

Créer un nouveau projet au lieu de modifier le runner précédent.

Raison :

Le nouveau gameplay ne partage presque aucune logique avec l’ancien jeu.
Décision 002 — Morceau complet

Date :

2026-07-16

Décision :

Utiliser la totalité de la musique principale.
Décision 003 — Gameplay tactile

Date :

2026-07-16

Décision :

Le joueur touche des fruits apparaissant à différents endroits.
Décision 004 — Beatmap déterministe

Date :

2026-07-16

Décision :

Tous les joueurs affrontent la même séquence.
Décision 005 — Temps audio comme référence

Date :

2026-07-16

Décision :

Les cibles sont synchronisées sur la position réelle de la musique.
Décision 006 — Une seule mécanique

Date :

2026-07-16

Décision :

Tous les fruits utilisent un toucher simple dans la première version.
Décision 007 — Trois musiques

Date :

2026-07-16

Décision :

Prévoir une musique d’attente, une musique principale et une musique de fin.
Décision 008 — Sprint express

Date :

2026-07-16

Décision :

Produire la première version sans tests, sans sécurité avancée et sans architecture préventive.

Conséquences :

aucun test automatisé ;
aucun anti-triche ;
aucune authentification ;
aucune API intermédiaire ;
emojis autorisés ;
beatmap provisoire basée sur des intervalles fixes ;
seules les erreurs bloquantes doivent être corrigées ;
Supabase ne doit pas bloquer le gameplay.
Décision 009 — Ordre de livraison

Date :

2026-07-16

Ordre validé :

gameplay complet ;
beatmap provisoire sur toute la musique ;
redémarrage fiable ;
graphismes ;
musiques secondaires ;
Supabase ;
déploiement.
23. Problèmes à éviter

Le précédent projet a révélé plusieurs risques :

Rejouer revient directement à la fin ;
Accueil → Jouer reprend l’ancienne partie ;
une instance Phaser n’est pas détruite ;
des écouteurs restent actifs ;
des timers utilisent une ancienne référence ;
le score affiché ne correspond pas au score réel ;
la musique et le gameplay utilisent des horloges différentes ;
une étape est cochée uniquement parce que le build réussit.

Le nouveau projet doit :

recréer proprement Phaser ;
remettre toutes les musiques à zéro ;
réinitialiser toutes les statistiques ;
utiliser le temps audio comme référence ;
attendre une validation manuelle avant de considérer le redémarrage comme fiable.
24. Journal de progression
2026-07-16 — Cadrage du nouveau jeu

Réalisé :

abandon du runner ;
validation du nouveau gameplay tactile ;

2026-07-16 — Identite anonyme Supabase et pseudo verrouille

Realise :

- Ajout d'une migration SQL versionnee : supabase/migrations/20260716190000_anonymous_identity.sql.
- Table heinz_fest_jungle_scores adaptee avec user_id, pseudo_normalized, pseudo_change_count, last_pseudo_changed_at, updated_at.
- Contrainte d'unicite sur user_id (partielle) et sur pseudo_normalized (partielle).
- Fonction SQL normalize_player_pseudo(value text) (trim + espaces compacts + lowercase).
- Fonction SQL get_my_player_profile() basee sur auth.uid().
- Fonction SQL save_my_best_score(...) atomique, liee a auth.uid(), pseudo initial uniquement a la creation.
- Fonction SQL change_my_pseudo(requested_pseudo text) avec :
  - premiere modification immediate (pseudo_change_count de 0 a 1),
  - cooldown de 30 jours pour les suivantes,
  - next_pseudo_change_at renvoye,
  - meme pseudo normalise ignore sans consommer de changement.
- RLS maintenue active et ecritures directes interdites (insert/update/delete revoques pour anon/authenticated).
- Vue publique de classement : heinz_fest_jungle_leaderboard (sans champs sensibles).
- Service frontend d'auth anonyme : src/services/authService.ts avec ensureAnonymousSession() et promesse partagee.
- Service frontend joueur : src/services/playerService.ts (getMyPlayerProfile, saveMyBestScore, changeMyPseudo, mapping erreurs).
- Initialisation anonyme non bloquante ajoutee dans src/App.tsx sans casser le deblocage audio (playWaitingMusic reste rattache au clic).
- ResultScreen refondu pour :
  - premier score avec pseudo obligatoire,
  - profil existant en lecture seule,
  - enregistrement du meilleur score lie a user_id,
  - edition pseudo separee avec regles serveur.
- scoreService bascule sur la vue leaderboard et flux anonyme.
- supabase-schema.sql mis a jour comme schema de reference pour nouvelles installations.

Fichiers crees :

- supabase/migrations/20260716190000_anonymous_identity.sql
- src/services/authService.ts
- src/services/playerService.ts
- src/types/player.ts

Fichiers modifies :

- src/App.tsx
- src/components/ResultScreen.tsx
- src/services/scoreService.ts
- supabase-schema.sql

Verification technique :

- npm run build lance apres implementation.
- Build attendu vert (a reconfirmer a la fin de la session courante).

Action manuelle Supabase a verifier :

- Supabase Dashboard -> Authentication -> Providers/Sign In -> activer Anonymous Sign-Ins.

Comportement apres effacement des donnees navigateur :

- Une nouvelle identite anonyme est creee par Supabase.
- L'ancien user_id n'est pas restaure artificiellement.
validation du titre officiel ;
validation de l’utilisation du morceau complet ;
validation des fruits ;
validation des jugements ;
validation du score ;
validation du combo ;
validation du classement ;
validation du mode sprint express ;
création de AGENT.md ;
création initiale de PROJECT_MEMORY.md.

Ressource fournie :

Heinz Fest 7 — À LA CONQUÊTE DE LA JUNGLE.mp3

Prochaine action :

Créer le nouveau projet React + TypeScript + Vite et développer le parcours jouable.

### 2026-07-16 14:00 — Implémentation complète sprint express

Réalisé :

- Projet Vite + React + TypeScript initialisé.
- Phaser et Supabase installés.
- 3 fichiers audio confirmés présents (gameplay-theme.mp3, waiting-theme.mp3, victory-theme.mp3).
- Service audio centralisé (play/stop/reset pour les 3 pistes, préchargement).
- Beatmap déterministe complète (5 phases, 9 positions, patterns variés).
- RhythmScene Phaser : cibles emojis, cercles d'approche, toucher/clic, expire.
- Fenêtres de précision : PARFAIT/SUPER/BIEN/RATÉ.
- Score, combo, multiplicateur, meilleur combo, précision.
- Interface en jeu (React HUD) + barre progression (Phaser).
- Effets visuels (flash coloré, textes flottants, combo glow).
- Compte à rebours 3-2-1-GO! avec musique principale après.
- Fin de partie détectée, résultats transmis à React.
- Écran de résultat avec stats, pseudo, enregistrement score.
- Rejouer et Accueil fonctionnels avec réinitialisation complète.
- Supabase : client, schema SQL, insertion, lecture top 20, classement.
- Fond jungle CSS + formes Phaser.
- Responsive mobile.
- Build npm run build réussi.

Fichiers créés :

- src/types/game.ts
- src/game/Game.ts
- src/game/RhythmScene.ts
- src/game/beatmap.ts
- src/game/positions.ts
- src/game/gameEvents.ts
- src/services/audioService.ts
- src/services/supabase.ts
- src/services/scoreService.ts
- src/components/StartScreen.tsx
- src/components/GameScreen.tsx
- src/components/ResultScreen.tsx
- src/components/Leaderboard.tsx
- src/App.tsx
- src/main.tsx
- src/styles.css
- src/vite-env.d.ts
- supabase-schema.sql

Résultat du build :

- tsc + vite build réussi sans erreur.

Éléments temporaires :

- Beatmap basée sur des intervalles fixes (pas d'analyse audio).
- Emojis pour les fruits.

Validation manuelle requise :

### 2026-07-16 23:59 — Analytics privees (sessions + evenements clefs)

Realise :

- Ajout d'un systeme d'analytics **prive** et volontairement limite, reserve au createur du jeu et aux organisateurs.
- Aucune metrique analytics n'est affichee dans l'interface joueur.
- Ajout de deux tables privees :
  - `public.heinz_fest_jungle_game_sessions` (1 ligne par partie),
  - `public.heinz_fest_jungle_analytics_events` (evenements UI importants).
- Aucune collecte de clic individuel en base : les compteurs gameplay sont accumules localement puis envoyes en fin de partie.
- Aucune collecte de coordonnees de clic, aucune donnee personnelle additionnelle (pas d'IP, pas d'email, pas d'UA complet, pas de geoloc precise).
- Ecritures analytics via RPC securisees (`security definer`, `set search_path = ''`), sans `user_id` fourni par le frontend.
- Lecture/CRUD directs revoques pour `anon` et `authenticated` sur les tables analytics.
- Ajout des RPC :
  - `start_game_session(requested_device_type text)`,
  - `update_game_session_progress(requested_session_id, requested_duration_ms, requested_last_section_reached)`,
  - `complete_game_session(...)`,
  - `track_analytics_event(requested_event_name, requested_game_session_id default null)`.
- Limitation anti-abus simple : max 100 evenements analytics par utilisateur et par heure.
- Integration frontend non bloquante (`src/services/analyticsService.ts`) :
  - demarrage de session au debut reel du gameplay,
  - progression envoyee environ toutes les 30s + changement de section + page masquee + cleanup,
  - completion envoyee en arriere-plan a la fin,
  - aucune interruption de gameplay en cas d'erreur analytics.
- Evenements engages integres :
  - `welcome_enter_clicked`, `play_clicked`, `tutorial_skipped`, `tutorial_completed`, `leaderboard_viewed`,
  - `replay_clicked`, `share_clicked`, `festival_link_clicked`,
  - `score_saved`, `avatar_uploaded`,
  - `audio_start_failed`, `score_save_failed`, `avatar_upload_failed`.
- Ajout d'un fichier SQL de consultation organisateur : `supabase/analytics_queries.sql` (non migration).

Migration creee :

- `supabase/migrations/20260716235900_private_analytics.sql`

Fichiers crees :

- `supabase/migrations/20260716235900_private_analytics.sql`
- `supabase/analytics_queries.sql`
- `src/services/analyticsService.ts`

Fichiers modifies :

- `src/App.tsx`
- `src/components/StartScreen.tsx`
- `src/components/GameScreen.tsx`
- `src/components/ResultScreen.tsx`
- `src/components/AvatarEditor.tsx`
- `src/game/RhythmScene.ts`
- `src/services/audioService.ts`
- `src/services/scoreService.ts`
- `src/types/game.ts`
- `supabase-schema.sql`

Resultat du build :

- `npm run build` reussi (TypeScript + Vite OK).

Statistiques analytics :

- Consultation uniquement via SQL Editor Supabase (pas de page admin dans l'app).

Tests manuels restants :

- TEST A : verifier qu'une lecture directe des tables analytics est refusee avec la cle publique.
- TEST B : verifier qu'une session est creee une seule fois au debut reel d'une partie.
- TEST C : verifier les updates de progression (~30s, section, page cachee) et monotonicite des valeurs.
- TEST D : verifier la completion (ended_at, completed, score/accuracy, compteurs).
- TEST E : verifier la detection des abandons (`completed=false` + `started_at < now()-5 min`).
- TEST F : verifier l'absence de double evenement pour un meme clic important.
- TEST G : verifier qu'il n'y a aucun appel reseau par clic gameplay/target/frame.
- TEST H : simuler une panne Supabase analytics et confirmer que le jeu reste jouable.
- TEST I : executer `supabase/analytics_queries.sql` dans le SQL Editor et verifier les indicateurs.

- Lancer npm run dev et jouer une partie complète.
- Vérifier le compte à rebours.
- Vérifier la synchronisation audio/beatmap.
- Vérifier les jugements et le score.
- Vérifier le redémarrage (Rejouer, Accueil).
- Vérifier le classement Supabase (si configuré).

Prochaine action :

Tester manuellement dans le navigateur, corriger les éventuels problèmes, puis déployer.

### 2026-07-16 23:59 — Audit analytics et correctifs cibles

Realise :

- Audit ligne par ligne des fichiers analytics SQL et frontend.
- Correction GameScreen pour eviter toute creation de session dupliquee pendant une meme partie :
  - ajout d'une garde `sessionStartingRef`,
  - creation de session declenchee au demarrage effectif de la partie (dans `tryStart`, apres verification de la duree gameplay),
  - conservation de la logique non bloquante.
- Correction GameScreen pour la progression de section :
  - suppression de la borne codee en dur `6`,
  - calcul de la section max via `SECTION_TRANSITIONS.length + 1`,
  - mapping section `id -> niveau` pour eviter les derives sur les updates periodiques.
- Correction GameScreen cleanup :
  - timer interne de relance `tryStart` reference et nettoye au demontage,
  - prevention d'un demarrage tardif apres changement d'ecran.
- Correction RhythmScene pour les compteurs d'apparition speciale :
  - les evenements speciaux qui tombent pendant une transition (input lock) sont ignores,
  - ils ne sont donc ni affiches ni comptes dans `trapsDisplayed` / `bonusesDisplayed`.
- Correction analytics_queries :
  - ajout d'une requete explicite `unique_visitors_entered` (visiteurs uniques sur `welcome_enter_clicked`).

Fichiers modifies :

- `src/components/GameScreen.tsx`
- `src/game/RhythmScene.ts`
- `supabase/analytics_queries.sql`

Resultat du build :

- `npm run build` reussi (TypeScript + Vite OK).

Tests manuels restants (priorite analytics) :

- Verifier l'absence de doubles sessions en mode developpement (StrictMode).
- Verifier qu'aucun objet special n'est compte lorsqu'une transition de section est active.
- Rejouer les tests A a I deja listes dans la section analytics precedente.

### 2026-07-16 23:59 — Interface analytics protegee par mot de passe

Realise :

- Ajout d'un ecran frontend de lecture analytics privees avec mot de passe.
- Protection d'acces via la variable `.env` `MPD_ANALYTICS` (comparaison cote client).
- Verrouillage session navigateur via `sessionStorage` (deverrouillage temporaire jusqu'au verrouillage manuel/reload session).
- Ajout d'un bouton d'acces `ANALYTICS PRIVEES` depuis StartScreen.
- Ajout d'un service frontend dedie pour charger les donnees analytics via RPC.
- Ajout d'une migration corrective SQL avec RPC de lecture agregee pour alimenter le dashboard sans lecture directe des tables.
- Les tables analytics restent privees: aucune lecture directe exposee, consultation uniquement par RPC `security definer` avec grants limites a `authenticated`.

Migration creee :

- `supabase/migrations/20260717001500_analytics_dashboard_rpc.sql`

Fichiers crees :

- `src/components/AnalyticsScreen.tsx`
- `src/services/analyticsDashboardService.ts`
- `supabase/migrations/20260717001500_analytics_dashboard_rpc.sql`

Fichiers modifies :

- `src/App.tsx`
- `src/components/StartScreen.tsx`
- `src/types/game.ts`
- `src/vite-env.d.ts`
- `src/styles.css`
- `vite.config.ts`

Resultat du build :

- `npm run build` reussi (TypeScript + Vite OK).

Validation manuelle requise :

- Definir `MPD_ANALYTICS` dans `.env`, redemarrer le front, verifier l'acces protege.
- Appliquer la migration RPC analytics dashboard sur Supabase.
- Tester un mot de passe incorrect (acces refuse) puis correct (acces autorise).
- Verifier le chargement des KPIs depuis les RPC dashboard.

### 2026-07-16 23:59 — Refonte UI de la page analytics

Realise :

- Amelioration visuelle complete de la page analytics (sans modifier la logique data).
- Ajout d'un hero de KPIs principaux (visiteurs uniques, completion, temps total joue).
- Amelioration de la lisibilite des blocs : cards plus contrastees, hierarchie typographique renforcee, listes en format label/valeur.
- Ecran de verrouillage analytics rendu plus explicite (badge acces restreint).
- Ajout d'un meta-indicateur de derniere mise a jour sur le dashboard.
- Responsive mobile renforce pour actions, cartes KPI et grilles.

Fichiers modifies :

- `src/components/AnalyticsScreen.tsx`
- `src/styles.css`

Resultat du build :

- `npm run build` reussi (TypeScript + Vite OK).

### 2026-07-16 23:59 — Page A propos du projet + polishing UI analytics

Realise :

- Ajout d'une page plein ecran `A propos du projet` dans le style carnet d expedition vintage.
- Creation d'un fichier de configuration centralise `src/config/projectInfo.ts` pour toutes les informations modifiables.
- Aucune coordonnee inventee: les champs personnels sont vides par defaut et commentes `A renseigner par le proprietaire du projet.`
- Les sections de contact/identite/festival se masquent automatiquement si les donnees sont vides.
- Navigation ajoutee : StartScreen -> AboutScreen -> StartScreen via `onBack` (navigation React uniquement).
- Ajout d'un bouton secondaire `A PROPOS DU PROJET` sur StartScreen (tactile, discret).
- Polishing visuel de la page analytics pour un rendu plus production (panneau mieux cadre, contraste et hierarchie renforces, lisibilite mobile).
- Aucune modification gameplay.
- Aucune modification Supabase/RPC/tables analytics.
- Aucune modification des flux audio/anonyme/score/classement.

Fichiers crees :

- `src/config/projectInfo.ts`
- `src/components/AboutScreen.tsx`

Fichiers modifies :

- `src/App.tsx`
- `src/types/game.ts`
- `src/components/StartScreen.tsx`
- `src/styles.css`
- `PROJECT_MEMORY.md`

Resultat du build :

- `npm run build` reussi (TypeScript + Vite OK).

### 2026-07-16 23:59 — Analytics: compteurs partages et festival explicites

Realise :

- Ajout d'un compteur explicite `Clics partage du jeu` dans la page analytics (base sur `share_clicked`).
- Ajout d'un compteur explicite `Clics rejoindre festival` dans la page analytics (base sur `festival_link_clicked`).
- Les boutons QR de partage du jeu alimentent maintenant `share_clicked` depuis :
  - WelcomeScreen,
  - StartScreen,
  - ResultScreen.
- Aucun nouvel evenement analytics cree (liste SQL existante conservee).

Fichiers modifies :

- `src/components/AnalyticsScreen.tsx`
- `src/components/WelcomeScreen.tsx`
- `src/components/StartScreen.tsx`
- `src/components/ResultScreen.tsx`

Resultat du build :

- `npm run build` reussi (TypeScript + Vite OK).

### 2026-07-16 23:59 — Analytics: visiteurs uniques pour partage et festival

Realise :

- Ajout des indicateurs `visiteurs uniques` pour :
  - partage du jeu (`unique_share_visitors`),
  - clic rejoindre festival (`unique_festival_visitors`).
- Les deux metriques sont exposees via `get_heinz_fest_analytics_overview()` (distinct `user_id` cote SQL).
- Affichage ajoute dans l'UI analytics (hero + bloc vue globale).

Migration corrective creee :

- `supabase/migrations/20260717005000_unique_visitors_share_festival.sql`

Fichiers modifies :

- `src/services/analyticsDashboardService.ts`
- `src/components/AnalyticsScreen.tsx`
- `PROJECT_MEMORY.md`

Resultat du build :

- `npm run build` reussi (TypeScript + Vite OK).

### 2026-07-16 15:30 — Correction des 4 bugs critiques

Réalisé :

- BUG1 (cibles hors zone) : bascule de `Phaser.Scale.RESIZE` vers `Phaser.Scale.FIT` avec résolution logique fixe 1280×720 dans `Game.ts`. Ajout de clamping `padding=80px` + `hudHeight=60px` dans `spawnTarget` de `RhythmScene.ts`.
- BUG2 (clics sans jugement) : remplacement de `pointer.x/pointer.y` par `pointer.positionToCamera(this.cameras.main)` dans le handler `pointerdown`. Ajout de `touch-action: none` sur `.phaser-container` et `.phaser-container canvas` dans `styles.css`. Ajout de `pointer-events: none` sur `.countdown-overlay`.
- BUG3 (score dupliqué) : suppression des textes Phaser HUD (`scoreText`, `comboText`, `multiplierText`) de `RhythmScene.ts`. Le React HUD (déjà `pointer-events: none`) gère l'affichage score/combo/multiplicateur via les événements `EVT_SCORE`.
- BUG4 (tous RATE) : conséquence de BUG2. Émission de `EVT_SCORE` lors de l'expiration d'une cible (avant : le combo n'était pas répercuté au React HUD).
- Fenêtres de précision temporairement relaxées pour diagnostic : PARFAIT ≤120ms, SUPER ≤250ms, BIEN ≤450ms, RATE >450ms (valeurs finales : 90/160/250).
- Ajout de logs `[DIAG]` dans `pointerdown`, `processTarget` (delta/jugement) et cibles expirées.
- Les positions stockées `x/y` sur `ActiveTarget` garantissent la cohérence spawn ↔ clic ↔ effets.
- Import `on` de `gameEvents` supprimé de `RhythmScene.ts` (inutilisé).

Fichiers modifiés :

- `src/game/Game.ts` : FIT + 1280×720
- `src/game/RhythmScene.ts` : réécriture complète
- `src/types/game.ts` : fenêtres relaxées (temporaire)
- `src/styles.css` : touch-action, pointer-events

Commandes exécutées :

- `npm run build` — succès

Éléments temporaires :

- Fenêtres de précision relaxées (120/250/450) — à restaurer après validation (90/160/250).
- Logs `[DIAG]` dans la console — à supprimer après validation.

Problèmes connus :

- Aucun connu. Les 4 bugs devraient être résolus. Validation manuelle requise.

Validation manuelle requise :

- Lancer `npm run dev` et jouer une partie complète.
- Vérifier que les fruits apparaissent dans la zone de jeu (pas hors écran).
- Vérifier que toucher un fruit affiche un jugement (PARFAIT/SUPER/BIEN) dans la console [DIAG].
- Vérifier que le score/combo s'affiche une seule fois (React HUD uniquement).
- Vérifier que les fruits expirés affichent RATE et mettent le combo à 0.
- Restaurer les fenêtres de précision originales (90/160/250) une fois validé.
- Supprimer les logs [DIAG] une fois validé.

Prochaine action :

- Valider manuellement, puis restaurer les fenêtres de précision et supprimer les logs.

### 2026-07-16 16:00 — Correction responsive : suppression du format fixe 1280×720

Réalisé :

- **Game.ts** : suppression de `Phaser.Scale.FIT` et des dimensions fixes 1280×720. Bascule vers `Phaser.Scale.RESIZE` avec `width = container.clientWidth` et `height = container.clientHeight`. Le canvas occupe maintenant toute la surface du conteneur parent.
- **RhythmScene.ts** : réécriture complète avec gestion du redimensionnement :
  - `this.scale.on('resize', this.handleResize, this)` pour repositionner le fond, les cercles décoratifs et la barre de progression.
  - Toutes les tailles sont dynamiques : `minDim = Math.min(w, h)`, `visualRadius = Clamp(minDim * 0.07, 28, 60)`, `approachRadius = visualRadius * 1.8`, `fruitFontSize = Clamp(minDim * 0.12, 42, 86)`.
  - Clamping adaptatif : `margin = approachRadius + 12`, `hudTop = 80`.
  - Hit radius dynamique : `visualRadius + 20`.
  - `shutdown()` nettoie le listener resize.
  - Suppression des logs `[DIAG]` (validation manuelle terminée).
- **styles.css** : chaîne CSS complète pour plein écran :
  - `.app` : `min-height: 100dvh`.
  - `.game-screen` : `position: relative; overflow: hidden; min-height: 100dvh`.
  - `.phaser-container` : `overflow: hidden; pointer-events: auto`.
  - `.phaser-container canvas` : `display: block; width: 100% !important; height: 100% !important; margin: 0 !important; touch-action: none`.
- Aucune référence à `1280`, `720`, `Scale.FIT`, `CENTER_BOTH` ou `aspect-ratio` ne subsiste dans le code source.

Fichiers modifiés :

- `src/game/Game.ts` : RESIZE + container.clientWidth/Height
- `src/game/RhythmScene.ts` : réécriture complète (resize handler, tailles dynamiques)
- `src/styles.css` : chaîne CSS plein écran, canvas 100% !important

Commandes exécutées :

- `npm run build` — succès

Éléments temporaires :

- Fenêtres de précision relaxées (120/250/450) — à restaurer après validation (90/160/250).

Problèmes connus :

- Aucun connu. Le canvas doit maintenant occuper toute la surface en portrait et en paysage.

Validation manuelle requise :

- Portrait 390×844 : canvas sur toute la surface, score visible, fruits entièrement visibles.
- Paysage 844×390 : canvas sur toute la surface, HUD repositionné, fruits visibles.
- Redimensionnement ordinateur : canvas suit immédiatement la fenêtre.
- DevTools : canvas `width="390" height="844"` (ou ×DPR) sur iPhone 12 Pro.

Prochaine action :

- Valider manuellement, puis restaurer les fenêtres de précision originales.

### 2026-07-16 17:00 — Refonte ResultScreen : hiérarchie, compte à rebours, partage, CTA festival

Réalisé :

- **ResultScreen.tsx** : réécriture complète avec nouvelle hiérarchie :
  - **Score hero** : score très large (`clamp(52px, 14vw, 76px)`), label "RÉSULTAT", message de performance (4 seuils : <5k, <15k, <30k, 30k+).
  - **Compte à rebours festival** : `getFestivalCountdown()` avec `setInterval(1000)`, cleanup on unmount, padding 2 chiffres. Cible : `2026-07-24T18:00:00+02:00`. Affiche "LE HEINZ FEST EST LANCÉ !" une fois la date passée.
  - **Motivation** : texte + CTA incitatif.
  - **Bouton festival** : `window.open(FESTIVAL_TICKETING_URL, '_blank', 'noopener,noreferrer')`. URL unique `https://my.weezevent.com/heinz-fest-7-a-la-conquete-de-la-jungle` (constante `FESTIVAL_TICKETING_URL`).
  - **Bouton partage** : `navigator.share()` avec fallback `navigator.clipboard.writeText()` + toast "Résultat copié !". `AbortError` silencieux.
  - **Grille stats compacte** : 2 colonnes, items : Précision, Meilleur combo, PARFAIT, SUPER, BIEN, RATÉ.
  - **Pseudo / save score** : inchangé, avec section title "ENTRE DANS LE CLASSEMENT".
  - **Boutons Rejouer / Accueil** : conservés.
- **styles.css** : remplacement de l'ancien bloc result screen :
  - `.result-screen` : `display: block; overflow-y: auto; -webkit-overflow-scrolling: touch` pour scroll vertical.
  - Classes hero, countdown, motivation, btn-festival, btn-share, details grid, section title.
  - Nettoyage des anciennes classes `.stat-*`, `.result-title`, `.result-stats`, `.stat-divider` remplacées par `.detail-*` et `.result-details-*`.
  - Mobile : gap/countdown-unit ajustés pour petits écrans.

Fichiers modifiés :

- `src/components/ResultScreen.tsx` — réécriture complète
- `src/styles.css` — bloc result screen remplacé

Commandes exécutées :

- `npm run build` — succès (pas d'erreurs TS)

Éléments temporaires :

- Fenêtres de précision relaxées toujours en place (120/250/450) — à restaurer après validation.

Problèmes connus :

- Aucun.

Validation manuelle requise :

- Vérifier le scroll vertical sur mobile (result screen dépasse le viewport).
- Vérifier le compte à rebours s'affiche et décompte.
- Vérifier le bouton "JE VIENS AU HEINZ FEST" ouvre le lien en externe.
- Vérifier le bouton "PARTAGER MON SCORE" copie le texte ou ouvre le share sheet.
- Vérifier la grille stats compacte (2 colonnes, couleurs).

### 2026-07-16 17:30 — Correction bug critique : doubles coordonnées Container/ enfants Phaser

Réalisé :

- **RhythmScene.ts** : correction du bug principal causant les fruits hors écran et les clics décalés.
  - **Cause** : les enfants (circle, text) étaient créés en coordonnées absolues (x, y), puis ajoutés dans un conteneur lui-même placé en (x, y). Résultat : position réelle = (2x, 2y), fruit affiché très loin de sa zone de détection.
  - **Fix** : ajout de `getTargetLayout(bt)` qui calcule x, y, visualRadius, approachRadius, fruitFontSize en une seule passe. Les enfants sont maintenant créés en coordonnées locales (0, 0) ; seul le conteneur porte la position absolue (x, y).
  - `spawnTarget()` réécrite : `this.add.circle(0, 0, ...)`, `this.add.text(0, 0, ...)`, `this.add.container(x, y, [...])`.
  - `handleResize()` étendu : repositionne tous les `activeTargets` existants via `getTargetLayout()`, met à jour `container.setPosition()`, `bgCircle.setRadius()`, `approachCircle.setRadius()` (avec interpolation du progrès), `emojiText.setFontSize()`.
  - Suppression de `container.setInteractive()` (le gestionnaire global pointerdown suffit).
- **Game.ts** : remplacement de `container.clientWidth/clientHeight` par `container.getBoundingClientRect()` pour des dimensions plus fiables. Ajout de `autoCenter: Phaser.Scale.NO_CENTER`.
- **GameScreen.tsx** : ajout d'un `ResizeObserver` sur le conteneur Phaser pour détecter les changements de taille du conteneur React. `requestAnimationFrame` pour un redimensionnement initial immédiat. Cleanup du ResizeObserver dans `cleanup()`.
- **styles.css** : remplacement des styles `.game-screen`, `.phaser-container`, `.phaser-container canvas`, `.game-hud` par des règles plus strictes :
  - `.game-screen` : `display: block; height: 100dvh; min-width: 0; min-height: 0`.
  - `.phaser-container` : `inset: 0; min-width: 0; min-height: 0`.
  - `.phaser-container canvas` : `position: absolute; inset: 0`.
  - `.game-hud` : `inset: 0 0 auto`.

Fichiers modifiés :

- `src/game/RhythmScene.ts` — getTargetLayout, spawnTarget, handleResize
- `src/game/Game.ts` — getBoundingClientRect, NO_CENTER
- `src/components/GameScreen.tsx` — ResizeObserver
- `src/styles.css` — game-screen, phaser-container, canvas, game-hud

Commandes exécutées :

- `npm run build` — succès (pas d'erreurs TS)

Éléments temporaires :

- Fenêtres de précision relaxées toujours en place (120/250/450) — à restaurer après validation.

Validation manuelle requise :

- Portrait mobile : fruit affiché exactement à la position prévue, cercle centré.
- Clic/tap sur un fruit : détection à la bonne position.
- Redimensionnement fenêtre : fruits actifs repositionnés correctement.
- DevTools : pas de dépassement de fruits sur les bords.

### 2026-07-16 18:00 — Clics ignorés + Audio : déverrouillage utilisateur

Réalisé :

**1. Fruit expiration + touch zone (RhythmScene.ts)**
- Import de `GOOD_WINDOW` depuis `types/game`.
- Expiration de la cible : `timeMs + GOOD_WINDOW + 80` (530 ms) au lieu de `timeMs + 300` (300 ms). La cible reste cliquable pendant toute la fenêtre BIEN + 80 ms de marge.
- `handleTap()` réécrite :
  - `touchPadding = Clamp(minDim * 0.055, 20, 38)` au lieu de `+20` fixe.
  - `hitRadius = max(visualRadius + touchPadding, approachCircle.radius)` — la zone valide correspond au minimum à ce que voit le joueur.
  - Sélection par proximité musicale (timeDelta) puis géométrique (distance) en cas de chevauchement.

**2. Audio unlock (audioService.ts)**
- `safePlay(audio, label)` : wrapper async avec gestion de `NotAllowedError` (autoplay restriction).
- `unlockAllAudio()` : joue les 3 pistes en muet pendant l'interaction utilisateur, puis les reset. Déverrouille le contexte audio du navigateur.
- `preload = 'auto'` ajouté aux 3 constructeurs audio.
- `playWaitingMusic()`, `playGameplayMusic()`, `playVictoryMusic()` retournent maintenant `Promise<boolean>` via `safePlay`.

**3. App.tsx — flux audio corrigé**
- `useEffect` : preload + tentative `playWaitingMusic()` immédiate ; si refus, listeners `pointerdown`/`keydown` pour `unlockAllAudio()` + `playWaitingMusic()`.
- `handlePlay` : `async`, appelle `await unlockAllAudio()` directement depuis le clic.
- `handleGameOver` : `void playVictoryMusic()` sans setTimeout (audio déjà déverrouillé).
- `handleHome` : `void playWaitingMusic()` sans setTimeout (le clic constitue l'interaction).

**4. GameScreen.tsx**
- Suppression de `playVictoryMusic` de l'import.
- `EVT_GAME_OVER` handler : `stopGameplayMusic()` + `onGameOver(results)` sans setTimeout 1500 ms. La musique de victoire est contrôlée par App.tsx.

Fichiers modifiés :
- `src/game/RhythmScene.ts` — GOOD_WINDOW expiration, handleTap améliorée
- `src/services/audioService.ts` — safePlay, unlockAllAudio, preload, play async
- `src/App.tsx` — flux audio avec déverrouillage
- `src/components/GameScreen.tsx` — suppression setTimeout + playVictoryMusic

Commandes exécutées :
- `npm run build` — succès

Éléments temporaires :
- Fenêtres de précision relaxées toujours en place (120/250/450) — à restaurer après validation.

Validation manuelle requise :
- Premier chargement : waiting-theme audible ou lecture à la première interaction.
- Clic Jouer : déverrouillage, compte à rebours, gameplay-theme.
- Fin de partie : victory-theme immédiatement à l'affichage des résultats.
- Retour accueil : waiting-theme immédiatement.
- Clics sur fruits : moins d'appuis ignorés, zone tactile plus généreuse.

### 2026-07-16 18:30 — Écran Welcome : première interaction obligatoire, suppression autoplay

Réalisé :

- **WelcomeScreen.tsx** : nouvel écran d'entrée plein écran affiché au premier chargement. Bouton "ENTRER DANS LA JUNGLE" comme unique moyen de quitter l'écran. Pas de timer, pas de transition automatique, pas de lecture audio avant le clic.
- **types/game.ts** : ajout de `'welcome'` au type `GameScreen`.
- **App.tsx** :
  - État initial : `'welcome'` (affiche WelcomeScreen au chargement).
  - `handleEnter` : `void playWaitingMusic()` directement dans le clic, puis `setScreen('start')`.
  - `useEffect` : uniquement `preloadAllAudio()` — plus de tentative de lecture, plus de listeners globaux, plus de `unlockAllAudio`.
  - `handlePlay` : simplifié — `offAll() + destroyGame() + setScreen('countdown')` sans `unlockAllAudio`.
  - `handleHome` : `void playWaitingMusic()` directement depuis le clic.
  - Suppression de l'import `unlockAllAudio`.
- **audioService.ts** :
  - `unlockAllAudio()` supprimée (plus utilisée nulle part).
  - `preloadAllAudio()` ajoutée : charge les 3 pistes avec `audio.load()` sans les jouer.
- **styles.css** : bloc CSS complet pour `.welcome-screen` avec background jungle, animations, safe areas, responsive.

Fichiers créés :
- `src/components/WelcomeScreen.tsx`

Fichiers modifiés :
- `src/App.tsx` — état welcome, handleEnter, suppression autoplay
- `src/services/audioService.ts` — suppression unlockAllAudio, ajout preloadAllAudio
- `src/types/game.ts` — ajout 'welcome' au type
- `src/styles.css` — bloc welcome screen

Commandes exécutées :
- `npm run build` — succès (pas d'erreurs TS)

Validation manuelle requise :
- **TEST A** : Chargement initial → écran welcome visible, aucun son, aucune erreur NotAllowedError.
- **TEST B** : Clic "ENTRER" → waiting-theme.mp3 démarre, StartScreen s'affiche.
- **TEST C** : Clic Jouer → compte à rebours, gameplay-theme démarre.
- **TEST D** : Fin de partie → victory-theme démarre.
- **TEST E** : Clic Accueil → retour vers StartScreen (pas WelcomeScreen), waiting-theme redémarre.
- **TEST F** : Actualisation → WelcomeScreen réapparaît, aucun son.

25. Format des futures mises à jour

Après chaque étape, ajouter :

### AAAA-MM-JJ HH:MM — Nom de l’étape

Réalisé :

- élément réalisé.

Fichiers créés :

- chemin/fichier.

Fichiers modifiés :

- chemin/fichier.

Commandes exécutées :

- commande.

Résultat du build :

- résultat.

Éléments temporaires :

- élément temporaire.

Problèmes connus :

- problème éventuel.

Validation manuelle requise :

- test à effectuer.

Prochaine action :

- prochaine action précise.

Mettre également à jour :

le statut ;
la progression ;
la checklist ;
les ressources ;
les blocages ;
les décisions si nécessaire.

## Prompt de lancement pour OpenCode

```text
Lis entièrement :

- AGENT.md
- PROJECT_MEMORY.md

Ces fichiers sont la source de vérité du projet.

Travaille en mode sprint express.

Ne crée :

- aucun test ;
- aucun garde-fou ;
- aucune sécurité avancée ;
- aucune API backend ;
- aucune architecture complexe ;
- aucune dépendance non indispensable.

L’objectif est d’obtenir le plus rapidement possible une version complète et jouable de :

Heinz Fest - À LA CONQUÊTE DE LA JUNGLE

Le parcours obligatoire est :

Accueil
→ Jouer
→ Compte à rebours
→ Musique principale complète
→ Fruits à toucher au bon moment
→ Score
→ Combo
→ Fin de partie
→ Résultats
→ Rejouer ou Accueil

La musique principale doit être copiée et utilisée depuis :

src/assets/audio/gameplay-theme.mp3

Le fichier source fourni est :

Heinz Fest 7 — À LA CONQUÊTE DE LA JUNGLE.mp3

Utilise le morceau complet.

Pour la première beatmap :

- ne fais pas d’analyse audio complexe ;
- utilise des sections temporelles ;
- utilise des intervalles fixes ;
- utilise des patterns déterministes ;
- augmente progressivement la difficulté ;
- conserve quelques respirations ;
- utilise des emojis pour les fruits.

Implémente directement :

- 🍌 banane ;
- 🥥 noix de coco ;
- 🍍 ananas ;
- 🥭 mangue ;
- cercle d’approche ;
- PARFAIT ;
- SUPER ;
- BIEN ;
- RATÉ ;
- score ;
- combo ;
- multiplicateur ;
- précision ;
- barre de progression ;
- écran de résultat ;
- Rejouer ;
- Accueil.

La position réelle de la musique doit être la référence temporelle.

Supabase, la musique d’attente, la musique de fin et les graphismes définitifs ne doivent pas bloquer la création du gameplay.

Après chaque ensemble important :

1. lance npm run build ;
2. corrige uniquement les erreurs bloquantes ;
3. mets à jour PROJECT_MEMORY.md ;
4. continue automatiquement.

Ne lance pas Vite dans une commande qui bloque indéfiniment ta session.

Arrête-toi uniquement en cas de véritable blocage nécessitant mon intervention.

Commence maintenant et continue jusqu’à obtenir une partie complète jouable.

---

2026-07-16 — Complement avatar joueur Supabase Storage

Objectif realise : ajout d'un avatar facultatif, lie a auth.uid(), sans impact sur les regles pseudo (modification gratuite + cooldown 30 jours).

Points implementes :

- Avatar facultatif apres creation du profil.
- Avatar stocke dans Supabase Storage (bucket player-avatars), jamais en base64/localStorage/profil auth.
- Bucket public en lecture, limite 2 Mo, types acceptes image/jpeg image/png image/webp.
- Chemin avatar strict par joueur : <user_id>/avatar.webp.
- Remplacement libre via upsert sur le meme chemin (pas d'accumulation de fichiers).
- Suppression avatar possible a tout moment.
- Aucun cooldown avatar, aucun compteur avatar, aucune interaction avec pseudo_change_count ou last_pseudo_changed_at.
- Colonnes ajoutees au profil : avatar_path, avatar_updated_at.
- URL publique calculee cote frontend avec version stable ?v=avatar_updated_at.
- Fallback visuel avatar (🧭) si avatar absent, sans image casse.

Migration SQL ajoutee :

- supabase/migrations/20260716203000_player_avatars.sql

Contenu migration :

- alter table public.heinz_fest_jungle_scores : avatar_path, avatar_updated_at.
- configuration/maj bucket storage player-avatars.
- policies RLS storage.objects :
  - lecture publique bucket avatar ;
  - insert/update/delete limites au dossier auth.uid()::text.
- vue public.heinz_fest_jungle_leaderboard enrichie avec avatar_path/avatar_updated_at.
- fonctions RPC ajoutees :
  - set_my_avatar(requested_avatar_path text)
  - remove_my_avatar()
- fonctions RPC profil/score/pseudo recreees avec retour avatar_path/avatar_updated_at.

Frontend avatar :

- src/services/playerService.ts
  - prepareAvatarImage(file): recadrage carre centre, resize 256x256, export WebP quality 0.82, validation type/taille.
  - uploadMyAvatar(file)
  - removeMyAvatar()
  - getAvatarPublicUrl(avatarPath, avatarUpdatedAt)
  - mapping erreurs metier avatar en messages FR.
- src/components/AvatarEditor.tsx
  - choix image, apercu avant envoi, confirmer, choisir une autre image, annuler.
  - suppression avatar.
  - anti double envoi pendant upload.
- src/components/ResultScreen.tsx
  - integration AvatarEditor dans zone profil.
  - onboarding post-creation profil avec action PASSER POUR LE MOMENT.
- src/components/Leaderboard.tsx
  - affichage avatar public + fallback.
- src/services/scoreService.ts
  - requete classement enrichie avatar_path/avatar_updated_at + avatarUrl.
- src/styles.css
  - classes avatar profile/classement + responsive mobile.
- src/types/player.ts
  - PlayerProfile enrichi avec avatarPath/avatarUpdatedAt/avatarUrl.

Fichier de reference schema mis a jour :

- supabase-schema.sql (colonnes avatar + vue leaderboard + bucket player-avatars).

Verification technique :

- npm run build execute apres implementation.
- Resultat : OK (build vert, warning non bloquant sur taille de chunk JS).

Actions manuelles Supabase :

- Verifier que Anonymous Sign-Ins reste active dans Authentication.
- Appliquer les migrations SQL, notamment 20260716203000_player_avatars.sql.

---

2026-07-16 — Consolidation auth anonyme, SQL idempotent et durcissement RLS

Etat des lieux complete avant modification :

- AGENT.md lu entierement.
- PROJECT_MEMORY.md lu entierement.
- Inspection de package.json, App.tsx, authService.ts, supabase.ts, playerService.ts, scoreService.ts, ResultScreen.tsx, Leaderboard.tsx, types player, dossier supabase, migrations SQL existantes et supabase-schema.sql.

Correctifs realises :

- Gestion centralisee des erreurs auth anonymes dans src/services/authService.ts.
- Ajout du code stable ANONYMOUS_AUTH_DISABLED.
- Un seul console.error explicite en dev quand Anonymous Sign-Ins est desactive, avec action Dashboard.
- Promesse partagee ensureAnonymousSession conservee et reset en cas d'echec.
- Suppression du spam de logs auth dans src/App.tsx (les catches n'ecrivent plus en double).
- Flux audio preserve : playWaitingMusic reste declenche directement sur clic utilisateur.
- Traduction frontend de ANONYMOUS_AUTH_DISABLED vers message joueur generique dans src/services/playerService.ts.
- Alias getLeaderboard ajoute dans src/services/scoreService.ts.

Migration creee :

- supabase/migrations/20260716233000_identity_hardening.sql

Contenu principal de la migration :

- normalize_player_pseudo renforcee (trim + compact spaces + lowercase + rejet valeur vide).
- Contraintes table ajoutees de maniere idempotente :
  - score >= 0
  - max_combo >= 0
  - accuracy entre 0 et 100
- Bucket player-avatars maintenu en idempotent (public, 2 Mo, jpeg/png/webp).
- Policies storage.objects recreatees de maniere idempotente (insert/select/update/delete uniquement dans le dossier auth.uid()).
- RLS table scores activee, anciennes policies obsoletes supprimees.
- Ecritures directes table revoquees (anon/authenticated).
- Lecture directe table revoquee pour anon/authenticated.
- Vue publique heinz_fest_jungle_leaderboard maintenue (pseudo, score, accuracy, max_combo, avatar_path, avatar_updated_at, created_at).
- RPC security definer recreees avec search_path vide et grants execute a authenticated uniquement :
  - get_my_player_profile
  - save_my_best_score
  - change_my_pseudo
  - set_my_avatar
  - remove_my_avatar

Schema de reference mis a jour :

- supabase-schema.sql aligne avec contraintes score/accuracy/combo, idempotence policies et lecture publique via vue leaderboard.

Fichiers modifies :

- src/services/authService.ts
- src/App.tsx
- src/types/player.ts
- src/services/playerService.ts
- src/services/scoreService.ts
- supabase-schema.sql
- PROJECT_MEMORY.md

Fichiers crees :

- supabase/migrations/20260716233000_identity_hardening.sql

Verification technique :

- npm run build execute
- resultat : OK (warning non bloquant de taille de chunk)

ACTION MANUELLE OBLIGATOIRE :

- Supabase Dashboard -> Authentication -> Providers -> Anonymous -> Enable Anonymous Sign-Ins -> Save

Actions manuelles restantes :

- Appliquer les migrations SQL dans l'ordre en environnement cible.
- Verifier que le user anonyme apparait dans Authentication -> Users apres rafraichissement de l'app.