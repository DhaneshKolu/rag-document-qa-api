export type MessageRole = 'user' | 'assistant';

export interface SourceChunk {
  content: string;
  metadata: Record<string, unknown>;
  score?: number | null;
  hybrid_score?: number | null;
}

export interface QueryResponse {
  answer: string;
  sources: SourceChunk[];
  retrieval_count: number;
  retrieval_latency_ms: number;
  llm_latency_ms: number;
  total_latency_ms: number;
}

export interface UploadResponse {
  status: string;
  task_id: string;
  filename: string;
}

export interface HealthResponse {
  status: string;
  database: string;
  checks: Record<string, string>;
}

export interface RetrievalDebugItem {
  content: string;
  metadata: Record<string, unknown>;
  score?: number | null;
  distance?: number | null;
  hybrid_score?: number | null;
}

export interface RetrievalDebugResponse {
  question: string;
  top_k: number;
  retrieval_latency_ms: number;
  chunks: RetrievalDebugItem[];
}

export interface UploadedDocument {
  id: string;
  filename: string;
  taskId: string;
  size: number;
  uploadedAt: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  error?: string;
}

export interface QueryMetrics {
  retrievalCount: number;
  retrievalLatencyMs: number;
  llmLatencyMs: number;
  totalLatencyMs: number;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  status?: 'streaming' | 'done' | 'error';
  sources?: SourceChunk[];
  debug?: RetrievalDebugResponse | null;
  metrics?: QueryMetrics;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  followUps: string[];
  lastQuestion?: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: 'success' | 'error' | 'info';
}

export interface CommandItem {
  id: string;
  label: string;
  description: string;
  action: () => void;
}
