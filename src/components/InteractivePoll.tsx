import React from 'react';
import {BarChart3, CheckCircle2} from 'lucide-react';
import {PollData} from '../types/lunora';

interface InteractivePollProps {
  poll: PollData;
  onVote: (optionId: string) => void;
  variant?: 'card' | 'story';
}

export const InteractivePoll: React.FC<InteractivePollProps> = ({
  poll,
  onVote,
  variant = 'card',
}) => {
  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);
  const hasVoted = Boolean(poll.votedOptionId);

  const containerClass =
    variant === 'story'
      ? 'rounded-2xl border border-white/20 bg-black/55 p-3 backdrop-blur-md'
      : 'rounded-2xl border border-[#D4C2FC]/15 bg-[#150E26]/80 p-3.5';

  return (
    <div
      className={containerClass}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#A78BFA]/20 text-[#F5C2E7]">
            <BarChart3 className="h-3.5 w-3.5" />
          </span>
          <p className="text-xs font-semibold leading-snug text-white">
            {poll.question}
          </p>
        </div>

        <span className="shrink-0 tabular-nums text-[11px] text-[#C4B5FD]/80">
          {totalVotes} صوت
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {poll.options.map((option) => {
          const isChosen = poll.votedOptionId === option.id;
          const percentage =
            totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onVote(option.id)}
              aria-pressed={isChosen}
              className={`relative flex min-h-[44px] w-full items-center justify-between gap-2 overflow-hidden rounded-xl border px-3 py-2 text-right transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4B5FD] active:scale-[0.99] ${
                isChosen
                  ? 'border-[#F5C2E7]/50 bg-[#23153D]/85'
                  : variant === 'story'
                    ? 'border-white/15 bg-white/5 hover:border-[#C4B5FD]/40'
                    : 'border-[#D4C2FC]/12 bg-[#1B1230]/65 hover:border-[#C4B5FD]/35'
              }`}
            >
              {hasVoted && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 right-0 origin-right transition-transform duration-300 ease-out ${
                    isChosen
                      ? 'bg-gradient-to-l from-[#A78BFA]/35 to-[#F5C2E7]/22'
                      : 'bg-white/8'
                  }`}
                  style={{
                    width: '100%',
                    transform: `scaleX(${percentage / 100})`,
                  }}
                />
              )}

              <span className="relative z-10 flex min-w-0 items-center gap-2 text-xs font-medium text-white">
                {isChosen && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5C2E7]" />
                )}
                <span className="truncate">{option.text}</span>
              </span>

              {hasVoted && (
                <span
                  className={`relative z-10 shrink-0 tabular-nums text-xs font-semibold ${
                    isChosen ? 'text-[#F5C2E7]' : 'text-[#C4B5FD]/85'
                  }`}
                >
                  {percentage}%
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-[11px] text-[#C4B5FD]/70">
        {hasVoted
          ? 'يمكنكِ الضغط على خيار آخر لتغيير تصويتكِ'
          : 'اختاري إجابتكِ لعرض النسبة المئوية'}
      </p>
    </div>
  );
};
