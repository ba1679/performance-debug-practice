import { useEffect, useState } from "react";

// ❌ Timer leak：每次 Mount 都開一個 setInterval，但 Unmount 不清掉。
//    洩漏的是「timer / CPU」：interval 疊加，Console 的 "running" 越來越密。
//    注意：callback 很輕，JS heap size 幾乎看不出階梯上升 —— 要看 timer 數量。
function TimerLeakComponent() {
  useEffect(() => {
    const id = setInterval(() => {
      console.log("running (timer leak)");
    }, 1000);
    // 故意不 cleanup
  }, []);

  return <div className="box">Timer Leak（interval 未清，洩漏 CPU/timer）</div>;
}

// ❌ Heap leak：interval 每秒往被 closure 抓住的陣列塞一大塊資料，且不 cleanup。
//    這種才會在 Performance Monitor 看到 JS heap size「階梯式上升不回落」。
function HeapLeakComponent() {
  useEffect(() => {
    const leaked = [];
    const id = setInterval(() => {
      // 每秒吃一大塊記憶體，且被 leaked 陣列抓住無法回收
      leaked.push(new Array(100000).fill("leak"));
      console.log("running (heap leak), chunks:", leaked.length);
    }, 1000);
    // 故意不 cleanup
  }, []);

  return <div className="box">Heap Leak（每秒累積記憶體，未清）</div>;
}

// ✅ 正確：return cleanup function，Unmount 時 clearInterval。
function FixedComponent() {
  useEffect(() => {
    const id = setInterval(() => {
      console.log("running (fixed interval)");
    }, 1000);

    return () => clearInterval(id);
  }, []);

  return <div className="box">Fixed Component（有 cleanup）</div>;
}

const MODES = {
  timer: { label: "Timer leak（未 cleanup）", Component: TimerLeakComponent },
  heap: { label: "Heap leak（累積記憶體）", Component: HeapLeakComponent },
  fixed: { label: "Fixed（有 cleanup）", Component: FixedComponent },
};

export default function Exercise2() {
  const [show, setShow] = useState(true);
  const [mode, setMode] = useState("timer");

  const Leak = MODES[mode].Component;

  return (
    <>
      <div className="toolbar">
        <button onClick={() => setShow((s) => !s)}>Toggle Mount/Unmount</button>
        <label className="switch">
          版本：
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            {Object.entries(MODES).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="note">
        兩種 leak 的訊號不同：
        <br />
        <b>Timer leak</b>：反覆 Toggle → 看 Console 的 "running" 越來越密（timer 疊加）。
        heap size 不會明顯上升，要看 Heap Snapshot 的 timer「數量」。
        <br />
        <b>Heap leak</b>：開 Performance Monitor 看 <b>JS heap size</b> →
        會階梯式上升不回落（每秒累積一大塊記憶體）。
        <br />
        <b>Fixed</b>：unmount 後 interval 停止，兩種訊號都回穩。
      </p>

      {show && <Leak />}
    </>
  );
}
