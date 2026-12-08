import { defineCourseList } from '#services/content/define'

/**
 * Cours publiés en français, dans l'ordre du catalogue.
 * Retirer un slug de cette liste dépublie le cours (sans rien supprimer).
 */
export default defineCourseList(['html', 'css', 'js'])
