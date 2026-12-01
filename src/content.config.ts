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
  }),
});

export const collections = { articles };
