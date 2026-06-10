# Performance Debugging Practice

用來練習 React 效能除錯的五個經典案例。每個練習都有一個「未優化（buggy）」版本，
並用右上角的勾選框切換到「優化版」直接比較差異。

## 啟動

```bash
npm install
npm run dev
```

開啟終端機顯示的網址（預設 http://localhost:5173）。

## 工具

- **Console**：觀察 render log、leak 的累積。
- **React DevTools → Profiler**：錄製 render，看哪些 component 重新 render。
- **Chrome DevTools → Performance**：錄製，看 Layout / Forced reflow。

## 五個練習

| # | 主題 | 觀察重點 | 修法 |
|---|------|---------|------|
| 1 | Unnecessary Re-render | 父層 render 連帶子層 render | `React.memo` |
| 2 | Memory Leak (setInterval) | mount/unmount 後 interval 疊加 | `useEffect` cleanup `clearInterval` |
| 3 | Event Listener Leak | resize listener 殘留累積 | cleanup `removeEventListener` |
| 4 | Layout Thrashing | 寫/讀交錯造成 Forced Reflow | batch 讀寫分離 |
| 5 | List Re-render（面試題） | 打字觸發 3000 次 render | `useMemo` 穩定參考 + `memo` |

> 注意：本專案刻意不使用 `React.StrictMode`，避免 dev 模式 double-render / double-effect
> 干擾觀察。
