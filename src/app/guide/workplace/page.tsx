import { GuideArticle, GuideSection, guideMetadata } from "@/components/GuideArticle";

export const metadata = guideMetadata("workplace");

export default function Page() {
  return (
    <GuideArticle slug="workplace">
      <GuideSection title="社内の日程調整で起きがちなこと">
        <ul>
          <li>上司や先輩の回答を見てから、自分の ○ × を決めてしまう</li>
          <li>「その日は無理です」が、部署の全員に見える</li>
          <li>決まった日について「あの人の都合に合わせた」と受け取られる</li>
        </ul>
        <p>
          どれも、回答が全員に見えることから起きています。幹事がどれだけ気をつけても、表が共有されている限り、参加者は周りを見ながら答えることになります。
        </p>
      </GuideSection>

      <GuideSection title="回答を幹事だけに届ける">
        <p>
          ナイショでは、参加者どうしの回答は見えません。参加者の画面には自分の回答だけが出て、ほかの人の名前・○ △ ×・回答人数は表示されません。立場に関係なく、都合をそのまま書いてもらえます。
        </p>
        <p>全員の回答を見られるのは、幹事用URLを持っている幹事だけです。</p>
      </GuideSection>

      <GuideSection title="決め方を、最初に示しておく">
        <p>
          作成画面の「決め方のルール」は、参加者の回答画面にも表示されます。先に決め方を書いておけば、結果がどうなっても説明がつきます。
        </p>
        <p className="example">参加できる人が一番多い日に決めます。同数なら早い日にします。</p>
        <p>送別会や歓迎会なら、主役の都合を優先することを先に書いておくのも一つの方法です。</p>
        <p className="example">主役の○○さんが参加できる日の中から、参加できる人が一番多い日に決めます。</p>
      </GuideSection>

      <GuideSection title="締め切りと告知">
        <p>
          締め切りの日時を入れておくと、その時刻に自動で受付が終わります。急いで決めたいときは、幹事画面から手動で締め切ることもできます。
        </p>
        <p>
          日にちが決まったら、幹事画面で告知文を作れます。告知文に入るのは日にちと参加できる人数だけなので、誰が来られないかに触れずに知らせられます。
        </p>
        <p className="example">{"12/18（金）に決定しました。\n参加できる人：12人"}</p>
      </GuideSection>

      <GuideSection title="幹事用URLの扱い">
        <ul>
          <li>幹事用URLを開ける人は、全員の回答を見られます。参加者用URLと取り違えて送らないよう注意してください。</li>
          <li>幹事用URLは再発行できません。作成した直後に、ブックマークやメモに保存してください。</li>
          <li>幹事を交代するときは、引き継ぐ人にだけ幹事用URLを渡します。</li>
        </ul>
      </GuideSection>
    </GuideArticle>
  );
}
