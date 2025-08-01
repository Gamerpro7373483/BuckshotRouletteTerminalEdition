import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import TerminalGame from "./components/TerminalGame";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<TerminalGame />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;