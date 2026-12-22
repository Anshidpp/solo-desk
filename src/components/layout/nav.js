import { Home, Users, FolderKanban, IndianRupee, UserPlus, CheckSquare, Calendar, Receipt, FileText, Files, BarChart3, StickyNote, Settings } from 'lucide-react'

const item = (to, label, icon) => ({ to, label, icon })

export const mainNav = [
  item('/', 'Home', Home),
  item('/clients', 'Clients', Users),
  item('/projects', 'Projects', FolderKanban),
  item('/finance', 'Finance', IndianRupee),
]

export const moreNav = [
  item('/leads', 'Leads', UserPlus),
  item('/tasks', 'Tasks', CheckSquare),
  item('/calendar', 'Calendar', Calendar),
  item('/invoices', 'Invoices', Receipt),
  item('/proposals', 'Proposals', FileText),
  item('/documents', 'Documents', Files),
  item('/reports', 'Reports', BarChart3),
  item('/notes', 'Notes', StickyNote),
  item('/settings', 'Settings', Settings),
]
