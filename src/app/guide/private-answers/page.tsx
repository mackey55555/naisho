import { GuideArticle, GuideSection, guideMetadata } from "@/components/GuideArticle";

export const metadata = guideMetadata("private-answers");

export default function Page() {
  return (
    <GuideArticle slug="private-answers">
      <GuideSection title="一般的な日程調整との違い">
        <p>
          多くの日程調整ツールは、参加者全員の回答を1つの表にまとめて、全員で見る形になっています。誰がいつ空いているかがひと目でわかる一方で、自分の回答もほかの人に見られます。
        </p>
        <p>
          ナイショは、この表を<strong>幹事だけ</strong>が見られるようにした日程調整です。参加者は、ほかの人の回答を見ずに、自分の都合だけを答えます。
        </p>
      </GuideSection>

      <GuideSection title="誰に、何が見えるか">
        <table>
          <tbody>
            <tr>
              <th scope="row">参加者</th>
              <td>
                イベント名・候補日・決め方のルールと、自分の回答。ほかの人の名前・回答・回答人数は見えません。
              </td>
            </tr>
            <tr>
              <th scope="row">幹事</th>
              <td>全員の名前・○ △ ×・ひとこと、○ の多い順の集計。出欠表は CSV でダウンロードできます。</td>
            </tr>
          </tbody>
        </table>
        <p>
          参加者の画面では、ほかの人の回答を「隠して」いるのではありません。ほかの人の回答のデータそのものを、参加者のブラウザに送っていません。
        </p>
      </GuideSection>

      <GuideSection title="匿名アンケートとの違い">
        <p>
          ナイショは匿名ではありません。参加者は名前を入れて答え、幹事には誰がどの日に来られるかがわかります。そのため、幹事は出欠を把握して、個別に連絡したり、来られない人に配慮したりできます。
        </p>
        <p>見えなくなるのは「参加者どうし」の回答です。幹事に対しても名前を伏せたい場合は、匿名のアンケートが向いています。</p>
      </GuideSection>

      <GuideSection title="使い方">
        <h3>幹事</h3>
        <ol>
          <li>トップページでイベント名と候補日を入れて、日程調整をつくります。</li>
          <li>
            幹事用URLと参加者用URLが表示されます。<strong>幹事用URLは再発行できない</strong>
            ので、ブックマークなどに保存してください。
          </li>
          <li>参加者用URLを、LINE やメールで参加者に送ります。</li>
          <li>幹事用URLを開くと、集計と全員の回答が見られます。</li>
        </ol>
        <h3>参加者</h3>
        <ol>
          <li>届いた URL を開き、名前と、候補日ごとに ○ △ × を選んで送ります。ひとことも添えられます。</li>
          <li>送ったあとに、自分の回答の控えが表示されます。</li>
          <li>
            同じブラウザで URL を開き直すと、回答を直せます。別のスマホやパソコンから直すときは、控えの画面にある「編集用URL」を使います。
          </li>
        </ol>
      </GuideSection>

      <GuideSection title="データの扱い">
        <ul>
          <li>アカウントの登録はいりません。メールアドレスなども集めません。</li>
          <li>イベントと回答は、締め切りから90日たつと自動で削除されます（締め切りがない場合は、最後に回答があった日から90日）。</li>
          <li>幹事は、幹事画面からいつでもイベントを削除できます。</li>
        </ul>
      </GuideSection>
    </GuideArticle>
  );
}
