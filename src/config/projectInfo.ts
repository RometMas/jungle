export interface ProjectContactLink {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export interface ProjectInfo {
  projectName: string;
  projectSubtitle: string;
  description: string;

  creatorName: string;
  creatorRole: string;

  email: string;
  phone: string;
  website: string;
  linkedin: string;

  waitingMusicUrl: string;
  gameplayMusicUrl: string;

  companyName: string;

  festivalName: string;
  festivalDates: string;
  festivalLocation: string;

  version: string;

  technologies: string[];
}

export const PROJECT_INFO: ProjectInfo = {
  projectName: 'A LA CONQUETE DE LA JUNGLE',

  projectSubtitle:
    'Une experience interactive creee autour de l univers du Heinz Fest.',

  description:
    'Ce jeu de rythme propose aux participants de partir en expedition, de recuperer du materiel, d eviter les pieges et de retrouver des reliques au fil de la musique.',

  // A renseigner par le proprietaire du projet.
  creatorName: '',
  // A renseigner par le proprietaire du projet.
  creatorRole: '',

  email: 'trois.heures.douze@gmail.com',
  // A renseigner par le proprietaire du projet.
  phone: '',
  // A renseigner par le proprietaire du projet.
  website: '',
  // A renseigner par le proprietaire du projet.
  linkedin: '',

  waitingMusicUrl: 'https://youtu.be/eRrWTVsdHS4',
  gameplayMusicUrl: 'https://youtu.be/JaSzZmU-YRk',

  // A renseigner par le proprietaire du projet.
  companyName: '',

  festivalName: 'Heinz Fest #7',
  festivalDates: '24 et 25 juillet 2026',
  // A renseigner par le proprietaire du projet.
  festivalLocation: '',

  version: '1.0.0',

  technologies: [
    'React',
    'TypeScript',
    'Phaser',
    'Supabase',
    'Vite',
  ],
};
