import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const prix = z.union([z.string(), z.array(z.string().nullable())]);

const plat = z.object({
  nom: z.string(),
  prix,
  description: z.string().optional(),
  detail: z.string().optional(),
  supplement: z.string().optional(),
});

/** La carte : un fichier YAML par catégorie dans `src/content/carte/`. */
const carte = defineCollection({
  loader: glob({ pattern: "*.yaml", base: "./src/content/carte" }),
  schema: z
    .object({
      titre: z.string(),
      ordre: z.number(),
      groupe: z.enum(["cucina", "bevande"]),
      intro: z.string().optional(),
      colonnes: z.array(z.string()).optional(),
      plats: z.array(plat).optional(),
      sousSections: z.array(z.object({ titre: z.string(), plats: z.array(plat) })).optional(),
    })
    .refine((c) => c.plats || c.sousSections, "Une catégorie doit contenir `plats` ou `sousSections`."),
});

const heure = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Format attendu : HH:MM");
const jour = z.enum(["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]);

const horaires = defineCollection({
  loader: file("./src/content/horaires.yaml"),
  schema: z.object({
    resume: z.string(),
    services: z.array(z.object({ nom: z.string(), debut: heure, fin: heure })),
    joursFermes: z.array(jour),
    exceptions: z.array(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        ferme: z.boolean().optional(),
        note: z.string().optional(),
        services: z.array(z.object({ debut: heure, fin: heure })).optional(),
      }),
    ),
  }),
});

const infos = defineCollection({
  loader: file("./src/content/infos.yaml"),
  schema: z.object({
    nom: z.string(),
    signature: z.string(),
    devise: z.string(),
    descriptionCourte: z.string(),
    adresse: z.object({ rue: z.string(), codePostal: z.string(), ville: z.string(), pays: z.string() }),
    geo: z.object({ lat: z.number(), lng: z.number() }),
    telephone: z.string(),
    telephoneInternational: z.string(),
    email: z.email().nullable(),
    instagram: z.url().nullable(),
    reservation: z.object({ service: z.string(), restaurantId: z.string(), url: z.url() }),
    siteUrl: z.url(),
    siret: z.string(),
    conception: z.string(),
    conceptionUrl: z.url(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/pages" }),
  schema: z
    .object({
      titre: z.string(),
      seoTitre: z.string(),
      description: z.string(),
      citation: z.string().optional(),
      prix: z.string().optional(),
      menu: z.array(z.object({ titre: z.string(), choix: z.array(z.string()) })).optional(),
      sections: z.record(z.string(), z.any()).optional(),
    })
    .loose(),
});

export const collections = { carte, horaires, infos, pages };
