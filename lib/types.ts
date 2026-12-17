export interface ReviewReply {
  text: string;
  date: string;
}

// One `reviewReplies` doc per review: Iryna's reply (`text`, `date`) and/or `hidden: true` when she removed it
export interface ReviewModeration {
  text?: string;
  date?: string;
  hidden?: boolean;
}

export interface Review {
  id?: string;
  name: string;
  text: string;
  rating: number;
  date: string;
  approved?: boolean;
  tourId?: string;
  reply?: ReviewReply;
  hidden?: boolean;
}

export interface Tour {
  id: string;
  slug: string;
  title: string;
  description: string;
  duration: string;
  image: string;
  price?: string;
  languages?: string[];
  highlights?: string[];
  type?: 'individual' | 'corporate' | 'both';
  tags?: string[];
}

export interface GuideInfo {
  name: string;
  bio: string;
  experience: string;
  photo: string;
  specialties?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  content: string;
  date: string;
  readTime: string;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  keywords?: string;
}
