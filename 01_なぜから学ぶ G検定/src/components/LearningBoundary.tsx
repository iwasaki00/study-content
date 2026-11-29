import { Component, type ReactNode } from "react";
export class LearningBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){
    if(this.state.failed)return <section className="card" role="alert">
      <h1>教材を表示できませんでした</h1>
      <p>通信や教材の読み込みで問題が起きた可能性があります。通信状態を確認して再読み込みしてください。保存済みの学習記録は消去しません。</p>
      <button onClick={()=>window.location.reload()}>再読み込みして復帰する</button>
    </section>;
    return this.props.children;
  }
}
