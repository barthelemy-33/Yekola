import { useParams } from 'react-router'
import { CoursePath } from '../components/path/course_path.tsx'

/** Chemin d'un cours : /cours/:slug (ouvert aux visiteurs). */
export default function Course() {
  const { slug = '' } = useParams()
  return <CoursePath key={slug} slug={slug} />
}
