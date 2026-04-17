import { ChatThread, Message } from '@/lib/types';
import { getChatThreads, saveChatThreads } from './storage';

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function sendMessage(threadId: string, senderId: string, senderName: string, text: string) {
  const threads = getChatThreads();
  const updated = threads.map((thread) => {
    if (thread.id !== threadId) return thread;
    const message: Message = {
      id: createId('msg'),
      senderId,
      senderName,
      text,
      timestamp: new Date().toISOString()
    };
    return { ...thread, messages: [...thread.messages, message] };
  });
  saveChatThreads(updated);
  return updated.find((thread) => thread.id === threadId) as ChatThread | undefined;
}

export function createStudentThread(title: string, participants: string[]): ChatThread {
  return createDirectThread(
    'student',
    title,
    participants,
    'Thanks for reaching out. I would love to support your classroom and can confirm my best support windows once I review the request.'
  );
}

export function createMentorThread(title: string, participants: string[]): ChatThread {
  return createDirectThread(
    'mentor',
    title,
    participants,
    'Happy to connect. Share your mentorship goals, top challenge, and a few possible times so we can plan a useful first session.'
  );
}

function createDirectThread(
  type: 'student' | 'mentor',
  title: string,
  participants: string[],
  starterText: string
): ChatThread {
  const threads = getChatThreads();
  const newThread: ChatThread = {
    id: createId(`thread-${type}`),
    participants,
    type,
    title,
    messages: [
      {
        id: createId('msg'),
        senderId: participants[1],
        senderName: title,
        text: starterText,
        timestamp: new Date().toISOString()
      }
    ]
  };

  const updated = [...threads, newThread];
  saveChatThreads(updated);
  return newThread;
}

export function simulateReply(threadId: string, senderName: string) {
  const thread = getChatThreads().find((entry) => entry.id === threadId);
  const canned =
    thread?.channel === 'Resource Requests'
      ? [
          'I dropped two options in the shared folder and tagged the one with built-in differentiation.',
          'I can adapt that into a student-ready checklist before tomorrow.',
          'Check the Docs link I just posted. It has a lower-prep version too.'
        ]
      : thread?.channel === 'Classroom Challenges'
        ? [
            'I would start with a tighter transition routine and a visible first task.',
            'Can we unpack when the issue spikes most so the team can plan around it?',
            'I have a reset script that helped my 7th graders after lunch.'
          ]
        : [
            'I can help with that this week.',
            'Can we align on timing during planning period?',
            'I have a resource to share in the drive.'
          ];
  const text = canned[Math.floor(Math.random() * canned.length)];
  return sendMessage(threadId, `sim-${senderName}`, senderName, text);
}
