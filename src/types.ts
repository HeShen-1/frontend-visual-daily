export interface TopicNotes {
  ui?: string;
  ux?: string;
  dx?: string;
  ax?: string;
}

export interface TopicUsage {
  good?: string;
  avoid?: string;
}

export interface TopicItem {
  id: string;
  date: string;
  title: string;
  term: string;
  category: string;
  summary: string;
  principle?: string;
  notes?: TopicNotes;
  usage?: TopicUsage;
  promptRecipe?: string;
  tags?: string[];
  demoPath: string;
  docPath: string;
}

export interface TopicsPayload {
  title: string;
  description: string;
  items: TopicItem[];
}

export type CategoryFilter = 'all' | '视觉质感' | '微交互与动效' | '布局与结构' | 'B端实战' | 'saved';
export type ViewportMode = 'desktop' | 'tablet' | 'mobile';
export type ViewMode = 'bento' | 'list';
