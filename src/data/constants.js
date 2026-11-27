export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Artificial Intelligence & Data Science',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Biomedical Engineering',
  'Architecture',
  'MBA',
  'MCA',
  'Other',
]

// Batch years from the current year + 4 (current students) back to 1990
export function getBatchYears() {
  const latest = new Date().getFullYear() + 4
  const years = []
  for (let y = latest; y >= 1990; y--) years.push(y)
  return years
}

// Quick-add suggestions in the skills box
export const SUGGESTED_SKILLS = [
  'React', 'Python', 'Java', 'Data Science', 'Machine Learning', 'Cloud',
  'Product Management', 'Marketing', 'Finance', 'Design',
]