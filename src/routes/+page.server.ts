import { fail } from "@sveltejs/kit";

import { listExperiences, TEMPLATE_PREVIEW_ID } from "$lib/experiences/catalog";
import { createExperienceScaffold } from "$lib/experiences/scaffold.server";
import { draftExperienceWithOpencode } from "$lib/opencode/draft-experience-with-opencode.server";
import type { Actions } from "./$types";

export function load() {
  return {
    experiences: listExperiences().map((experience) => ({
      id: experience.id,
      name: experience.name,
      description: experience.description,
      version: experience.version,
      author: experience.author,
      thumbnail: experience.thumbnail,
    })),
    templatePreview: {
      id: TEMPLATE_PREVIEW_ID,
      name: "Template Preview",
      description: "Fly the current builder template directly.",
    },
  };
}

export const actions: Actions = {
  createExperience: async ({ request }) => {
    const formData = await request.formData();
    const title = String(formData.get("title") ?? "").trim();
    const keywords = String(formData.get("keywords") ?? "").trim();

    if (!title) {
      return fail(400, {
        createExperienceError: "Bitte einen Titel eingeben.",
        title,
        keywords,
      });
    }

    const created = await createExperienceScaffold({
      title,
      keywords,
    });

    try {
      const draft = await draftExperienceWithOpencode({
        experienceId: created.id,
        title: created.name,
        keywords: created.keywords,
      });

      return {
        createdExperienceId: created.id,
        createdExperienceName: created.name,
        createExperienceMessage: draft.answer,
      };
    } catch (error) {
      return {
        createdExperienceId: created.id,
        createdExperienceName: created.name,
        createExperienceMessage:
          error instanceof Error
            ? error.message
            : "Experience wurde erstellt, aber OpenCode konnte sie nicht ergänzen.",
      };
    }
  },
};
