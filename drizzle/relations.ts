import { families, people, relationships, relationshipEvidence, sources } from "./schema";

// Explicit relation metadata (optional but useful for query builder helpers).
// These can be extended as needed when you add complex queries.

export const peopleRelations = {
  family: {
    relation: "one" as const,
    fields: [people.familyId],
    references: [families.id],
  },
};

export const relationshipsRelations = {
  fromPerson: {
    relation: "one" as const,
    fields: [relationships.fromPersonId],
    references: [people.id],
  },
  toPerson: {
    relation: "one" as const,
    fields: [relationships.toPersonId],
    references: [people.id],
  },
};

export const relationshipEvidenceRelations = {
  relationship: {
    relation: "one" as const,
    fields: [relationshipEvidence.relationshipId],
    references: [relationships.id],
  },
  source: {
    relation: "one" as const,
    fields: [relationshipEvidence.sourceId],
    references: [sources.id],
  },
};
