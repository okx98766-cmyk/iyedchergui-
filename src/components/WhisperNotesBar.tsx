import React, {useState} from 'react';
import {Edit3, Music, Plus, Send, Trash2, X} from 'lucide-react';
import {SONG_TRACKS} from '../data/presets';
import {SongTrack, WhisperNote} from '../types/lunora';
import {OnlineStatusDot} from './OnlineStatusDot';
import {ResilientImage} from './ResilientImage';

interface WhisperNotesBarProps {
  notes: WhisperNote[];
  onUpdateMyNote: (text: string, moodTag?: string, song?: SongTrack) => void;
  onReplyToNote: (note: WhisperNote, replyText: string) => void;
}

const MOOD_PRESETS = [
  'بدون مزاج',
  'مزاج لافندر 🪻',
  'هدوء تام 🌙',
  'قهوة مسائية ☕',
  'إلهام فني ✨',
  'أزياء المساء 🩰',
];

const NOTE_QUICK_REPLIES = [
  'أحببت ملاحظتكِ ✨',
  'نفس الأجواء 💜',
  'أخبريني المزيد 🌙',
];

export const WhisperNotesBar: React.FC<WhisperNotesBarProps> = ({
  notes,
  onUpdateMyNote,
  onReplyToNote,
}) => {
  const myNote = notes.find((n) => n.isMine) || notes[0];
  const friendNotes = notes.filter((n) => !n.isMine);

  const [isEditingMyNote, setIsEditingMyNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(myNote?.text || '');
  const [selectedMood, setSelectedMood] = useState(
    myNote?.moodTag || 'بدون مزاج'
  );
  const [selectedSong, setSelectedSong] = useState<SongTrack | null>(
    myNote?.song || null
  );

  const [activeFriendNote, setActiveFriendNote] = useState<WhisperNote | null>(
    null
  );
  const [noteReplyDraft, setNoteReplyDraft] = useState('');

  const openMyNoteEditor = () => {
    setNoteDraft(myNote?.text || '');
    setSelectedMood(myNote?.moodTag || 'بدون مزاج');
    setSelectedSong(myNote?.song || null);
    setIsEditingMyNote(true);
  };

  const handleSaveMyNote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = noteDraft.trim().slice(0, 60);
    onUpdateMyNote(
      cleaned,
      selectedMood === 'بدون مزاج' ? undefined : selectedMood,
      selectedSong || undefined
    );
    setIsEditingMyNote(false);
  };

  const handleClearMyNote = () => {
    onUpdateMyNote('', undefined, undefined);
    setNoteDraft('');
    setSelectedMood('بدون مزاج');
    setSelectedSong(null);
    setIsEditingMyNote(false);
  };

  const handleSendNoteReply = (textToSend: string) => {
    if (!activeFriendNote || !textToSend.trim()) return;
    onReplyToNote(activeFriendNote, textToSend.trim());
    setNoteReplyDraft('');
    setActiveFriendNote(null);
  };

  return (
    <>
      <section
        aria-label="ملاحظات الأصدقاء"
        className="relative z-10 border-b border-[#D4C2FC]/10 pb-3 pt-2"
      >
        <div className="mb-1.5 flex items-center justify-between px-5">
          <span className="text-[11px] font-medium text-[#C4B5FD]/80">
            ملاحظات الدائرة
          </span>
          <span className="text-[11px] text-[#F5C2E7]/80">
            اضغطي للمشاركة أو الرد
          </span>
        </div>

        <div className="no-scrollbar flex items-end gap-3.5 overflow-x-auto px-5 pb-1 pt-2">
          {myNote && (
            <button
              type="button"
              onClick={openMyNoteEditor}
              className="group flex w-[108px] shrink-0 flex-col items-center text-center focus-visible:outline-none"
            >
              <div className="relative mb-2.5 flex min-h-[44px] w-full flex-col items-center justify-center rounded-2xl border border-[#C4B5FD]/30 bg-gradient-to-b from-[#2A1B4A]/95 to-[#1B1133]/95 px-2.5 py-2 shadow-[0_6px_18px_rgba(6,2,16,0.55)] transition-transform group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-[#C4B5FD]">
                <p className="line-clamp-2 text-[11px] leading-snug text-white">
                  {myNote.text ? myNote.text : 'أضيفي ملاحظة...'}
                </p>
                {(myNote.song || myNote.moodTag) && myNote.text && (
                  <p className="mt-0.5 flex max-w-full items-center gap-1 truncate text-[9.5px] text-[#F5C2E7]/90">
                    {myNote.song ? (
                      <>
                        <Music className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{myNote.song.title}</span>
                      </>
                    ) : (
                      <span className="truncate">{myNote.moodTag}</span>
                    )}
                  </p>
                )}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 right-6 h-2.5 w-2.5 rounded-full border border-[#C4B5FD]/25 bg-[#1D1236]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-3 right-5 h-1.5 w-1.5 rounded-full bg-[#1D1236]"
                />
              </div>

              <div className="relative">
                <div className="rounded-full bg-gradient-to-tr from-[#A78BFA]/70 to-[#F5C2E7]/70 p-[2px]">
                  <ResilientImage
                    src={myNote.creator.avatar}
                    alt="ملاحظتكِ"
                    className="h-14 w-14 rounded-full border-2 border-[#130D22] object-cover"
                  />
                </div>
                <span className="absolute -bottom-0.5 -left-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#130D22] bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820] shadow">
                  {myNote.text ? (
                    <Edit3 className="h-3 w-3" strokeWidth={2.4} />
                  ) : (
                    <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                  )}
                </span>
              </div>

              <span className="mt-1.5 max-w-full truncate text-[11px] font-medium text-[#F5C2E7]">
                ملاحظتكِ
              </span>
            </button>
          )}

          {friendNotes.map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() => {
                setActiveFriendNote(note);
                setNoteReplyDraft('');
              }}
              className="group flex w-[108px] shrink-0 flex-col items-center text-center focus-visible:outline-none"
            >
              <div className="relative mb-2.5 flex min-h-[44px] w-full flex-col items-center justify-center rounded-2xl border border-[#D4C2FC]/18 bg-[#1E1436]/96 px-2.5 py-2 shadow-[0_6px_18px_rgba(6,2,16,0.5)] transition-transform group-hover:-translate-y-0.5 group-hover:border-[#C4B5FD]/35 group-focus-visible:ring-2 group-focus-visible:ring-[#C4B5FD]">
                <p className="line-clamp-2 text-[11px] leading-snug text-[#F5F0FF]">
                  {note.text}
                </p>
                {(note.song || note.moodTag) && (
                  <p className="mt-0.5 flex max-w-full items-center gap-1 truncate text-[9.5px] text-[#C4B5FD]/85">
                    {note.song ? (
                      <>
                        <Music className="h-2.5 w-2.5 shrink-0 text-[#F5C2E7]" />
                        <span className="truncate">{note.song.title}</span>
                      </>
                    ) : (
                      <span className="truncate">{note.moodTag}</span>
                    )}
                  </p>
                )}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 right-6 h-2.5 w-2.5 rounded-full border border-[#D4C2FC]/18 bg-[#1E1436]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-3 right-5 h-1.5 w-1.5 rounded-full bg-[#1E1436]"
                />
              </div>

              <div className="relative">
                <ResilientImage
                  src={note.creator.avatar}
                  alt={note.creator.name}
                  className="h-14 w-14 rounded-full border border-[#D4C2FC]/25 object-cover"
                />
                {note.creator.isOnline && (
                  <OnlineStatusDot
                    size="md"
                    className="absolute -bottom-0.5 -right-0.5 border-[#130D22]"
                  />
                )}
              </div>

              <span className="mt-1.5 max-w-full truncate text-[11px] font-medium text-[#E9E2FA]">
                {note.creator.name.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {isEditingMyNote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تحديث ملاحظتكِ"
          className="absolute inset-0 z-30 flex items-end justify-center bg-black/65 p-3 backdrop-blur-sm md:items-center md:p-5"
          onClick={() => setIsEditingMyNote(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveMyNote}
            className="glass-dock flex w-full flex-col gap-3.5 rounded-3xl border border-[#D4C2FC]/25 p-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-white">
                ملاحظتكِ للدائرة
              </h3>
              <button
                type="button"
                onClick={() => setIsEditingMyNote(false)}
                aria-label="إغلاق"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#C4B5FD]/80 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <textarea
                rows={2}
                maxLength={60}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="بماذا تفكرين الآن؟ (تبقى ٢٤ ساعة)"
                className="w-full rounded-2xl border border-[#D4C2FC]/20 bg-[#120B22] p-3 text-sm text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD] focus:outline-none"
              />
              <div className="mt-1 flex items-center justify-between px-1 text-[11px] text-[#C4B5FD]/70">
                <span>تظهر أعلى همسات صديقاتكِ</span>
                <span className="tabular-nums">{noteDraft.length}/60</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium text-[#C4B5FD]/85">
                إشارة المزاج (اختياري)
              </span>
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                {MOOD_PRESETS.map((mood) => {
                  const active = selectedMood === mood;
                  return (
                    <button
                      key={mood}
                      type="button"
                      onClick={() => setSelectedMood(mood)}
                      className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-xl border px-2.5 text-xs transition-colors ${
                        active
                          ? 'border-[#F5C2E7]/50 bg-[#2C1D4B] text-white'
                          : 'border-[#D4C2FC]/12 bg-[#160F26]/75 text-[#C4B5FD]/75'
                      }`}
                    >
                      {mood}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#C4B5FD]/85">
                <Music className="h-3.5 w-3.5 text-[#F5C2E7]" />
                <span>إرفاق نغمة</span>
              </span>
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedSong(null)}
                  className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-xl border px-2.5 text-xs transition-colors ${
                    selectedSong === null
                      ? 'border-[#F5C2E7]/50 bg-[#2C1D4B] text-white'
                      : 'border-[#D4C2FC]/12 bg-[#160F26]/75 text-[#C4B5FD]/75'
                  }`}
                >
                  بدون نغمة
                </button>
                {SONG_TRACKS.map((track) => {
                  const active = selectedSong?.id === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => setSelectedSong(track)}
                      className={`flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs transition-colors ${
                        active
                          ? 'border-[#C4B5FD]/50 bg-[#271945] text-white'
                          : 'border-[#D4C2FC]/12 bg-[#160F26]/75 text-[#C4B5FD]/80'
                      }`}
                    >
                      <Music className="h-3 w-3 text-[#F5C2E7]" />
                      <span>{track.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {myNote?.text && (
                <button
                  type="button"
                  onClick={handleClearMyNote}
                  aria-label="مسح الملاحظة"
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-[#D4C2FC]/18 bg-[#18102B] px-3.5 text-xs font-medium text-[#F5C2E7] hover:bg-[#23163F]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>مسح</span>
                </button>
              )}

              <button
                type="submit"
                className="min-h-[44px] flex-1 rounded-2xl bg-gradient-to-tr from-[#A78BFA] via-[#C4B5FD] to-[#F5C2E7] text-xs font-semibold text-[#110820] shadow-[0_6px_20px_rgba(167,139,250,0.3)]"
              >
                حفظ ومشاركة الملاحظة
              </button>
            </div>
          </form>
        </div>
      )}

      {activeFriendNote && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`ملاحظة ${activeFriendNote.creator.name}`}
          className="absolute inset-0 z-30 flex items-end justify-center bg-black/65 p-3 backdrop-blur-sm md:items-center md:p-5"
          onClick={() => setActiveFriendNote(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-dock flex w-full flex-col gap-3.5 rounded-3xl border border-[#D4C2FC]/25 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative shrink-0">
                  <ResilientImage
                    src={activeFriendNote.creator.avatar}
                    alt={activeFriendNote.creator.name}
                    className="h-11 w-11 rounded-full border border-[#D4C2FC]/30 object-cover"
                  />
                  {activeFriendNote.creator.isOnline && (
                    <OnlineStatusDot className="absolute -bottom-0.5 -right-0.5 border-[#130D22]" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {activeFriendNote.creator.name}
                  </p>
                  <p className="text-[11px] text-[#C4B5FD]/75">
                    ملاحظة · {activeFriendNote.updatedAt}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveFriendNote(null)}
                aria-label="إغلاق الملاحظة"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#C4B5FD]/80 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#D4C2FC]/18 bg-[#18102C]/90 p-3.5 text-center">
              <p className="text-sm leading-relaxed font-medium text-white">
                «{activeFriendNote.text}»
              </p>
              {(activeFriendNote.song || activeFriendNote.moodTag) && (
                <div className="mt-2 flex items-center justify-center gap-2 text-xs text-[#F5C2E7]">
                  {activeFriendNote.song && (
                    <span className="inline-flex items-center gap-1">
                      <Music className="h-3.5 w-3.5" />
                      {activeFriendNote.song.title} ·{' '}
                      {activeFriendNote.song.artist}
                    </span>
                  )}
                  {activeFriendNote.moodTag && !activeFriendNote.song && (
                    <span>{activeFriendNote.moodTag}</span>
                  )}
                </div>
              )}
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
              {NOTE_QUICK_REPLIES.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => handleSendNoteReply(reply)}
                  className="min-h-[36px] shrink-0 whitespace-nowrap rounded-xl border border-[#D4C2FC]/15 bg-[#1D1336] px-3 text-xs text-[#E9E2FA] hover:border-[#F5C2E7]/45"
                >
                  {reply}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendNoteReply(noteReplyDraft);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={noteReplyDraft}
                onChange={(e) => setNoteReplyDraft(e.target.value)}
                placeholder={`ردي على ملاحظة ${activeFriendNote.creator.name.split(' ')[0]}...`}
                className="h-11 flex-1 rounded-2xl border border-[#D4C2FC]/18 bg-[#120B22] px-4 text-sm text-white placeholder:text-[#C4B5FD]/45 focus:border-[#C4B5FD] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="إرسال الرد"
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#A78BFA] to-[#F5C2E7] text-[#110820]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
