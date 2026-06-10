import { useEffect, useState } from "react";

// ❌ addEventListener 沒有對應的 removeEventListener。
//    每次 Mount 都掛一個 resize handler，Unmount 不移除。
//    反覆 Toggle 後拖拉視窗，Console 的 "resize" 會一次印很多次。
function LeakComponentBuggy() {
  useEffect(() => {
    const handler = () => console.log("resize (buggy listener)");
    window.addEventListener("resize", handler);
    // 故意不 cleanup
  }, []);

  return <div className="box">Leak（未移除 listener）</div>;
}

// ✅ 正確：cleanup 時 removeEventListener，且要傳同一個 handler 參考。
function FixedComponent() {
  useEffect(() => {
    const handler = () => console.log("resize (fixed listener)");
    window.addEventListener("resize", handler);

    return () => window.removeEventListener("resize", handler);
  }, []);

  return <div className="box">Fixed（有移除 listener）</div>;
}

export default function Exercise3() {
  const [show, setShow] = useState(true);
  const [optimized, setOptimized] = useState(false);

  const Leak = optimized ? FixedComponent : LeakComponentBuggy;

  return (
    <>
      <div className="toolbar">
        <button onClick={() => setShow((s) => !s)}>Toggle Mount/Unmount</button>
        <label className="switch">
          <input
            type="checkbox"
            checked={optimized}
            onChange={(e) => setOptimized(e.target.checked)}
          />
          使用有 cleanup 的版本
        </label>
      </div>

      <p className="note">
        步驟：反覆按 Toggle 數次 → 然後拖拉/縮放瀏覽器視窗 → 看 Console 一次跳出
        幾個 "resize"。Buggy 版每次 mount 都殘留一個 listener，會越來越多。
      </p>

      {show && <Leak />}
    </>
  );
}
