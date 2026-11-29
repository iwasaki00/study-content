import type { InspectionRecord } from "../data/evaluation";
import { compareTransport, routeDrawing } from "../engine/episode";
import { useId } from "react";

const asset=(name:string)=>`${import.meta.env.BASE_URL}illustrations/l003/${name}.png`;
const scenes={
  records:{image:"transport-records-v102",alt:"冒頭と同じ緑の帽子の検査員が記録板を持って搬送を調べる。立体的な箱Qと箱Aがコンベアの途中で待ち、奥の出荷口にはまだ届いていない。"},
  routes:{image:"transport-routes-v102",alt:"冒頭と同じ検査員と工場のコンベア。段差のある短い内側の経路では箱が傾き、長い外側の経路は滑らかに同じ出荷口へ続く。"},
  ending:{image:"shipping-complete-v102",alt:"16時の集荷。冒頭と同じ検査員が見届ける中、立体的なトラックの荷台へ検査済みの箱を積み込む。工場の出荷口、車体、タイヤ、コンベアが見える。"},
  evaluation:{image:"evaluation-trial",alt:"翌朝の同じ工場。検査員が記録を持ち、カメラとコンベアで別の箱の試運転を見守る。判定結果は絵の下に示す。"},
};

export function ShippingIllustration({mode="records",evaluationState="intro",evaluationRecords=[]}:{
  mode?:keyof typeof scenes;
  evaluationState?:"intro"|"result"|"ending";
  evaluationRecords?:readonly InspectionRecord[];
}){
  const title=useId(),scene=scenes[mode];
  const inspected=evaluationRecords.find(row=>row.actual==="不良");
  const extras=evaluationRecords.filter(row=>row.actual==="良品"&&row.predicted==="不良");
  return <figure className={`factory-artwork factory-artwork-${mode}`} data-artwork={scene.image} data-artwork-revision="1.0.2">
    <div className="factory-picture-frame">
      <img className="shipping-illustration factory-picture" src={asset(scene.image)} width="1536" height="1024" alt={scene.alt} aria-describedby={title}/>
      {mode==="records"&&<><span className="factory-box-label factory-box-q" data-box-label="Q">Q</span><span className="factory-box-label factory-box-a" data-box-label="A">A</span></>}
      {mode==="routes"&&<span className="factory-door-sign">出荷口</span>}
      {mode==="ending"&&<span className="factory-pickup-time">集荷 16:00</span>}
    </div>
    <span id={title} className="sr-only">{scene.alt}</span>
    {mode==="records"&&<figcaption>搬送記録：待ち時間・停止回数<br/>遅れた理由の記入はない</figcaption>}
    {mode==="routes"&&<>
      <figcaption><span>A：近道（段差あり）</span><span>B：揺れを避ける遠回り</span></figcaption>
      <svg className="factory-route-diagram" viewBox="220 80 365 210" role="img" aria-label="同じ出荷口への2経路。実計算の移動履歴から描いた近道Aと遠回りB">
        <rect x="220" y="80" width="365" height="210" rx="12" fill="#f5f1e4"/>
        <rect x="380" y="138" width="22" height="20" fill="#e3be9a" stroke="#805337"/>
        <path d="M390 116v22" stroke="#a76635" strokeWidth="4" strokeDasharray="3 3"/>
        <polyline data-route-line="B" points={routeDrawing(compareTransport("speed")[1].frames)} stroke="#4b8060" strokeWidth="8" fill="none" strokeLinejoin="round"/>
        <polyline data-route-line="A" points={routeDrawing(compareTransport("speed")[0].frames)} stroke="#a76635" strokeWidth="4" strokeDasharray="8 5" fill="none"/>
        <text x="238" y="105" fontSize="17" fill="#304934">仕分け台</text>
        <text x="392" y="182" textAnchor="middle" fontSize="17" fill="#805337">段差</text>
        <text x="510" y="280" textAnchor="middle" fontSize="18" fill="#304934">出荷口</text>
      </svg>
    </>}
    {mode==="ending"&&<figcaption>検査を終えた箱を、出荷へ。</figcaption>}
    {mode==="evaluation"&&<>
      <figcaption>{evaluationState==="intro"?"翌朝の試運転・人の検査結果は、あとで照合":evaluationState==="ending"?"止まった良品は人が再確認する":"人の検査結果とAIの判定を照合"}</figcaption>
      <div className="factory-evaluation-labels">
        <strong>評価用の{evaluationRecords.length}箱</strong>
        {evaluationState!=="intro"&&inspected&&<span>{inspected.id}：人の検査結果：{inspected.actual} ／ AIの判定：{inspected.predicted}</span>}
      </div>
      <svg className="factory-evaluation-diagram" viewBox="0 0 520 245" role="img" aria-label={evaluationState==="intro"?`見本に使っていない評価用の${evaluationRecords.length}箱`:`各箱の照合結果。!は不良品の見逃し、Ⅱは良品の止めすぎ。注目した箱のAI判定は${inspected?.predicted}`}>
        <rect width="520" height="245" rx="12" fill="#f5f1e4"/>
        {evaluationRecords.map((row,i)=>{
          const missed=row.actual==="不良"&&row.predicted==="良品",extra=row.actual==="良品"&&row.predicted==="不良",shown=evaluationState!=="intro";
          return <g key={row.id} data-evaluation-box={row.id} data-actual={row.actual} data-predicted={row.predicted}>
            <title>{row.id}：人の検査結果 {row.actual}／AIの判定 {shown?row.predicted:"未表示"}</title>
            <rect x={15+(i%10)*19} y={24+Math.floor(i/10)*19} width="15" height="15" fill={!shown?"#d6a15f":missed?"#efc48e":extra?"#d8ceed":"#c8d8bd"} stroke={shown&&(missed||extra)?"#805337":"#718069"} strokeWidth={shown&&(missed||extra)?2:1}/>
            {shown&&<text x={22.5+(i%10)*19} y={36+Math.floor(i/10)*19} textAnchor="middle" fontSize="12" fontWeight="700" fill="#263c30">{missed?"!":extra?"Ⅱ":"○"}</text>}
          </g>;
        })}
        {evaluationState!=="intro"&&inspected&&<>
          <path d="M265 135H325L450 68M325 135L450 190" fill="none" stroke="#8c9b82" strokeWidth="12"/>
          <text x="405" y="30" textAnchor="middle" fontSize="20" fill="#304934">良品として通す</text>
          <text x="405" y="232" textAnchor="middle" fontSize="20" fill="#805337">不良として止める</text>
          <g data-inspected-destination={inspected.predicted} transform={`translate(375 ${inspected.predicted==="良品"?40:140})`}>
            <image href={asset("box-sprite")} width="85" height="85"/>
            <rect x="13" y="42" width="60" height="26" fill="#fff8e8"/>
            <text x="43" y="62" textAnchor="middle" fontSize="18" fill="#304934">{inspected.id.slice(-3)}</text>
          </g>
        </>}
      </svg>
      {evaluationState==="ending"&&extras.length>0&&<p className="factory-recheck">良品の再確認：{extras.map(row=>row.id).join("・")}</p>}
    </>}
  </figure>;
}
