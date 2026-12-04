import { LockIcon } from "@/components/icons";
import { formatDeadline } from "@/lib/format";

type Props = {
  title: string;
  memo: string | null;
  deadlineAt: Date | null;
};

/** 回答画面の上部（PCでは左側）：イベント名・決め方のルール・締切・秘密の約束 */
export function EventIntro({ title, memo, deadlineAt }: Props) {
  return (
    <div className="split-aside is-sticky">
      <section className="flex flex-col gap-3 pt-2">
        <p className="eyebrow">INVITATION</p>
        <h1 className="date m-0 text-[30px] leading-[1.4] tracking-[0.06em] break-words lg:text-[34px]">{title}</h1>
        {memo && <p className="m-0 text-[14px] leading-[1.9] whitespace-pre-wrap text-ink-sub">{memo}</p>}
        {deadlineAt && <p className="m-0 text-[12px] text-ink-muted">締切　{formatDeadline(deadlineAt)}</p>}
      </section>
      <p className="m-0 flex items-center gap-2.5 border-y border-line py-3 text-[12px] leading-[1.7] text-ink-muted">
        <LockIcon className="shrink-0" />
        回答は幹事にだけ届きます。ほかの参加者には見えません。
      </p>
    </div>
  );
}
