export type Language = "en" | "te";

export type ArticleTemplate =
  | "template_1"
  | "template_2"
  | "template_3"
  | "template_4";

export type ArticleStatus = "draft" | "review" | "published" | "archived";

export interface Category {
  id: string;
  name: string;
  slug: string;
  language: Language;
  description?: string | null;
}

export interface CategoryArticleCount {
  category: Category;
  count: number;
}

export interface AdminArticleStats {
  total: number;
  published: number;
  review: number;
  draft: number;
  archived: number;
  uncategorized: number;
  byCategory: CategoryArticleCount[];
}

export interface Author {
  id: string;
  name: string;
  email?: string;
  bio?: string | null;
  avatar_url?: string | null;
  role: "editor" | "reporter" | "bot";
  credentials?: string | null;
  expertise?: string | null;
}

export interface ArticleSource { title: string; url: string }
export interface EditorialFields {
  cover_alt?: string | null;
  image_credit?: string | null;
  sources?: ArticleSource[];
  original_reporting?: string | null;
  editorial_reviewed?: boolean;
  ai_assisted?: boolean;
  reviewer_id?: string | null;
  content_kind?: "news" | "analysis" | "opinion" | "sponsored";
  sponsor_name?: string | null;
  correction_note?: string | null;
}

export interface Article extends EditorialFields {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content: string;
  cover_image: string | null;
  enable_gallery?: boolean;
  gallery_images?: string[] | null;
  template: ArticleTemplate;
  language: Language;
  status: ArticleStatus;
  views: number;
  published_at: string | null;
  created_at: string;
  updated_at?: string;
  source_url?: string | null;
  category_id?: string | null;
  author_id?: string | null;
  categories?: Category | null;
  authors?: Author | null;
  reviewers?: Author | null;
}

export type ArticleListItem = Pick<
  Article,
  | "id"
  | "title"
  | "slug"
  | "summary"
  | "cover_image"
  | "cover_alt"
  | "language"
  | "status"
  | "views"
  | "published_at"
  | "created_at"
  | "updated_at"
  | "category_id"
  | "author_id"
  | "categories"
  | "authors"
  | "sources"
  | "reviewer_id"
  | "editorial_reviewed"
>;

export interface BreakingNewsItem {
  id: string;
  headline: string;
  url: string | null;
  is_active: boolean;
  expires_at?: string | null;
  created_at: string;
}

export type ArticleFormInput = Pick<
  Article,
  | "title"
  | "slug"
  | "summary"
  | "content"
  | "cover_image"
  | "enable_gallery"
  | "gallery_images"
  | "language"
  | "template"
  | "status"
  | "category_id"
> & EditorialFields & {
  source_url?: string | null;
  author_id?: string | null;
};

export type CategoryFormInput = Pick<
  Category,
  "name" | "slug" | "language" | "description"
>;

export type BreakingNewsFormInput = Pick<
  BreakingNewsItem,
  "headline" | "url" | "is_active" | "expires_at"
>;
