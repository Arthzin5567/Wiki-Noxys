import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { articleTypes } from "./utils/article-types";

const articles = defineCollection({
  loader: glob({
    base: "./src/content/articles",
    pattern: "**/*.md",
  }),

  schema: z.object({
    // Informações básicas
    title: z.string(),
    description: z.string(),
    type: z.enum(articleTypes),
    /** Slug do artigo de personagem ao qual esta página satélite pertence. */
    parentCharacter: z.string().trim().min(1).optional(),
    /** Imagens apresentadas quando o artigo é uma galeria de personagem. */
    gallery: z
      .array(
        z.object({
          src: z
            .string()
            .regex(
              /^\/images\/characters\/[^?#]+$/,
              "Use um caminho local de imagem do personagem.",
            ),
          alt: z.string().trim().min(1),
          caption: z.string().trim().min(1),
        }),
      )
      .optional(),

    location: z
      .discriminatedUnion("kind", [
        z.object({
          kind: z.literal("realm"),
        }),
        z.object({
          kind: z.literal("province"),
          parentRealm: z.string(),
        }),
      ])
      .optional(),

    // Informações complementares
    aliases: z.array(z.string()).default([]),
    categories: z.array(z.string()).default([]),

    // Imagem e informações da caixa lateral
    infobox: z
      .object({
        image: z
          .union([
            z.string(),
            z.object({
              src: z.string(),
              alt: z.string().optional(),
              variants: z
                .array(
                  z.object({
                    label: z.string(),
                    src: z.string(),
                    alt: z.string().optional(),
                  }),
                )
                .default([]),
            }),
          ])
          .optional(),

        // Seções de informações da caixa lateral
        sections: z
          .array(
            z.object({
              title: z.string(),
              fields: z
                .array(
                  z.object({
                    label: z.string(),
                    value: z.string(),
                  }),
                )
                .default([]),
            }),
          )
          .default([]),

        // Campos antigos, mantidos por compatibilidade
        fields: z
          .array(
            z.object({
              label: z.string(),
              value: z.string(),
            }),
          )
          .default([]),
      })
      .optional(),

    // Controle editorial
    updatedAt: z.coerce.date().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }).superRefine((data, context) => {
    const isCharacterSupplement = data.type.startsWith("character-");

    if (isCharacterSupplement && !data.parentCharacter?.trim()) {
      context.addIssue({
        code: "custom",
        message: "Páginas satélite de personagem precisam indicar parentCharacter.",
        path: ["parentCharacter"],
      });
    }

    if (!isCharacterSupplement && data.parentCharacter) {
      context.addIssue({
        code: "custom",
        message: "parentCharacter só pode ser usado em páginas satélite.",
        path: ["parentCharacter"],
      });
    }

    if (
      data.type === "character-gallery" &&
      !data.draft &&
      !data.gallery?.length
    ) {
      context.addIssue({
        code: "custom",
        message: "Uma galeria de personagem precisa conter ao menos uma imagem.",
        path: ["gallery"],
      });
    }

    if (data.type !== "character-gallery" && data.gallery) {
      context.addIssue({
        code: "custom",
        message: "O campo gallery só pode ser usado em galerias de personagem.",
        path: ["gallery"],
      });
    }
  }),
});

export const collections = { articles };
