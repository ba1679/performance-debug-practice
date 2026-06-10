# 五題 Performance Debug 指南

每題列出**最適合的 debug 工具**與**逐步操作**。先用「快速定位」確認問題存在,再用「精準分析」找根因。

> 共用前置：本專案刻意不使用 `React.StrictMode`,避免 dev 模式 double-render / double-invoke effect 干擾觀察。每題右上角的勾選框可即時切到優化版做 A/B 對比。

---

## 練習一：Unnecessary Re-render

**最適合：React DevTools → Profiler**(看「誰 render、render 幾次、為什麼」)

### 步驟

1. 安裝 React DevTools 擴充 → 開 **Profiler** 分頁。
2. 點 **⚙️ 設定 → General → 勾選 "Highlight updates when components render"**(畫面會在 re-render 的元件外框閃光,最直覺)。
3. 設定裡再勾 **"Record why each component rendered while profiling"**。
4. 按 **Record(藍色圓點)** 開始錄製。
5. 連按 `Count` 按鈕幾次。
6. 停止錄製 → 看 **Flamegraph / Ranked** 圖:
   - Buggy 版：每次點擊 `App` 與 `ExpensiveTable` 都變色(都 render)。點 `ExpensiveTable` 看右側 **"Why did this render?"** → 會寫 `The parent component rendered`。
7. 勾「使用 React.memo 優化版」後重錄:`ExpensiveTable` 不再出現在 commit 中(灰掉 / 不 render)。

### 判讀重點

- props 沒變卻 render = unnecessary。`React.memo` 後 "Why did this render?" 應該不再被觸發。

---

## 練習二：Memory Leak（setInterval）

> ⚠️ 重要：本題有兩種 leak 變體,**訊號完全不同**,用版本下拉切換。
> - **Timer leak**:callback 很輕(只印 log)。洩漏的是 **timer / CPU**,JS heap size **不會**明顯階梯上升,要看「timer 數量」。
> - **Heap leak**:callback 每秒累積一大塊記憶體。這種才會看到 **JS heap size 階梯式上升**。

### Timer leak — 最適合：Console + Heap Snapshot 的「數量」

1. 切到 **Timer leak** 版本,開 Console。
2. 反覆按 `Toggle` mount/unmount 數次。
3. 觀察 `running (timer leak)` 出現頻率**越來越密**(多個 interval 同時跑)。
4. 精準定位:Memory 分頁 → 拍 snapshot → Toggle 數次 → 再拍一張 → 切 **Comparison**,
   依 **`# Delta`** 找持續增加的物件數量(Timer / closure)。注意看的是**數量**,不是 size。

### Heap leak — 最適合:Performance Monitor 看 JS heap size

1. 切到 **Heap leak** 版本。
2. DevTools 右上 `⋮` → **More tools → Performance monitor**。
3. 觀察 **JS heap size**。
4. 讓它跑著(每秒吃一塊),看 heap **階梯式上升不回落**。
5. 對照:切到 **Fixed** 版本並 unmount 後,interval 停止,heap 不再成長。
6. 精準分析:Heap Snapshot Comparison 會看到大量 `Array` / string,`# Delta` 與 **Retained Size** 都明顯增加 → 點開看 **Retainers**(被 `leaked` 陣列的 closure 抓住,無法 GC)。

### 根因 / 修法（兩種共通）

- `useEffect` 沒有 return cleanup → unmount 時 interval 還在跑(heap leak 版還會持續累積記憶體)。
- 修法:`return () => clearInterval(id)`。

> 教訓:不是所有 memory/resource leak 都會反映在 heap size。先想清楚「洩漏的是什麼資源」
> (timer、listener、heap、DOM node…),再選對應的觀察訊號。

---

## 練習三：Event Listener Leak

**最適合：Performance Monitor 看 listener 數 +（Chromium）`getEventListeners`**

### 快速定位 — Performance Monitor

1. DevTools `⋮` → More tools → **Performance monitor**。
2. 觀察 **JS event listeners** 這條數值。
3. 反覆 `Toggle` mount/unmount 數次。
4. Buggy 版：**listener 數一路上升不回落**;優化版維持穩定。
5. 接著拖拉/縮放瀏覽器視窗 → Console 一次跳出多個 `resize`(殘留的 handler 都被觸發)。

### 精準分析 — Console getEventListeners

1. Console 輸入 `getEventListeners(window)`(僅 Chromium DevTools Console 可用)。
2. 看 `resize` 陣列長度。
3. Toggle 幾次後再查一次 → buggy 版長度持續增加。

### 根因 / 修法

- `addEventListener` 沒有對應 `removeEventListener`。
- 修法:`return () => window.removeEventListener("resize", handler)`,且要傳**同一個 handler 參考**。

---

## 練習四：Layout Thrashing

**最適合：Chrome DevTools → Performance(看 Layout / Forced reflow)**

### 步驟

1. DevTools → **Performance** 分頁。
2. 點 **Record(●)** 開始錄製。
3. 按 `Trigger`。
4. 停止錄製。
5. 看 **Main** thread 火焰圖:
   - Buggy 版:大量紫色 **"Layout"** 區塊密集排列。
   - 帶有紅色三角警告的項目 hover 會顯示 **"Forced reflow is a likely performance bottleneck"**。
6. 也可直接看畫面上顯示的 **耗時 ms**,跟優化版比較(通常差好幾倍)。

### 根因 / 修法

- 迴圈內「**寫** style → 立刻**讀** offsetWidth」交錯,每次讀都強迫瀏覽器同步重算 layout(Forced Synchronous Layout)。
- 修法:**讀寫分離 / batch** —— 先把計算做完,迴圈外只寫一次;或先一次讀完所有需要的值,再統一寫。

---

## 練習五：List Re-render（面試題）

**最適合：React DevTools → Profiler(Ranked + 次數)+ Console render log**

### 步驟

1. React DevTools → **Profiler** → 設定勾選 **"Record why each component rendered"**。
2. Record → 在輸入框打**一個字** → 停止。
3. 看 **Ranked** 視圖:
   - Buggy 版:3000 個 `Message` 全部 render(commit 很大、很慢)。點任一個看 "Why did this render?" → `Props changed (msg)`,因為每次 render 都重建 array、每個 `msg` 都是新物件。
   - 也可開 Console 看 `render 0 … render 2999` 一次刷 3000 行。
4. 勾「useMemo + memo 優化版」後重錄:打字時 `Message` 幾乎不 render(只有 `input` / `App` 自己 render)。

### 根因 / 修法（面試追問點）

- 光 `memo(Message)` **不夠**:父層每次 render 都 `Array.from(...)` 重建 array,每個 `msg` 物件參考都變,memo 比對 props 仍判定「變了」。
- 修法:`useMemo` 讓 array 與其中物件參考**穩定** + `memo(Message)`。
- 真實情境延伸:資料量大時用 **list virtualization**(react-window / react-virtualized)只 render 可視範圍。

---

## 工具速查表

| 練習 | 主要工具 | 一句話判讀 |
|------|---------|-----------|
| 1 Unnecessary Re-render | React DevTools Profiler | props 沒變卻 render → memo |
| 2 Memory Leak (interval) | Console / Heap Snapshot（timer leak）；Performance Monitor（heap leak） | timer 疊加 log 變密；或 JS heap 階梯上升 |
| 3 Event Listener Leak | Performance Monitor + getEventListeners | listener 數持續上升 |
| 4 Layout Thrashing | Chrome Performance 面板 | 大量紫色 Layout / Forced reflow 警告 |
| 5 List Re-render | React DevTools Profiler | 一次 commit render 3000 次 |

### 通用工具

- **React DevTools Profiler**:render 次數、原因、火焰圖。Re-render 類問題首選。
- **Chrome Performance**:CPU / Layout / Paint / 長任務。卡頓、reflow 首選。
- **Chrome Memory(Heap Snapshot)**:物件保留、retainers。Memory leak 精準定位。
- **Performance Monitor**:JS heap / DOM nodes / listeners 即時曲線。Leak 快速判斷。
