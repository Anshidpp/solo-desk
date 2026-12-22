import { list, useLoad } from '@/services/crm'
import TaskBoard from './TaskBoard'

export default function Tasks() {
  const projects = useLoad(() => list('projects'), 'projects')
  return <TaskBoard projects={projects.data} />
}
