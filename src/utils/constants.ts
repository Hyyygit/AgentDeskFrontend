export const TICKET_STATUS: Record<number, string> = {
  1: '新建',
  2: '已分诊',
  3: '已完成决策',
  4: '处理中',
  5: '等待人工',
  6: '已解决',
  7: '已关闭',
}

export const TICKET_CATEGORY: Record<number, string> = {
  1: '账号访问',
  2: '系统Bug',
  3: '网络故障',
  4: '财务流程',
  5: '权限申请',
  6: '投诉',
  7: '咨询',
  8: '通用支持',
}

export const TICKET_PRIORITY: Record<number, string> = {
  1: 'P1-紧急',
  2: 'P2-高',
  3: 'P3-中',
  4: 'P4-低',
}

export const TICKET_ACTION_TYPE: Record<number, string> = {
  1: '创建',
  2: '分诊',
  3: '决策',
  4: '处理',
  5: '等待人工',
  6: '解决',
  7: '关闭',
}

export const OPERATOR_TYPE: Record<number, string> = {
  1: '系统',
  2: '用户',
  3: 'Agent',
}

export const SENDER_TYPE: Record<number, string> = {
  1: '用户',
  2: 'Agent',
  3: '人工',
  4: '系统',
}

export const CONVERSATION_STATUS: Record<number, string> = {
  1: '活跃',
  2: '已关闭',
}

export function getTicketStatusTag(status: number): 'info' | 'warning' | 'success' | 'danger' | '' {
  const map: Record<number, 'info' | 'warning' | 'success' | 'danger' | ''> = {
    1: 'info',
    2: 'warning',
    3: 'warning',
    4: '',
    5: 'danger',
    6: 'success',
    7: 'info',
  }
  return map[status] || 'info'
}

export function getTicketPriorityColor(priority: number): string {
  const map: Record<number, string> = {
    1: '#F56C6C',
    2: '#E6A23C',
    3: '#409EFF',
    4: '#909399',
  }
  return map[priority] || '#909399'
}
