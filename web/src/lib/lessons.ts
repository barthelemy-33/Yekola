import { api } from './api.ts'
import type { AnswerResult, Data, Lesson } from './types.ts'

/** Contenu d'une leçon (élève connecté et inscrit ; la marque « déjà ouverte »). */
export async function fetchLesson(id: number): Promise<Lesson> {
  const response = await api.get<Data<Lesson>>(`/lessons/${id}`)
  return response.data
}

/** Démarre un essai du QCM (l'essai laissé à moitié ne compte plus). */
export async function startQuiz(lessonId: number): Promise<void> {
  await api.post(`/lessons/${lessonId}/quiz/start`)
}

/**
 * Envoie une réponse. Si elle se perd (pas de réseau), on peut la renvoyer
 * telle quelle : le serveur donne le même résultat, sans compter deux fois.
 */
export async function sendAnswer(
  lessonId: number,
  questionId: number,
  optionId: number
): Promise<AnswerResult> {
  const response = await api.post<Data<AnswerResult>>(`/lessons/${lessonId}/quiz/answer`, {
    questionId,
    optionId,
  })
  return response.data
}
