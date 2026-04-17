'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { TeacherProfile } from '@/lib/types';
import { createCallRoom } from '@/lib/mockApi/storage';

type Props = {
  open: boolean;
  teacher: TeacherProfile;
  participantNames: string[];
  onClose: () => void;
};

export function StartCallModal({ open, teacher, participantNames, onClose }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState('Weekly Team Support Sync');
  const [agenda, setAgenda] = useState('Discuss lesson planning blockers and resource handoff.');

  const createCall = () => {
    if (!title.trim()) return;
    const room = createCallRoom({
      title: title.trim(),
      agenda: agenda.trim(),
      createdBy: teacher.fullName,
      participants: [teacher.fullName, ...participantNames]
    });
    onClose();
    router.push(`/call/${room.id}`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      onConfirm={createCall}
      title="Create Team Video Call"
      description="Create a call room for your teaching team."
      confirmLabel="Create and join"
    >
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">
          Call title
          <Input value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Agenda (optional)
          <Textarea value={agenda} onChange={(event) => setAgenda(event.target.value)} rows={3} />
        </label>
      </div>
    </Modal>
  );
}
