import { useState, memo } from "react";

// ❌ 未優化版本：每次 App re-render（按按鈕改 count）都會跟著重新 render，
//    即使它的 props 完全沒變。打開 Console 看 "ExpensiveTable Render"。
function ExpensiveTableBuggy() {
  console.log("ExpensiveTable Render (buggy)");

  const rows = [];
  for (let i = 0; i < 5000; i++) {
    rows.push(<li key={i}>Row {i}</li>);
  }
  return <ul className="rows">{rows}</ul>;
}

// ✅ 優化版本：用 React.memo 包起來。props 沒變就不會 re-render。
//    錄 Profiler 會看到 App 有 render，但 ExpensiveTable 不再 render。
const ExpensiveTableMemo = memo(function ExpensiveTable() {
  console.log("ExpensiveTable Render (memo)");

  const rows = [];
  for (let i = 0; i < 5000; i++) {
    rows.push(<li key={i}>Row {i}</li>);
  }
  return <ul className="rows">{rows}</ul>;
});

export default function Exercise1() {
  const [count, setCount] = useState(0);
  const [optimized, setOptimized] = useState(false);

  const Table = optimized ? ExpensiveTableMemo : ExpensiveTableBuggy;

  return (
    <>
      <div className="toolbar">
        <button onClick={() => setCount(count + 1)}>Count: {count}</button>
        <label className="switch">
          <input
            type="checkbox"
            checked={optimized}
            onChange={(e) => setOptimized(e.target.checked)}
          />
          使用 React.memo 優化版
        </label>
      </div>

      <p className="note">
        步驟：開 Console → 連按 Count → 觀察 ExpensiveTable 是否每次都 render。
        勾選優化版後再按一次，比較差異。也可用 React DevTools Profiler 錄製。
      </p>

      <Table />
    </>
  );
}
