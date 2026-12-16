export type Domain = "Bollywood" | "Business" | "Politics" | "Media" | "Sports" | "Other";

export type Person = {
  id: string; // stable, slug-based
  slug: string;
  name: string;
  familyId: string;
  familyName: string;
  domains: Domain[];
  roles: string[]; // e.g., Actor, Director, Producer, Politician
  bio?: string;
  mentionsRaw: string[]; // from dataset connections[] (not structured)
};

export type Family = {
  id: string;
  slug: string;
  name: string;
  domains: Domain[];
  memberIds: string[];
};

export interface GraphNode {
  id: string;
  name: string;
  profession: string;
  bio?: string;
  connections: string[];
  family: string;
  familyId: string;
  val: number;
  color: string;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  type: "family" | "relationship";
  strength: number;
  color: string;
  relationship?: string;
}

export type GraphData = {
  nodes: GraphNode[];
  links: GraphLink[];
};

export type DynastyData = {
  families: Family[];
  people: Person[];
  familyById: Record<string, Family>;
  personById: Record<string, Person>;
  peopleByFamilyId: Record<string, Person[]>;
  graphData: GraphData;
};

export interface RawMember {
  name: string;
  profession?: string;
  bio?: string;
  connections?: string[];
}

export interface RawFamily {
  family_name: string;
  members: RawMember[];
}
