export type AppView =
  | 'home'
  | 'textiles'
  | 'tamil-nadu'
  | 'patterns'
  | 'techniques'
  | 'history'
  | 'map'
  | 'artisans'
  | 'festivals'
  | 'compare'
  | 'quiz'
  | 'resources'
  | 'dashboard'
  | 'favorites'
  | 'profile'
  | 'feedback'
  | 'admin';

export interface UserStats {
  favoritesCount: number;
  quizzesTaken: number;
  bestQuizScore: number;
  savedResources: number;
  feedbackCount: number;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  bio: string;
  city: string;
  state: string;
  preferredRegion: string;
  preferredCraft: string;
  avatarHue: number;
  createdAt: string;
  stats?: UserStats;
}

export interface ColorSwatch {
  name: string;
  hex: string;
  source?: string;
}

export interface Textile {
  id: number;
  slug: string;
  name: string;
  originState: string;
  originCity: string;
  region: string;
  isTamilNadu: boolean;
  category: string;
  giTagged: boolean;
  giYear: string;
  fiber: string;
  loomType: string;
  techniqueName: string;
  dyeType: string;
  textureDrape: string;
  weightGsm: string;
  priceRange: string;
  motifStyle: string;
  motifs: string[];
  colors: ColorSwatch[];
  festivals: string[];
  careInstructions: string;
  shortDescription: string;
  historyNote: string;
  mapX: number;
  mapY: number;
  featured: boolean;
  isFavorite: boolean;
  createdAt: string;
}

export interface PatternItem {
  id: number;
  slug: string;
  name: string;
  localName: string;
  originRegion: string;
  category: string;
  svgKey: string;
  symbolism: string;
  technique: string;
  era: string;
  associatedTextiles: string[];
  palette: ColorSwatch[];
  weaveNotes: string;
  description: string;
}

export interface Artisan {
  id: number;
  name: string;
  cluster: string;
  state: string;
  isTamilNadu: boolean;
  specialty: string;
  experienceYears: number;
  recognition: string;
  loomType: string;
  bio: string;
  signatureWork: string;
  avatarHue: number;
  textileSlug: string;
}

export interface TechniqueStep {
  step: number;
  title: string;
  detail: string;
}

export interface Technique {
  id: number;
  slug: string;
  name: string;
  region: string;
  loomType: string;
  complexity: string;
  timePerPiece: string;
  summary: string;
  steps: TechniqueStep[];
  associatedTextiles: string[];
  svgDiagramKey: string;
}

export interface HistoryEra {
  id: number;
  period: string;
  title: string;
  regionFocus: string;
  summary: string;
  keyMilestones: string[];
  linkedTextiles: string[];
  sortOrder: number;
}

export interface FestivalItem {
  id: number;
  slug: string;
  name: string;
  region: string;
  season: string;
  auspiciousColors: string[];
  culturalSignificance: string;
  stylingNotes: string;
  textileSlugs: string[];
}

export interface LearningResource {
  id: number;
  title: string;
  resourceType: string;
  level: string;
  durationMins: number;
  regionTag: string;
  summary: string;
  content: string;
  keyTerms: string[];
  bookmarked: boolean;
  completed: boolean;
}

export interface QuizQuestion {
  id: number;
  category: string;
  difficulty: string;
  question: string;
  options: string[];
}

export interface QuizReviewItem {
  questionId: number;
  question: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizSubmitResult {
  attemptId: number | null;
  score: number;
  total: number;
  percentage: number;
  rank: string;
  saved: boolean;
  review: QuizReviewItem[];
}

export interface QuizAttempt {
  id: number;
  category: string;
  score: number;
  total: number;
  percentage: number;
  createdAt: string;
}

export interface FeedbackItem {
  id: number;
  userName?: string;
  userEmail?: string;
  category: string;
  rating: number;
  textileName: string;
  subject: string;
  message: string;
  status: 'Pending' | 'Reviewed' | 'Resolved';
  adminReply: string;
  createdAt: string;
}

export interface CatalogSummary {
  totalTextiles: number;
  tamilNaduTextiles: number;
  giTaggedCount: number;
  totalPatterns: number;
  totalArtisans: number;
  statesCount: number;
}

export interface UserDashboardData {
  stats: UserStats;
  favorites: Textile[];
  quizHistory: QuizAttempt[];
  savedResources: LearningResource[];
  myFeedback: FeedbackItem[];
  recommendations: Textile[];
}

export interface AdminOverviewData {
  metrics: {
    totalUsers: number;
    totalTextiles: number;
    tamilNaduTextiles: number;
    totalFavorites: number;
    quizAttempts: number;
    avgQuizScore: number;
    pendingFeedback: number;
  };
  users: Array<{
    id: number;
    name: string;
    email: string;
    role: string;
    city: string;
    state: string;
    preferredRegion: string;
    createdAt: string;
    favoritesCount: number;
    quizCount: number;
  }>;
  feedback: FeedbackItem[];
  textiles: Textile[];
}
