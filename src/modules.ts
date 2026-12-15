export const modules = {
  reception:{title:'接待角',group:'会谈沟通',purpose:'接待学生、进行月度沟通，有需要时与家长确认。'},
  desk:{title:'规划信息表',group:'会谈准备',purpose:'查看学生提交的基本信息和资料，摘录关键信息，准备会谈问题。'},
  handbook:{title:'规划红宝书',group:'专业研究',purpose:'查阅英国本科申请手册、课程样例和官方来源。'},
  cases:{title:'案例库',group:'录取纪念墙',purpose:'回看往届学生的月度沟通案例。案例均为虚构。'},
  plan:{title:'月度计划',group:'方案设计',purpose:'分别安排学生与规划师的任务，共同会谈同步占用双方日历。'},
  delivery:{title:'交付月度记录',group:'方案交付',purpose:'核对月度行动、执行时间和下次回看的成果。'},
  mail:{title:'信箱',group:'来往信件',purpose:'查看学校说明、考试通知与学生留信。'},
  followup:{title:'林露的第二页',group:'第二章',purpose:'回看第一次沟通的结果，再确认这个月的行动。'},
  agenda:{title:'本次预约',group:'月度沟通',purpose:'查看准备时段、会谈待办和交付进度。'},
  feedback:{title:'月度沟通回应',group:'交付反馈',purpose:'查看学生与家长对本次安排的具体感受、认可与疑问。'},
  report:{title:'专业复盘',group:'结案评价',purpose:'回看达成情况、未评估的能力和内部行动记录。'},
  collection:{title:'学生纪念册',group:'故事收集',purpose:'重读已收录的学生来信，读完本次来信后可重新体验首关。'},
  closet:{title:'布置事务所',group:'家具布置',purpose:'用松果币购置家具，将已拥有的摆设放进房间或收回。'},
  ledger:{title:'经营账本',group:'经营收支',purpose:'核对委托收入、家具支出和当前松果币余额。'},
  settings:{title:'游戏设置',group:'游戏选项',purpose:'控制场景动效，查看操作指南。'},
  help:{title:'操作指南',group:'玩法帮助',purpose:'了解各功能区的用途、工作时段与关卡操作。'}
} as const

export type Panel = keyof typeof modules
