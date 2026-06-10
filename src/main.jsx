import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

// 注意：刻意不使用 React.StrictMode。
// StrictMode 在開發模式會 double-render component、double-invoke effect，
// 會讓「render 次數」與 console.log 的觀察變混亂，不利於本練習。
ReactDOM.createRoot(document.getElementById("root")).render(<App />);
