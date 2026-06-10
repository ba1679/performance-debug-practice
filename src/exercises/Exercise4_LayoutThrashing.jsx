import { useRef, useState } from "react";

export default function Exercise4() {
  const ref = useRef();
  const [optimized, setOptimized] = useState(false);
  const [lastMs, setLastMs] = useState(null);

  // ❌ Layout Thrashing：在迴圈裡「寫 style → 立刻讀 offsetWidth」。
  //    每次讀取都強迫瀏覽器重新計算 layout（Forced Reflow / Forced Synchronous Layout）。
  //    Write → Read → Write → Read ... 造成大量 Layout。
  const thrash = () => {
    const start = performance.now();
    for (let i = 0; i < 1000; i++) {
      ref.current.style.width = `${100 + (i % 200)}px`; // write
      // eslint-disable-next-line no-unused-expressions
      ref.current.offsetWidth; // read → 強迫 reflow
    }
    setLastMs((performance.now() - start).toFixed(1));
  };

  // ✅ 優化：把「讀」和「寫」分開（batch）。先讀完所有需要的值，再一次寫。
  //    這裡示範：迴圈中只寫，不在迴圈中讀，避免 interleave 造成 forced reflow。
  const batched = () => {
    const start = performance.now();
    let finalWidth = 100;
    for (let i = 0; i < 1000; i++) {
      finalWidth = 100 + (i % 200); // 純計算，不碰 layout
    }
    // 迴圈外才寫一次
    ref.current.style.width = `${finalWidth}px`;
    setLastMs((performance.now() - start).toFixed(1));
  };

  return (
    <>
      <div className="toolbar">
        <button onClick={optimized ? batched : thrash}>
          Trigger {optimized ? "(優化版)" : "(Layout Thrashing)"}
        </button>
        <label className="switch">
          <input
            type="checkbox"
            checked={optimized}
            onChange={(e) => setOptimized(e.target.checked)}
          />
          使用 batch read/write 優化版
        </label>
        {lastMs && <span className="metric">耗時：{lastMs} ms</span>}
      </div>

      <p className="note">
        步驟：開 Chrome DevTools → Performance → 開始錄製 → 按 Trigger → 停止。
        Buggy 版會看到大量紫色 "Layout"（Forced reflow 警告）；優化版幾乎沒有。
        也可直接比較上面顯示的耗時。
      </p>

      <div
        ref={ref}
        style={{ width: 100, height: 100, background: "crimson" }}
      />
    </>
  );
}
