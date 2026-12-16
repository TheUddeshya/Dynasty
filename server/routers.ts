import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { publicProcedure, router, adminProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  uploadFamilyFile,
  getFamilyFiles,
  getAllFamilyFiles,
  deleteFamilyFile,
  getFamilies,
  getFamilyBySlug,
  getPeople,
  getPersonBySlug,
  getPeopleByFamilyId,
  getRelationshipsForPerson,
  getEvidenceForRelationship,
  getSourcesByIds,
} from "./db";
import { storagePut } from "./storage";

export const appRouter = router({
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  files: router({
    uploadFile: adminProcedure
      .input(z.object({
        familyMemberName: z.string(),
        fileName: z.string(),
        fileType: z.enum(["image", "document", "text"]),
        mimeType: z.string(),
        fileData: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const fileBuffer = Buffer.from(input.fileData, "base64");
          const fileKey = `family-files/${input.familyMemberName}/${Date.now()}-${input.fileName}`;

          const { url } = await storagePut(fileKey, fileBuffer, input.mimeType);

          await uploadFamilyFile({
            familyMemberName: input.familyMemberName,
            fileName: input.fileName,
            fileType: input.fileType,
            mimeType: input.mimeType,
            fileKey,
            fileUrl: url,
            fileSize: fileBuffer.length,
            description: input.description,
            uploadedBy: ctx.user.id,
          });

          return { success: true, url };
        } catch (error) {
          console.error("File upload error:", error);
          throw new Error("Failed to upload file");
        }
      }),

    getFilesForMember: publicProcedure
      .input(z.object({ familyMemberName: z.string() }))
      .query(async ({ input }) => {
        return await getFamilyFiles(input.familyMemberName);
      }),

    getAllFiles: adminProcedure.query(async () => {
      return await getAllFamilyFiles();
    }),

    deleteFile: adminProcedure
      .input(z.object({ fileId: z.number() }))
      .mutation(async ({ input }) => {
        await deleteFamilyFile(input.fileId);
        return { success: true };
      }),
  }),

  // Phase 2: read-only domain APIs for people / families / relationships / evidence.
  families: router({
    list: publicProcedure.query(async () => {
      return await getFamilies();
    }),
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await getFamilyBySlug(input.slug);
      }),
  }),

  people: router({
    list: publicProcedure.query(async () => {
      return await getPeople();
    }),
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await getPersonBySlug(input.slug);
      }),
    byFamilyId: publicProcedure
      .input(z.object({ familyId: z.number() }))
      .query(async ({ input }) => {
        return await getPeopleByFamilyId(input.familyId);
      }),
  }),

  relationships: router({
    forPerson: publicProcedure
      .input(z.object({ personId: z.number() }))
      .query(async ({ input }) => {
        return await getRelationshipsForPerson(input.personId);
      }),
    evidenceForRelationship: publicProcedure
      .input(z.object({ relationshipId: z.number() }))
      .query(async ({ input }) => {
        const evidence = await getEvidenceForRelationship(input.relationshipId);
        const sourceIdSet = new Set<number>();
        for (const e of evidence) {
          sourceIdSet.add(e.sourceId);
        }
        const sourceIds = Array.from(sourceIdSet);
        const sources = await getSourcesByIds(sourceIds);
        return { evidence, sources };
      }),
  }),
});

export type AppRouter = typeof appRouter;
