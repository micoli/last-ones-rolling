import type { DifficultyId } from '../content/difficulty.ts'
import type { ColorId, GenderId, ModelId, PartId } from '../content/outfits.ts'
import type { SettingId } from '../content/settings.ts'
import type { BossId, HintId, WeaponId } from '../content/types.ts'
import type { UpgradeId } from '../content/upgrades.ts'

const settings: Record<SettingId, string> = {
  suburb: 'Autoroute de banlieue',
  industry: 'Zone industrielle',
  bridge: 'Pont suspendu',
  tunnel: 'Tunnel',
  snow: 'Ville enneigée',
  desert: 'Désert',
  harbour: 'Port',
  jungle: 'Jungle',
  base: 'Base militaire',
  ruins: 'Ville en ruine',
}

const weapons: Record<WeaponId, string> = {
  pistol: 'Pistolet',
  smg: 'Mitraillette',
  shotgun: 'Fusil à pompe',
  minigun: 'Minigun',
  flamethrower: 'Lance-flammes',
  rocket: 'Lance-roquettes',
}

const bosses: Record<BossId, string> = {
  towman: 'Le Dépanneur',
  boilerman: 'Le Chaudronnier',
  anchor: 'L’Ancre',
  mole: 'La Taupe',
  snowplough: 'Le Chasse-neige',
  driller: 'Le Foreur',
  crane: 'Le Grutier',
  logger: 'Le Bûcheron',
  sergeant: 'L’Adjudant',
  wrecker: 'Le Démolisseur',
}

const hints: Record<HintId, string> = {
  steer: 'Glisse le doigt pour diriger l’escouade. Elle tire toute seule.',
  charge: 'Tire sur un portail pour augmenter sa valeur.',
  crate: 'Détruis la caisse pour prendre l’arme. Ne la percute pas !',
  divider: 'Choisis ton côté avant le muret.',
  multiply: '×2 ou +8 ? Compte tes survivants.',
  boss: 'Quitte les zones rouges avant l’impact !',
  trap: 'Contourne les pièges : ils tuent ceux qui marchent dessus.',
  gunner: 'Quitte la ligne rouge avant la rafale !',
  vehicle: 'Détruis la caisse pour prendre le camion : il encaisse à la place des survivants.',
  roadblock: 'Détruis le barrage avant de l’atteindre, ou tout s’arrête !',
}

const upgrades: Record<UpgradeId, { name: string; effect: string }> = {
  survivors: { name: 'Renforts', effect: '+{value} au départ' },
  damage: { name: 'Munitions', effect: '+{value} % de dégâts' },
  rate: { name: 'Mécanique', effect: '+{value} % de cadence' },
  coins: { name: 'Récupération', effect: '+{value} % de pièces' },
}

const difficulties: Record<DifficultyId, string> = { easy: 'Facile', medium: 'Moyen', hard: 'Difficile', inferno: 'Inferno' }

const models: Record<ModelId, string> = {
  infantry: 'Fantassin',
  paratrooper: 'Parachutiste',
  commando: 'Forces spéciales',
  adventurer: 'thyfha4Joan',
}

const genders: Record<GenderId, string> = { woman: 'Femme', man: 'Homme' }

const parts: Record<PartId, string> = { skin: 'Peau', top: 'Haut du treillis', trousers: 'Bas du treillis', helmet: 'Casque' }

const colors: Record<ColorId, string> = {
  porcelain: 'Porcelaine',
  peach: 'Pêche',
  honey: 'Miel',
  bronze: 'Bronze',
  chestnut: 'Châtaigne',
  ebony: 'Ébène',
  sand: 'Sable',
  khaki: 'Kaki',
  drab: 'Olive',
  slate: 'Ardoise',
  navy: 'Bleu marine',
  azure: 'Azur',
  black: 'Noir',
  grey: 'Gris',
  white: 'Blanc',
  rust: 'Rouille',
  burgundy: 'Bordeaux',
}

export const fr = {
  title: 'Last Ones Rolling',
  play: 'Jouer',
  level: 'Niveau {id}',
  levels: 'Niveaux',
  workshop: 'Atelier',
  options: 'Réglages',
  back: 'Retour',
  coins: '{count} pièces',
  survivors: '{count} survivants',
  pause: 'Pause',
  resume: 'Reprendre',
  restart: 'Recommencer',
  quit: 'Quitter le niveau',
  won: 'Route dégagée !',
  lost: 'Plus personne…',
  crashed: 'Écrasés sur le barrage !',
  lostAt: 'Arrêtés à {share} % de la route',
  home: '{count} survivants à l’arrivée',
  nextStar: 'Encore {count} pour l’étoile suivante',
  earned: '+{count} pièces',
  next: 'Niveau suivant',
  retry: 'Réessayer',
  campaignOver: 'Tu as parcouru les {count} niveaux.',
  locked: 'Niveau {id}, verrouillé',
  previousLevels: 'Niveaux précédents',
  nextLevels: 'Niveaux suivants',
  missing: 'Niveau indisponible',
  missingAdvice: 'Impossible de le télécharger. Vérifie la connexion, puis réessaie.',
  stars: '{count} étoiles sur 3',
  owned: 'Palier {step} sur {steps}',
  buy: 'Acheter pour {price} pièces',
  full: 'Complet',
  tooDear: 'Il manque {count} pièces',
  buyConfirm: 'Toucher encore pour payer {price} pièces',
  upgradeShelf: 'Améliorations',
  outfitShelf: 'Tenues',
  wardrobe: 'Garde-robe',
  workClothes: 'Tenue de chantier',
  newOutfit: 'Nouvelle tenue',
  outfitRule: 'L’essayage est gratuit. Chaque tenue se paie au prix de son modèle, et une tenue achetée ne se modifie plus.',
  outfitOwned: 'Cette tenue est déjà dans ta garde-robe.',
  model: 'Modèle',
  gender: 'Genre',
  difficulty: 'Difficulté',
  sound: 'Sons',
  vibration: 'Vibrations',
  language: 'Langue',
  leaderboard: 'Classement',
  playerName: 'Pseudo',
  leaderboardRule:
    'Ton pseudo et tes étoiles sont envoyés aux autres joueurs, qui en gardent une copie même si tu quittes le classement. La connexion est directe : ils peuvent voir ton adresse IP.',
  leaderboardEmpty: 'Personne pour l’instant. Gagne un niveau pour ouvrir le classement.',
  nameMissing: 'Choisis un pseudo dans les réglages pour rejoindre le classement.',
  on: 'Oui',
  off: 'Non',
  erase: 'Effacer ma progression',
  eraseConfirm: 'Toucher encore pour tout effacer',
  install: 'Installer le jeu',
  installIos: 'Pour installer : Partager, puis « Sur l’écran d’accueil ».',
  update: 'Nouvelle version disponible',
  updateNow: 'Mettre à jour',
  noWebgl: 'Ce navigateur ne peut pas afficher la 3D. Essaie avec un autre navigateur ou une version plus récente.',
  source: 'Code source',
  settings,
  weapons,
  bosses,
  hints,
  upgrades,
  difficulties,
  models,
  genders,
  parts,
  colors,
}

export type Messages = typeof fr
