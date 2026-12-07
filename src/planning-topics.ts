export const planningTopics = {
  academic:{label:'学科重点',topics:{
    progress:'学习情况跟进及分析', exams:'大考重要性解析', methods:'学科学习方法建议',
    preparation:'大考备考建议', subjects:'阶段性选课建议', studyPlan:'学习计划制定', goals:'学科目标制定'
  }},
  language:{label:'语言目标',topics:{
    exams:'语言考试类型解析', plan:'语言学习计划制定', methods:'语言学习方法建议', goals:'语言目标制定'
  }},
  enrichment:{label:'背景提升',topics:{
    rationale:'升学逻辑梳理', exploration:'专业探索', projects:'背景提升项目介绍', goals:'背景提升目标制定', competitions:'竞赛介绍'
  }},
  application:{label:'申请解析',topics:{
    cases:'录取案例分析', universities:'选校方案制定', destinations:'多地联申建议', statements:'文书介绍及分析',
    oxbridgeSubjects:'牛剑专业分析', oxbridgeColleges:'牛剑学院讲解', systems:'申请系统填写', information:'升学信息讲解',
    assessments:'笔试介绍', interviews:'面试介绍'
  }}
} as const

export type PlanningTopic = {[K in keyof typeof planningTopics]:{category:K; topic:keyof typeof planningTopics[K]['topics']}}[keyof typeof planningTopics]

export function topicLabel(value:PlanningTopic | null) {
  if(!value)return '协作安排'
  const category=planningTopics[value.category]
  return `${category.label} / ${(category.topics as Record<string,string>)[value.topic]}`
}
