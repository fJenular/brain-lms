"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calculator } from "lucide-react";

export default function CalculatorPage() {
  const [display, setDisplay] = useState<string>("");

  // Simple expression evaluator supporting + - * / and parentheses
  const evaluateExpression = (expr: string) => {
    try {
      const tokens = expr.replace(/\s+/g, "").match(/\d+\.?\d*|[()+\-*/]/g);
      if (!tokens) return "";

      const precedence: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 };
      const output: string[] = [];
      const ops: string[] = [];

      const applyOp = () => {
        const op = ops.pop();
        const b = parseFloat(output.pop() || "0");
        const a = parseFloat(output.pop() || "0");
        if (!op) return;
        let res = 0;
        if (op === '+') res = a + b;
        if (op === '-') res = a - b;
        if (op === '*') res = a * b;
        if (op === '/') res = a / b;
        output.push(String(res));
      };

      for (const t of tokens) {
        if (/^\d/.test(t)) {
          output.push(t);
        } else if (t === '(') {
          ops.push(t);
        } else if (t === ')') {
          while (ops.length && ops[ops.length - 1] !== '(') applyOp();
          ops.pop();
        } else {
          while (ops.length && ops[ops.length - 1] !== '(' && precedence[ops[ops.length - 1]] >= precedence[t]) applyOp();
          ops.push(t);
        }
      }
      while (ops.length) applyOp();
      const final = parseFloat(output[0] || "0");
      return String(Number.isFinite(final) ? +final : "Error");
    } catch {
      return "Error";
    }
  };

  const handleClick = (val: string) => {
    if (val === "C") return setDisplay("");
    if (val === "=") {
      const res = evaluateExpression(display || "0");
      setDisplay(res);
      return;
    }
    setDisplay((d) => (d === "0" ? val : d + val));
  };

  const buttons = [
    ["7", "8", "9", "/"],
    ["4", "5", "6", "*"],
    ["1", "2", "3", "-"],
    ["0", ".", "=", "+"],
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-white py-12">
      <div className="max-w-2xl mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <Calculator className="w-6 h-6 text-gray-700" />
            <h1 className="text-lg font-bold">Calculator</h1>
          </div>

          <div className="bg-gray-100 rounded-lg p-4 mb-4">
            <div className="text-right text-2xl font-mono">{display || "0"}</div>
          </div>

          <div className="grid grid-cols-4 gap-3">
            <button onClick={() => handleClick("C")} className="py-3 rounded-lg bg-red-50">C</button>
            <button onClick={() => handleClick("(")} className="py-3 rounded-lg bg-gray-100">(</button>
            <button onClick={() => handleClick(")")} className="py-3 rounded-lg bg-gray-100">)</button>
            <button onClick={() => handleClick("/")} className="py-3 rounded-lg bg-gray-100">/</button>
            {buttons.flat().map((b) => (
              <button key={b} onClick={() => handleClick(b)} className="py-3 rounded-lg bg-gray-50">{b}</button>
            ))}
          </div>

        </motion.div>
      </div>
    </main>
  );
}
