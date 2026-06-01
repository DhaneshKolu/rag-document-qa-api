import { useMemo, useState } from 'react';

import {
  askQuestion,
  debugRetrieval,
  isNetworkError,
  uploadPdf,
} from '@/services/api';
import type {
  ChatMessage,
  ChatSession,
  QueryResponse,
  RetrievalDebugResponse,
  UploadedDocument,
} from '@/types';
import {
  createSessionTitle,
} from '@/utils/format';
import { useLocalStorage } from './useLocalStorage';

const INITIAL_SESSION: ChatSession = {
  id: 'welcome',
  title: 'New conversation',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  messages: [
    {
      id: 'welcome-assistant',
      role: 'assistant',
      content:
        'Upload a PDF, ask a question, and the RAG pipeline will return an answer with source-backed citations.',
      createdAt: new Date().toISOString(),
      status: 'done',
    },
  ],
  followUps: [
    'Summarize the key findings',
    'Show page references for the answer',
    'What evidence supports this conclusion?',
  ],
};

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

function buildFollowUps(question: string): string[] {
  const trimmed = question.trim();
  return [
    `Summarize the answer to: ${trimmed}`,
    'Show only the source-backed evidence',
    'What page references support this?',
  ];
}

function getLastUserMessage(messages: ChatMessage[]) {
  return [...messages].reverse().find((message) => message.role === 'user');
}

type CreateSessionOptions = {
  starterMessage?: string;
  followUps?: string[];
};

export function useDashboard() {
  const [sessions, setSessions] = useLocalStorage<ChatSession[]>('rag-ui.sessions', [INITIAL_SESSION]);
  const [documents, setDocuments] = useLocalStorage<UploadedDocument[]>('rag-ui.documents', []);
  const [activeSessionId, setActiveSessionId] = useLocalStorage<string>('rag-ui.activeSessionId', INITIAL_SESSION.id);
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage<boolean>('rag-ui.sidebarCollapsed', false);
  const [debugPanelOpen, setDebugPanelOpen] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [debugResult, setDebugResult] = useState<RetrievalDebugResponse | null>(null);

  const activeSession = useMemo(
    () => sessions.find((session) => session.id === activeSessionId) ?? sessions[0] ?? INITIAL_SESSION,
    [activeSessionId, sessions],
  );

  const createSession = (seedTitle = 'New conversation', options?: CreateSessionOptions) => {
    const starterMessages: ChatMessage[] = options?.starterMessage
      ? [
          {
            id: createId(),
            role: 'assistant',
            content: options.starterMessage,
            createdAt: new Date().toISOString(),
            status: 'done',
          },
        ]
      : [];

    const session: ChatSession = {
      id: createId(),
      title: seedTitle,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: starterMessages,
      followUps: options?.followUps ?? [
        'Summarize the answer in two bullets',
        'List the most important source pages',
        'What assumptions should I verify?',
      ],
    };

    setSessions((current) => [session, ...current]);
    setActiveSessionId(session.id);
    return session.id;
  };

  const activateSession = (sessionId: string) => {
    setActiveSessionId(sessionId);
    setDebugResult(null);
  };

  const clearDebug = () => setDebugResult(null);

  const toggleSidebar = () => setSidebarCollapsed((current) => !current);

  const toggleDebugPanel = () => setDebugPanelOpen((current) => !current);

  const addDocument = (document: UploadedDocument) => {
    setDocuments((current) => [document, ...current]);
  };

  const removeDocument = (id: string) => {
    setDocuments((current) => current.filter((d) => d.id !== id));
  };

  const updateDocument = (id: string, updater: (document: UploadedDocument) => UploadedDocument) => {
    setDocuments((current) => current.map((document) => (document.id === id ? updater(document) : document)));
  };

  const sendQuestion = async (
    question: string,
    options?: { replaceLastAnswer?: boolean; appendUserMessage?: boolean },
  ) => {
    const trimmed = question.trim();
    if (!trimmed) {
      return;
    }

    setCurrentQuestion('');
    setIsThinking(true);
    setDebugResult(null);

    const sessionId = activeSession.messages.length ? activeSession.id : createSession(createSessionTitle(trimmed));

    const userMessage: ChatMessage = {
      id: createId(),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
      status: 'done',
    };

    const assistantMessageId = createId();
    const assistantPlaceholder: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
      status: 'streaming',
    };

    setSessions((current) =>
      current.map((session) => {
        if (session.id !== sessionId) {
          return session;
        }

        const messages = [...session.messages];
        if (options?.replaceLastAnswer) {
          let lastAssistantIndex = -1;
          for (let index = messages.length - 1; index >= 0; index -= 1) {
            if (messages[index].role === 'assistant') {
              lastAssistantIndex = index;
              break;
            }
          }
          if (lastAssistantIndex >= 0) {
            messages.splice(lastAssistantIndex, 1);
          }
        }

        const nextMessages = [...messages];
        if (options?.appendUserMessage !== false) {
          nextMessages.push(userMessage);
        }
        nextMessages.push(assistantPlaceholder);

        return {
          ...session,
          title: session.title === 'New conversation' ? createSessionTitle(trimmed) : session.title,
          updatedAt: new Date().toISOString(),
          lastQuestion: trimmed,
          messages: nextMessages,
          followUps: buildFollowUps(trimmed),
        };
      }),
    );

    try {
      const result: QueryResponse = await askQuestion(trimmed, 5);
      const debug = debugPanelOpen ? await debugRetrieval(trimmed, 10) : null;
      setDebugResult(debug);

      setSessions((current) =>
        current.map((session) => {
          if (session.id !== sessionId) {
            return session;
          }

          return {
            ...session,
            updatedAt: new Date().toISOString(),
            messages: session.messages.map((message) =>
              message.id === assistantMessageId
                ? {
                    ...message,
                    content: result.answer,
                    status: 'done',
                    sources: result.sources,
                    debug,
                    metrics: {
                      retrievalCount: result.retrieval_count,
                      retrievalLatencyMs: result.retrieval_latency_ms,
                      llmLatencyMs: result.llm_latency_ms,
                      totalLatencyMs: result.total_latency_ms,
                    },
                  }
                : message,
            ),
          };
        }),
      );
    } catch (error) {
      const message = isNetworkError(error)
        ? 'The backend is unavailable. Check the API URL or start the FastAPI container.'
        : error instanceof Error
          ? error.message
          : 'Something went wrong while generating the response.';

      setSessions((current) =>
        current.map((session) => {
          if (session.id !== sessionId) {
            return session;
          }

          return {
            ...session,
            updatedAt: new Date().toISOString(),
            messages: session.messages.map((entry) =>
              entry.id === assistantMessageId
                ? {
                    ...entry,
                    content: message,
                    status: 'error',
                  }
                : entry,
            ),
          };
        }),
      );
      throw error;
    } finally {
      setIsThinking(false);
    }
  };

  const regenerateLastAnswer = async () => {
    const lastUserMessage = getLastUserMessage(activeSession.messages);
    if (!lastUserMessage) {
      return;
    }

    await sendQuestion(lastUserMessage.content, {
      replaceLastAnswer: true,
      appendUserMessage: false,
    });
  };

  const uploadDocument = async (file: File) => {
    if (file.type !== 'application/pdf') {
      throw new Error('Only PDF files are supported.');
    }

    const documentId = createId();
    addDocument({
      id: documentId,
      filename: file.name,
      taskId: 'pending',
      size: file.size,
      uploadedAt: new Date().toISOString(),
      status: 'queued',
      progress: 12,
    });

    setTimeout(() => {
      updateDocument(documentId, (document) => ({ ...document, status: 'processing', progress: 45 }));
    }, 250);

    try {
      const response = await uploadPdf(file);
      updateDocument(documentId, (document) => ({
        ...document,
        taskId: response.task_id,
        status: 'completed',
        progress: 100,
      }));
      return response;
    } catch (error) {
      updateDocument(documentId, (document) => ({
        ...document,
        status: 'failed',
        progress: 100,
        error: error instanceof Error ? error.message : 'Upload failed',
      }));
      throw error;
    }
  };

  return {
    sessions,
    documents,
    activeSession,
    activeSessionId,
    sidebarCollapsed,
    debugPanelOpen,
    debugResult,
    currentQuestion,
    isThinking,
    setCurrentQuestion,
    setSidebarCollapsed,
    setDebugPanelOpen,
    setDebugResult,
    toggleSidebar,
    toggleDebugPanel,
    activateSession,
    createSession,
    clearDebug,
    sendQuestion,
    regenerateLastAnswer,
    uploadDocument,
    removeDocument,
  };
}