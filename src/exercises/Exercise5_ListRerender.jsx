import { useState, useMemo, memo } from "react";

// ❌ 未優化的 Message：沒有 memo，父層一 render 就跟著 render。
function MessageBuggy({ msg }) {
  console.log("render (buggy)", msg.id);
  return <div className="msg">{msg.text}</div>;
}

// ✅ 優化的 Message：用 memo 包起來，props（msg 物件參考）沒變就不 render。
const MessageMemo = memo(function Message({ msg }) {
  console.log("render (memo)", msg.id);
  return <div className="msg">{msg.text}</div>;
});

export default function Exercise5() {
  const [input, setInput] = useState("");
  const [optimized, setOptimized] = useState(false);

  // ❌ Buggy：每次 render（包含每次打字）都重新建立整個 array，
  //    每個 msg 都是「新物件」，連帶讓所有 Message 重新 render。
  const messagesBuggy = Array.from({ length: 3000 }, (_, i) => ({
    id: i,
    text: `message ${i}`,
  }));

  // ✅ 優化：用 useMemo 讓 array 與其中每個 msg 物件參考保持穩定，
  //    搭配 memo(Message)，打字時 3000 筆訊息就不會重新 render。
  const messagesMemo = useMemo(
    () =>
      Array.from({ length: 3000 }, (_, i) => ({
        id: i,
        text: `message ${i}`,
      })),
    []
  );

  const messages = optimized ? messagesMemo : messagesBuggy;
  const Message = optimized ? MessageMemo : MessageBuggy;

  return (
    <>
      <div className="toolbar">
        <input
          placeholder="在這裡打字..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <label className="switch">
          <input
            type="checkbox"
            checked={optimized}
            onChange={(e) => setOptimized(e.target.checked)}
          />
          使用 useMemo + memo 優化版
        </label>
      </div>

      <p className="note">
        步驟：開 Console 或 React DevTools Profiler → 在輸入框打一個字 → 觀察
        render 次數。Buggy 版會看到 3000 次 render；優化版打字時 Message 幾乎不 render。
        思考：為什麼只 memo(Message) 不夠？（提示：array 與物件參考要穩定）
      </p>

      <div className="msg-list">
        {messages.map((msg) => (
          <Message key={msg.id} msg={msg} />
        ))}
      </div>
    </>
  );
}
