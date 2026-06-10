import { useState } from "react";
import Exercise1 from "./exercises/Exercise1_UnnecessaryRerender.jsx";
import Exercise2 from "./exercises/Exercise2_MemoryLeak.jsx";
import Exercise3 from "./exercises/Exercise3_EventListenerLeak.jsx";
import Exercise4 from "./exercises/Exercise4_LayoutThrashing.jsx";
import Exercise5 from "./exercises/Exercise5_ListRerender.jsx";

const EXERCISES = [
  { id: 1, title: "Unnecessary Re-render", Component: Exercise1 },
  { id: 2, title: "Memory Leak (setInterval)", Component: Exercise2 },
  { id: 3, title: "Event Listener Leak", Component: Exercise3 },
  { id: 4, title: "Layout Thrashing", Component: Exercise4 },
  { id: 5, title: "List Re-render (面試題)", Component: Exercise5 },
];

export default function App() {
  const [active, setActive] = useState(1);
  const current = EXERCISES.find((e) => e.id === active);
  const Current = current.Component;

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>Perf Debugging</h1>
        <nav>
          {EXERCISES.map((e) => (
            <button
              key={e.id}
              className={e.id === active ? "nav-item active" : "nav-item"}
              onClick={() => setActive(e.id)}
            >
              <span className="nav-num">{e.id}</span>
              {e.title}
            </button>
          ))}
        </nav>
        <p className="hint">
          打開 Console / React DevTools Profiler / Chrome Performance 面板來觀察。
        </p>
      </aside>

      <main className="content">
        <h2>
          練習 {current.id}：{current.title}
        </h2>
        <Current />
      </main>
    </div>
  );
}
