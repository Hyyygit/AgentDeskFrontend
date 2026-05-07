export interface AjaxResult<T = unknown> {
  code: number
  message: string
  data: T
}

export interface TableDataInfo<T = unknown> {
  total: number
  rows: T[]
}

export interface PageParams {
  pageNum?: number
  pageSize?: number
}

// ========== User ==========
export interface UserVO {
  id: number
  userNo: string
  userName: string
  realName: string
  email: string
  phone: string
  department: string
  roleCode: string
  status: number
  tenantId: number
  createTime: string
}

export interface UserDTO {
  id: number
  userNo: string
  userName: string
  realName: string
  email: string
  phone: string
  department: string
  roleCode: string
  status: number
  createTime: string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: UserDTO
}

export interface RegisterRequest {
  username: string
  password: string
  email: string
  realName?: string
  department?: string
}

export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

// ========== Conversation ==========
export interface ConversationVO {
  id: number
  conversationNo: string
  userId: number
  source: number
  status: number
  lastMessageTime: string
  createTime: string
}

export interface ConversationMessageVO {
  id: number
  conversationId: number
  requestId: string
  senderId: number
  senderType: number
  messageType: number
  content: string
  extraJson: string
  createTime: string
}

export interface SendMessageRequest {
  content: string
  conversationId?: number
  messageType?: number
}

export interface MessageFeedbackRequest {
  messageId?: number
  rating?: number
  comment?: string
}

// ========== Ticket ==========
export interface TicketVO {
  id: number
  ticketNo: string
  userId: number
  conversationId: number
  ticketCategory: number
  priority: number
  status: number
  source: string
  summary: string
  description: string
  assignedGroup: string
  assignedUserId: number
  deadLine: string
  resolvedTime: string
  closedTime: string
  createTime: string
  updateTime: string
}

export interface TicketCreateRequest {
  summary: string
  description?: string
  ticketCategory: number
  priority: number
  conversationId?: number
}

export interface TicketQueryParams extends PageParams {
  ticketNo?: string
  userId?: number
  conversationId?: number
  ticketCategory?: number
  priority?: number
  status?: number
  assignedGroup?: string
  assignedUserId?: number
  createTimeStart?: string
  createTimeEnd?: string
}

export interface TicketActionLogVO {
  id: number
  ticketId: number
  actionType: number
  operatorType: number
  operatorId: number
  actionDetail: string
  createTime: string
}

export interface TicketStats {
  [key: string]: number
}

// ========== Knowledge ==========
export interface KnowledgeDocVO {
  id: number
  docNo: string
  title: string
  category: string
  tags: string
  content: string
  summary: string
  sourceType: string
  status: string
  version: number
  createdBy: number
  updatedBy: number
  createTime: string
  updateTime: string
}

export interface KnowledgeDocQueryParams extends PageParams {
  keyword?: string
  category?: string
  status?: string
}

export interface KnowledgeDraftVO {
  id: number
  sourceTicketId: number
  title: string
  category: string
  content: string
  tags: string
  confidence: number
  reviewStatus: string
  reviewComment: string
  createTime: string
}

export interface KnowledgeSearchRequest {
  keyword?: string
  category?: string
}

// ========== Notification ==========
export interface NotificationVO {
  id: number
  userId: number
  title: string
  content: string
  type: string
  isRead: number
  createTime: string
}

export interface UnreadCount {
  count: number
}

// ========== Audit ==========
export interface AgentRunLogVO {
  id: number
  requestId: string
  conversationId: number
  ticketId: number
  agentName: string
  runStatus: string
  inputPayload: string
  outputPayload: string
  confidence: number
  gateResult: string
  costTokens: number
  latencyMs: number
  errorCode: string
  errorMessage: string
  createTime: string
}

export interface AgentRunQueryParams extends PageParams {
  agentName?: string
  runStatus?: string
  startTime?: string
  endTime?: string
}

// ========== Admin ==========
export interface DashboardData {
  totalServices: number
  healthyServices: number
  uptime: string
}

export interface HealthData {
  [key: string]: string
}

export interface SystemConfig {
  systemName: string
  version: string
  environment: string
  maxUploadSize: string
  sessionTimeout: number
}

// ========== Orchestrator ==========
export interface OrchestrateRequest {
  content: string
  conversationId: number
  userId: number
  requestId?: string
}

export interface AgentResult {
  agentName: string
  output: string
  confidence: number
  gateResult: string
  latencyMs: number
}

export interface OrchestrateResponse {
  requestId: string
  replyContent: string
  ticketId?: number
  ticketNo?: string
  confidence: number
  needHuman: boolean
  agentResults: AgentResult[]
}
