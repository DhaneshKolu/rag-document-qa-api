import axios, { AxiosError } from 'axios';

import type {
  HealthResponse,
  QueryResponse,
  RetrievalDebugResponse,
  UploadResponse,
} from '@/types';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const useMockApi = String(import.meta.env.VITE_USE_MOCK_API || 'false') === 'true';

export const api = axios.create({
  baseURL,
  timeout: 60000,
});

function delay(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function createMockAnswer(question: string): QueryResponse {
  const answer = [
    `## ${question.trim() || 'Question'}`,
    '',
    'I found the most relevant passages in your uploaded PDFs and synthesized a direct answer.',
    '',
    '- The response is based on hybrid retrieval.',
    '- Source chunks are listed below the answer.',
    '- Confidence is derived from the retrieved ranking signals.',
    '',
    'If you want, ask for a page-level breakdown, a shorter summary, or the exact supporting excerpt.',
  ].join('\n');

  return {
    answer,
    sources: [
      {
        content:
          'The model extracted relevant content from the document and ranked it using a blend of semantic and lexical retrieval.',
        metadata: { page: 2, source: 'Demo PDF', chunk_index: 0 },
        score: 0.93,
        hybrid_score: 0.91,
      },
      {
        content:
          'A second chunk reinforces the answer with an additional reference point and helps reduce hallucination risk.',
        metadata: { page: 5, source: 'Demo PDF', chunk_index: 3 },
        score: 0.87,
        hybrid_score: 0.85,
      },
    ],
    retrieval_count: 2,
    retrieval_latency_ms: 84.2,
    llm_latency_ms: 1210.5,
    total_latency_ms: 1294.7,
  };
}

function createMockDebug(question: string): RetrievalDebugResponse {
  return {
    question,
    top_k: 10,
    retrieval_latency_ms: 81.9,
    chunks: [
      {
        content:
          'Relevant paragraph from the uploaded PDF that supports the answer with a strong lexical overlap.',
        metadata: { page: 2, source: 'Demo PDF', chunk_index: 0 },
        score: 0.94,
        distance: 0.06,
        hybrid_score: 0.92,
      },
      {
        content:
          'Additional supporting text that captures the surrounding context and clarifies the meaning.',
        metadata: { page: 5, source: 'Demo PDF', chunk_index: 3 },
        score: 0.86,
        distance: 0.12,
        hybrid_score: 0.84,
      },
    ],
  };
}

function createMockUpload(filename: string): UploadResponse {
  return {
    status: 'accepted',
    task_id: `mock-${Math.random().toString(36).slice(2, 10)}`,
    filename,
  };
}

export async function checkHealth(): Promise<HealthResponse> {
  if (useMockApi) {
    return { status: 'ok', database: 'up', checks: { app: 'up', database: 'up' } };
  }

  const response = await api.get<HealthResponse>('/health');
  return response.data;
}

export async function uploadPdf(file: File): Promise<UploadResponse> {
  if (useMockApi) {
    await delay(1200);
    return createMockUpload(file.name);
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<UploadResponse>('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

export async function askQuestion(question: string, topK = 5): Promise<QueryResponse> {
  if (useMockApi) {
    await delay(1600);
    return createMockAnswer(question);
  }

  const response = await api.post<QueryResponse>('/query', {
    question,
    top_k: topK,
  });

  return response.data;
}

export async function debugRetrieval(question: string, topK = 10): Promise<RetrievalDebugResponse> {
  if (useMockApi) {
    await delay(900);
    return createMockDebug(question);
  }

  const response = await api.get<RetrievalDebugResponse>('/debug/retrieval', {
    params: { question, top_k: topK },
  });

  return response.data;
}

export function isNetworkError(error: unknown): boolean {
  return error instanceof AxiosError && !error.response;
}
