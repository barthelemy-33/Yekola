import { type SchemaRules } from '@adonisjs/lucid/types/schema_generator'

/**
 * Règles de génération de database/schema.ts (régénéré à chaque migration).
 *
 * - Colonnes à valeurs fixes : typées avec les unions de #types/content
 *   (au lieu de `string`), pour que TypeScript détecte les fautes de frappe.
 * - Colonnes secrètes : `serializeAs: null`, pour ne jamais être envoyées
 *   au navigateur par accident (bonnes réponses, solutions, vérifications).
 */
const typesImport = (name: string) => [{ source: '#types/content', typeImports: [name] }]

/**
 * Le générateur ajoute lui-même `| null` aux colonnes nullables.
 */
const typed = (name: string) => {
  return { tsType: name, imports: typesImport(name), decorators: [{ name: '@column' }] }
}

const onboardingTyped = (name: string) => {
  return {
    tsType: name,
    imports: [{ source: '#types/onboarding', typeImports: [name] }],
    decorators: [{ name: '@column' }],
  }
}

const hidden = (tsType: string, imports: { source: string; typeImports: string[] }[] = []) => {
  return { tsType, imports, decorators: [{ name: '@column', args: { serializeAs: null } }] }
}

export default {
  tables: {
    users: {
      columns: {
        locale: typed('Language'),
        onboarding_goal: onboardingTyped('OnboardingGoal'),
        onboarding_experience: onboardingTyped('OnboardingExperience'),
        onboarding_daily_minutes: onboardingTyped('OnboardingDailyMinutes'),
        onboarding_source: onboardingTyped('OnboardingSource'),
        avatar: {
          tsType: 'Avatar',
          imports: [{ source: '#types/avatar', typeImports: ['Avatar'] }],
          decorators: [{ name: '@column' }],
        },
      },
    },
    courses: {
      columns: { language: typed('Language'), category: typed('CourseCategory') },
    },
    levels: {
      columns: { difficulty: typed('Difficulty') },
    },
    lessons: {
      columns: { kind: typed('LessonKind') },
    },
    lesson_steps: {
      columns: {
        type: typed('StepType'),
        code_language: typed('CodeLanguage'),
      },
    },
    quiz_options: {
      columns: { is_correct: hidden('boolean') },
    },
    level_exercises: {
      columns: {
        language: typed('CodeLanguage'),
        type: typed('ExerciseType'),
        checks: hidden('ExerciseCheck[]', typesImport('ExerciseCheck')),
        solution: hidden('string'),
      },
    },
    user_progress: {
      columns: { validation_method: typed('ValidationMethod') },
    },
  },
} satisfies SchemaRules
