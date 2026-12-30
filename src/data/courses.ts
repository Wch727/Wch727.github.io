type Course = {
  title: [string, string]
  note?: string
  repository?: string
}

export const courses: Course[] = [
  { title: ['数据结构与算法', 'Data Structures and Algorithms'] },
  { title: ['人工智能数学基础', 'Mathematical Foundations of AI'] },
  { title: ['人工智能引论', 'Introduction to Artificial Intelligence'] },
]
